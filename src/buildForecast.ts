import type {
  Condition,
  DailyForecast,
  DayForecast,
  GeocodeMatch,
  Severity,
  TripForecast,
} from '@/types';

const SEVERITY_RANK: Record<Severity, number> = { good: 0, caution: 1, avoid: 2 };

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

function inferVerdict(
  high: number,
  feelsLike: number,
  rainChance: number,
  precipitation: number,
  windSpeed: number,
  uv: number,
  low: number,
  condition: Condition,
): { verdict: string; severity: Severity } {
  if (high >= 33 || feelsLike >= 36) {
    return {
      severity: 'avoid',
      verdict: 'Avoid being outside between 11am and 4pm when the heat peaks.',
    };
  }
  if (condition === 'snow') {
    return {
      severity: 'avoid',
      verdict: 'Snow is in the forecast — dress warm and leave extra time to get around.',
    };
  }
  if (rainChance >= 70 || precipitation >= 8) {
    return {
      severity: 'caution',
      verdict: 'Carry a raincoat and plan indoor activities for the afternoon.',
    };
  }
  if (uv >= 10) {
    return {
      severity: 'caution',
      verdict: 'The UV index is high enough that sunscreen is not optional.',
    };
  }
  if (windSpeed >= 24) {
    return {
      severity: 'caution',
      verdict: 'Cool and windy enough to want a jacket, but no real rain expected.',
    };
  }
  if (rainChance >= 40) {
    return {
      severity: 'caution',
      verdict: 'Comfortable for walking around, with only a slight shower risk.',
    };
  }
  if (low <= 7) {
    return {
      severity: 'caution',
      verdict: 'Chilly enough that you will want layers, especially in the morning.',
    };
  }
  if (condition === 'clear' && high >= 20) {
    return {
      severity: 'good',
      verdict: 'A genuinely lovely day to spend outdoors.',
    };
  }
  return {
    severity: 'good',
    verdict: 'A solid travel day with nothing in the forecast to work around.',
  };
}

function buildPackingList(days: DayForecast[]): string[] {
  const items = new Set<string>();

  for (const day of days) {
    if (day.high >= 29) items.add('Sunscreen (SPF 50)');
    if (day.uv >= 7) items.add('Sunglasses');
    if (day.rainChance >= 40) items.add('Rain jacket');
    if (day.low <= 13) items.add('Light jacket');
    if (day.low <= 7) items.add('Warm layers');
    if (day.windSpeed >= 24) items.add('Windbreaker');
    if (day.high >= 27 && day.low >= 16) items.add('Breathable clothing');
    if (day.high <= 21 && day.low >= 7) items.add('Long sleeves');
    if (day.condition === 'snow') items.add('Insulated coat');
  }

  items.add('Comfortable walking shoes');

  return Array.from(items);
}

function buildSummary(days: DayForecast[]): string {
  if (days.length === 0) {
    return 'No daily forecast came back for those dates.';
  }

  const worst = days.reduce((max, d) =>
    SEVERITY_RANK[d.severity] > SEVERITY_RANK[max.severity] ? d : max,
  );
  const goodCount = days.filter((d) => d.severity === 'good').length;
  const avoidCount = days.filter((d) => d.severity === 'avoid').length;
  const cautionCount = days.filter((d) => d.severity === 'caution').length;

  const conditionWord = worst.condition === 'clear' ? 'clear skies' : worst.condition;

  if (avoidCount >= 1 && goodCount <= 1) {
    return `Rough weather for most of this trip — plan around ${conditionWord} on the worst day.`;
  }
  if (avoidCount >= 1) {
    return `Mostly decent trip, but one day has ${conditionWord} you'll want to work around.`;
  }
  if (cautionCount > goodCount) {
    return `Mixed bag — more iffy days than clear ones, so stay flexible with your plans.`;
  }
  if (goodCount === days.length) {
    return `Great pick — the forecast looks good for every day of this trip.`;
  }
  return `A reasonable trip overall, with a couple of days worth watching but nothing to cancel over.`;
}

function cityLabel(place: GeocodeMatch): string {
  return [place.name, place.country].filter(Boolean).join(', ');
}

export function buildForecastFromDaily(place: GeocodeMatch, daily: DailyForecast): TripForecast {
  const days: DayForecast[] = daily.time.map((date, i) => {
    const high = Math.round(num(daily.temperature_2m_max[i]));
    const low = Math.round(num(daily.temperature_2m_min[i]));
    const feelsLike = Math.round(num(daily.apparent_temperature_max[i]));
    const rainChance = Math.round(num(daily.precipitation_probability_max[i]));
    const precipitation = Math.round(num(daily.precipitation_sum[i]) * 10) / 10;
    const uv = Math.round(num(daily.uv_index_max[i]));
    const windSpeed = Math.round(num(daily.wind_speed_10m_max[i]));
    const condition = inferCondition(rainChance, precipitation, high);
    const { verdict, severity } = inferVerdict(
      high,
      feelsLike,
      rainChance,
      precipitation,
      windSpeed,
      uv,
      low,
      condition,
    );

    return {
      date,
      high,
      low,
      feelsLike,
      rainChance,
      precipitation,
      humidity: 0,
      windSpeed,
      uv,
      sunrise: formatClock(daily.sunrise[i]),
      sunset: formatClock(daily.sunset[i]),
      condition,
      verdict,
      severity,
    };
  });

  return {
    city: cityLabel(place),
    latitude: place.latitude,
    longitude: place.longitude,
    summary: buildSummary(days),
    days,
    packingList: buildPackingList(days),
  };
}
