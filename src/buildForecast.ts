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

const value = (raw: number | null | undefined, fallback = 0): number =>
  typeof raw === 'number' && Number.isFinite(raw) ? raw : fallback;

function pick(options: string[], day: VerdictDay, magnitude = 0): string {
  const offset = day.tripDayIndex ?? 0;
  return options[(Math.floor(Math.max(0, magnitude)) + offset) % options.length];
}

export function getDayVerdict(day: VerdictDay): DayVerdict {
  const rainChance = value(day.precipitation_probability_max, value(day.rainChance));
  const precipitation = value(day.precipitation_sum, value(day.precipitation));
  const rainHours = value(day.precipitation_hours);
  const apparentMax = value(day.apparent_temperature_max, value(day.feelsLike));
  const apparentMin = value(day.apparent_temperature_min, value(day.low));
  const humidity = value(day.relative_humidity_2m_mean, value(day.humidity));
  const uv = value(day.uv_index_max, value(day.uv));
  const gusts = value(day.wind_gusts_10m_max);

  if (rainChance >= 70 && precipitation >= 5) {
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
  if (rainChance >= 45) return { severity: 'caution', text: pick([
    "Rain's possible today — pack the stroller cover and a spare outfit just in case.",
    'Could go either way on rain — worth having the stroller cover within reach.',
    'Some chance of rain — nothing to cancel plans over, just keep a cover handy.',
  ], day) };
  if (apparentMax >= 35) return { severity: 'avoid', text: pick([
    `Very hot for little ones today — with sunrise at ${day.sunrise} and sunset at ${day.sunset}, stick to the first couple hours after sunrise or the last couple before sunset, and stay near shade or AC through the middle of the day.`,
    `Today's heat will be tough on a toddler — plan around the cooler edges of the day (sunrise ${day.sunrise}, sunset ${day.sunset}) and keep midday low-key indoors.`,
    `Real heat today — little ones tire and overheat fast in this, so treat midday as indoor time and save outdoor stretches for near sunrise (${day.sunrise}) or sunset (${day.sunset}).`,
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
  const rain = days.some((day) => value(day.precipitation_probability_max, value(day.rainChance)) >= 45);
  const heat = days.some((day) => value(day.apparent_temperature_max, value(day.feelsLike)) >= 30);
  const cold = days.some((day) => value(day.apparent_temperature_min, value(day.low)) <= 8);
  const humidity = days.some((day) => value(day.relative_humidity_2m_mean, value(day.humidity)) >= 65);
  const uv = days.some((day) => value(day.uv_index_max, value(day.uv)) >= 6);
  const wind = days.some((day) => value(day.wind_gusts_10m_max) >= 50);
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
  if (avoid.length) {
    const problem = avoid.some((day) => value(day.precipitation_probability_max, value(day.rainChance)) >= 70 && value(day.precipitation_sum, value(day.precipitation)) >= 5) ? 'rain' : avoid.some((day) => value(day.apparent_temperature_max, value(day.feelsLike)) >= 35) ? 'heat' : 'cold';
    const dates = avoid.map((day) => new Date(`${day.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long' })).join(' and ');
    return days.length - avoid.length >= avoid.length ? `Mostly easy weather for the trip, but ${dates} look like ${problem} days — keep an indoor backup and adjust plans for the kids.` : `This trip has some ${problem} to work around on ${dates}, so plan shorter outdoor stretches and keep the kids comfortable.`;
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

function inferCondition(rainChance: number, precipitation: number, high: number): Condition {
  if (precipitation >= 1 && high <= 1) return 'snow';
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
    const uv = num(daily.uv_index_max[i]);
    const windSpeed = num(daily.wind_speed_10m_max[i]);
    const condition = inferCondition(rainChance, precipitation, high);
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
