import type {
  Condition,
  DailyForecast,
  DayForecast,
  GeocodeMatch,
  Severity,
  TripForecast,
} from '@/types';
export interface DayVerdict { text: string; severity: Severity }
type VerdictDay = Partial<DayForecast> & { tripDayIndex?: number };

function conditionFromWeatherCode(weathercode: number): Condition | undefined {
  if (weathercode === 0) return 'clear';
  if (weathercode === 1) return 'mostly-clear';
  if (weathercode === 2) return 'partly-cloudy';
  if (weathercode === 3) return 'overcast';
  if (weathercode === 45 || weathercode === 48) return 'fog';
  if ([51, 53, 55, 56, 57].includes(weathercode)) return 'light-rain';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(weathercode)) return 'rain';
  if ([71, 73, 75, 77].includes(weathercode)) return 'snow';
  if ([85, 86].includes(weathercode)) return 'snow-showers';
  if (weathercode === 95) return 'storm';
  if ([96, 99].includes(weathercode)) return 'storm-rain';
  return undefined;
}

const value = (raw: number | null | undefined, fallback = 0): number =>
  typeof raw === 'number' && Number.isFinite(raw) ? raw : fallback;

function pick(options: string[], day: VerdictDay, magnitude = 0): string {
  const offset = day.tripDayIndex ?? 0;
  return options[(Math.floor(Math.max(0, magnitude)) + offset) % options.length];
}

export function getDayVerdict(day: VerdictDay): DayVerdict {
  const rainChance = value(day.precipitation_probability_max, value(day.rainChance));
  const precipitation = value(day.precipitation_sum, value(day.precipitation));
  const snowfall = value(day.snowfall_sum);
  const rainHours = value(day.precipitation_hours);
  const apparentMax = value(day.apparent_temperature_max, value(day.feelsLike));
  const apparentMin = value(day.apparent_temperature_min, value(day.low));
  const humidity = value(day.relative_humidity_2m_mean, value(day.humidity));
  const uv = value(day.uv_index_max, value(day.uv));
  const gusts = value(day.wind_gusts_10m_max);

  if ([95, 96, 99].includes(day.weathercode ?? -1)) return { severity: 'avoid', text: pick([
    "Thunderstorms expected today — keep the kids indoors, this isn't a day for the stroller or the park.",
    "Storms in the forecast — loud thunder and lightning aren't worth the risk with little ones, plan an indoor day.",
    'Real storm activity expected — best to stay inside today, thunder can be genuinely frightening for young kids too.',
  ], day) };
  if (rainChance >= 70 && (precipitation >= 5 || snowfall > 0)) {
    if (snowfall > 0) return { severity: 'avoid', text: 'Snow expected today — warm, waterproof boots and extra layers for the kids, and expect slower-going outdoors.' };
    if (rainHours >= 6) return { severity: 'avoid', text: pick([
      "Rain's expected most of the day — plan an indoor backup, stroller time won't be fun.",
      "Wet from morning to evening — today's a day for indoor plans, not the stroller.",
      'Steady rain expected all day — good day to swap outdoor plans for something indoors with the kids.',
    ], day, precipitation / 10) };
    return { severity: 'avoid', text: pick([
      "Heavy rain likely, but probably not all day — keep the stroller cover handy and watch for a dry window.",
      "Expect a strong downpour at some point — it likely won't last all day, so there's a good chance of a dry stretch to work around.",
      "Rain's likely to hit hard for a while — pack the cover, and keep an eye out for a break in the clouds.",
    ], day, precipitation / 5) };
  }
  if (snowfall > 0) return { severity: 'caution', text: 'Snow expected today — warm, waterproof boots and extra layers for the kids, and expect slower-going outdoors.' };
  if (rainChance >= 45) return { severity: 'caution', text: pick([
    "Rain's possible today — pack the stroller cover and a spare outfit just in case.",
    'Could go either way on rain — worth having the stroller cover within reach.',
    'Some chance of rain — nothing to cancel plans over, just keep a cover handy.',
  ], day) };
  if (apparentMax >= 35) return { severity: 'avoid', text: pick([
    'Very hot for little ones today — stick to the cooler edges of the day and stay near shade or AC through the middle of it.',
    "Today's heat will be tough on a toddler — plan around the cooler start and end of the day, and keep midday low-key indoors.",
    'Real heat today — little ones tire and overheat fast in this, so treat midday as indoor time and save outdoor stretches for morning or evening.',
  ], day, (apparentMax - 35) / 2) };
  if (apparentMin <= 3) return { severity: 'avoid', text: pick([
    'Genuinely cold for a young child outside — bundle up heavily and keep outdoor stretches short.',
    "Cold enough today that a toddler won't last long outside — heavy layers and short bursts of outdoor time only.",
    "This is proper cold for little ones — bundle up well and don't plan on being out for long.",
  ], day, (3 - apparentMin) / 2) };
  if (apparentMax >= 30) return { severity: 'caution', text: pick([
    'Warm day — extra water, shade breaks, and light clothing for the kids. Mornings and evenings will feel noticeably easier than midday.',
    'Getting warm out — nothing extreme, just plan shade breaks and extra water for the kids around midday.',
    'Warm but manageable — light clothing and regular water breaks will keep the kids comfortable.',
  ], day, (apparentMax - 30) / 2) };
  if (apparentMin <= 8) return { severity: 'caution', text: pick([
    'Cool start to the day — pack a warm layer for the kids.',
    'Chilly mornings today — bring something warm for the kids, it should ease up as the day goes on.',
    'A cool edge to the day — a light warm layer for the kids covers it.',
  ], day, (8 - apparentMin) / 2) };
  if (humidity >= 80) return { severity: 'caution', text: pick([
    'Muggy today — kids overheat faster in humid air, so more water breaks than usual, even if the temperature alone looks fine.',
    'Sticky, humid air today — little ones will feel it more than the number suggests, so pace outdoor time and keep water handy.',
    "Humidity's high today — expect the kids to tire out faster than the temperature alone would suggest.",
  ], day, (humidity - 80) / 5) };
  if (humidity >= 65) return { severity: 'caution', text: pick([
    "A bit sticky out — nothing serious, just don't be surprised if the kids tire out faster than expected.",
    'Slightly humid today — mostly just means everyone feels a touch warmer than the thermometer says.',
    'A little muggy — no real issue, just keep water handy for the kids.',
  ], day) };
  if (uv >= 8) return { severity: 'caution', text: pick([
    'Very strong sun today — sunscreen, hats, and shade breaks for everyone, especially around midday.',
    "The sun's intense today — reapply sunscreen on the kids more often than usual and take shade breaks.",
    "Strong UV today — hats and sunscreen are non-negotiable, especially for the kids' skin.",
  ], day, (uv - 8) / 2) };
  if (uv >= 6) return { severity: 'caution', text: pick([
    'Sunny and bright — worth sunscreen and a hat for the kids.',
    'Good sun out today — a hat and some sunscreen for the kids will go a long way.',
    'Bright day — nothing extreme, but sunscreen for the kids is a good idea.',
  ], day) };
  if (gusts >= 50) return { severity: 'caution', text: pick([
    'Gusty conditions — secure the stroller canopy and anything loose before you head out.',
    "Windy spells expected — worth double-checking the stroller canopy's clipped in before you leave.",
    'Breezy to gusty today — keep a hand on loose items and the stroller cover.',
  ], day, (gusts - 50) / 10) };

  const ratio = value(day.daylight_duration) ? value(day.sunshine_duration) / value(day.daylight_duration) : 0;
  const dry = rainChance < 45 && precipitation === 0;
  if (ratio > 0.85 && apparentMax >= 15 && apparentMax <= 29) return { severity: 'good', text: 'Bright, easy day — great conditions for the park or a long stroller walk.' };
  if (ratio < 0.5 && dry) return { severity: 'good', text: 'Grey skies but calm and dry — no extra prep needed, the kids will not mind the clouds.' };
  if (apparentMax >= 24 && apparentMax <= 29 && dry) return { severity: 'good', text: pick(['Warm and pleasant — light layers are all you need today.', 'Mild and sunny enough for an easy family outing.', 'Warm, calm weather for a relaxed day with the kids.'], day) };
  if (apparentMax >= 15 && apparentMax <= 23 && dry) return { severity: 'good', text: pick(['Comfortable, easy-going day for the whole family.', 'Easy, comfortable day to be out and about with the kids.', 'A calm, comfortable day for exploring together.'], day) };
  if (apparentMax < 15 && dry) return { severity: 'good', text: pick(['Crisp but calm — a light jacket covers it.', 'Cool and quiet outside — an easy day with one extra layer.', 'Fresh air and mild weather — keep a light layer handy.'], day) };
  return { severity: 'good', text: pick(['A steady day for family plans — keep things comfortable and flexible.', 'Nothing demanding in the forecast — enjoy an easy day out with the kids.', 'A manageable day for seeing the sights together.'], day) };
}

export function getPackingList(days: VerdictDay[]): string[] {
  const items = new Set<string>();
  const snow = days.some((day) => value(day.snowfall_sum) > 0);
  const rain = days.some((day) => value(day.snowfall_sum) <= 0 && value(day.precipitation_probability_max, value(day.rainChance)) >= 45);
  const heat = days.some((day) => value(day.apparent_temperature_max, value(day.feelsLike)) >= 30);
  const cold = days.some((day) => value(day.apparent_temperature_min, value(day.low)) <= 8);
  const humidity = days.some((day) => value(day.relative_humidity_2m_mean, value(day.humidity)) >= 65);
  const uv = days.some((day) => value(day.uv_index_max, value(day.uv)) >= 6);
  const wind = days.some((day) => value(day.wind_gusts_10m_max) >= 50);
  if (snow) ['Warm waterproof boots for the kids', 'Extra warm layers', 'Hand/foot warmers'].forEach((item) => items.add(item));
  if (rain) ['Stroller rain cover', 'Full spare outfit for the kids (top and bottom)', 'Ziplock or wet bag for soaked clothes'].forEach((item) => items.add(item));
  if (heat) ['Extra water or electrolyte drinks', 'Light, breathable clothing for the kids', 'Stroller sun canopy/shade attachment'].forEach((item) => items.add(item));
  if (cold) ['Warm layer for the kids', 'Warm hat and mittens for the kids', 'Light jacket for yourself'].forEach((item) => items.add(item));
  if (humidity) items.add('Extra water — humidity tires kids out faster than heat alone');
  if (uv) ['Kid-safe mineral sunscreen', 'Sun hat with neck coverage', 'Sunglasses'].forEach((item) => items.add(item));
  if (wind) items.add('Something to secure loose stroller gear');
  return [...items];
}

export function getTripSummary(days: VerdictDay[]): string {
  const verdicts = days.map((day) => getDayVerdict(day));
  const avoid = days.filter((_, index) => verdicts[index].severity === 'avoid');
  const caution = verdicts.filter((verdict) => verdict.severity === 'caution').length;
  if (avoid.length === days.length && days.length > 0) {
    const problem = avoid.some((day) => value(day.precipitation_probability_max, value(day.rainChance)) >= 70 && value(day.precipitation_sum, value(day.precipitation)) >= 5) ? 'rain' : avoid.some((day) => value(day.apparent_temperature_max, value(day.feelsLike)) >= 35) ? 'heat' : 'cold';
    const allAvoidText = problem === 'rain'
      ? 'Tough rain for the whole trip — worth having an indoor-heavy itinerary ready and keeping outdoor time short every day.'
      : problem === 'heat'
        ? 'Tough heat for the whole trip — plan around shade, water, and an indoor-heavy itinerary to keep the kids comfortable.'
        : 'Tough cold for the whole trip — keep warm layers ready and make outdoor time short between indoor plans.';
    return allAvoidText;
  }
  if (avoid.length) {
    const problem = avoid.some((day) => value(day.precipitation_probability_max, value(day.rainChance)) >= 70 && value(day.precipitation_sum, value(day.precipitation)) >= 5) ? 'rain' : avoid.some((day) => value(day.apparent_temperature_max, value(day.feelsLike)) >= 35) ? 'heat' : 'cold';
    const names = avoid.map((day) => new Date(`${day.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' }));
    const timing = names.length === 1
      ? `on ${names[0]}`
      : names.length === 2
        ? `on ${names[0]} and ${names[1]}`
        : names.length / days.length > 0.6
          ? 'for most of the trip'
          : `on ${names.length} of the ${days.length} days`;
    return days.length - avoid.length >= avoid.length ? `Mostly easy weather for the trip, but ${problem} is likely ${timing} — keep an indoor backup and adjust plans for the kids.` : `This trip has some ${problem} to work around ${timing}, so plan shorter outdoor stretches and keep the kids comfortable.`;
  }
  if (caution) return caution > days.length / 2 ? 'Comfortable trip overall, just pack for some sun and the odd warm stretch.' : 'The trip looks good overall, with a few small weather considerations for the kids.';
  return 'Easy trip weather-wise — nothing that should get in the way of time outside with the kids.';
}

function num(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function formatClock(iso: string | undefined): string {
  if (!iso) return '';
  const time = iso.includes('T') ? iso.split('T')[1] : iso;
  return time.slice(0, 5);
}

function inferCondition(rainChance: number, precipitation: number, snowfall: number, weathercode?: number | null): Condition {
  if (weathercode !== null && weathercode !== undefined) {
    return conditionFromWeatherCode(weathercode) ?? 'overcast';
  }
  if (snowfall > 0) return 'snow';
  if (rainChance >= 70 || precipitation >= 8) return 'rain';
  if (rainChance >= 40 || precipitation >= 2) return 'rain';
  if (rainChance >= 20) return 'cloudy';
  if (precipitation > 0) return 'overcast';
  return 'clear';
}

function cityLabel(place: GeocodeMatch): string {
  return [place.name, place.country].filter(Boolean).join(', ');
}

export function buildForecastFromDaily(place: GeocodeMatch, daily: DailyForecast): TripForecast {
  const days: DayForecast[] = daily.time.map((date, i) => {
    const high = num(daily.temperature_2m_max[i]);
    const low = num(daily.temperature_2m_min[i]);
    const feelsLike = num(daily.apparent_temperature_max[i]);
    const rainChance = num(daily.precipitation_probability_max[i]);
    const precipitation = num(daily.precipitation_sum[i]);
    const snowfall = num(daily.snowfall_sum[i]);
    const weathercode = daily.weathercode[i];
    const uv = num(daily.uv_index_max[i]);
    const windSpeed = num(daily.wind_speed_10m_max[i]);
    const condition = inferCondition(rainChance, precipitation, snowfall, weathercode);
    const baseDay: DayForecast = {
      date,
      high,
      low,
      feelsLike,
      rainChance,
      precipitation,
      humidity: num(daily.relative_humidity_2m_mean[i]),
      windSpeed,
      uv,
      sunrise: formatClock(daily.sunrise[i]),
      sunset: formatClock(daily.sunset[i]),
      condition,
      verdict: '',
      severity: 'good',
      temperature_2m_max: daily.temperature_2m_max[i],
      temperature_2m_min: daily.temperature_2m_min[i],
      apparent_temperature_max: daily.apparent_temperature_max[i],
      apparent_temperature_min: daily.apparent_temperature_min[i],
      precipitation_probability_max: daily.precipitation_probability_max[i],
      precipitation_sum: daily.precipitation_sum[i],
      rain_sum: daily.rain_sum[i],
      showers_sum: daily.showers_sum[i],
      snowfall_sum: daily.snowfall_sum[i],
      precipitation_hours: daily.precipitation_hours[i],
      relative_humidity_2m_mean: daily.relative_humidity_2m_mean[i],
      uv_index_max: daily.uv_index_max[i],
      wind_speed_10m_max: daily.wind_speed_10m_max[i],
      wind_gusts_10m_max: daily.wind_gusts_10m_max[i],
      daylight_duration: daily.daylight_duration[i],
      sunshine_duration: daily.sunshine_duration[i],
      weathercode: daily.weathercode[i],
    };
    const { text: verdict, severity } = getDayVerdict({ ...baseDay, tripDayIndex: i });

    return {
      ...baseDay,
      verdict,
      severity,
    };
  });

  return {
    city: cityLabel(place),
    latitude: place.latitude,
    longitude: place.longitude,
    summary: getTripSummary(days),
    days,
    packingList: getPackingList(days),
  };
}
