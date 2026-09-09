import type {
  Condition,
  DailyForecast,
  DayForecast,
  GeocodeMatch,
  Severity,
  TripForecast,
} from '@/types';
import { getDayVerdict, getPackingList } from '@/lib/verdictLogic';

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
      humidity: 0,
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
      precipitation_probability_max: daily.precipitation_probability_max[i],
      precipitation_sum: daily.precipitation_sum[i],
      uv_index_max: daily.uv_index_max[i],
      wind_speed_10m_max: daily.wind_speed_10m_max[i],
    };
    const { text: verdict, severity } = getDayVerdict(baseDay);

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
    summary: buildSummary(days),
    days,
    packingList: getPackingList(days),
  };
}
