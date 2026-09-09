import type { DayForecast, Severity } from '@/types';

export interface DayVerdict {
  text: string;
  severity: Severity;
}

export type VerdictDay = Partial<DayForecast> & {
  temperature_2m_max?: number | null;
  temperature_2m_min?: number | null;
  apparent_temperature_max?: number | null;
  precipitation_probability_max?: number | null;
  precipitation_sum?: number | null;
  uv_index_max?: number | null;
  wind_speed_10m_max?: number | null;
};

interface DayConditions {
  high: number;
  low: number;
  feelsLike: number;
  rainChance: number;
  precipitation: number;
  uv: number;
  windSpeed: number;
}

function value(raw: number | null | undefined, normalized: number | undefined): number {
  return raw ?? normalized ?? 0;
}

function conditions(day: VerdictDay): DayConditions {
  return {
    high: value(day.temperature_2m_max, day.high),
    low: value(day.temperature_2m_min, day.low),
    feelsLike: value(day.apparent_temperature_max, day.feelsLike),
    rainChance: value(day.precipitation_probability_max, day.rainChance),
    precipitation: value(day.precipitation_sum, day.precipitation),
    uv: value(day.uv_index_max, day.uv),
    windSpeed: value(day.wind_speed_10m_max, day.windSpeed),
  };
}

function isExtremeHeat(day: DayConditions): boolean {
  return day.high >= 32 || day.feelsLike >= 35;
}

function isExtremeCold(day: DayConditions): boolean {
  return day.low <= 5;
}

function isHeavyRain(day: DayConditions): boolean {
  return day.rainChance >= 70 && day.precipitation >= 5;
}

function isModerateRain(day: DayConditions): boolean {
  return day.rainChance >= 50;
}

function isModerateCold(day: DayConditions): boolean {
  return day.low <= 10;
}

function isHighUv(day: DayConditions): boolean {
  return day.uv >= 6;
}

function isStrongWind(day: DayConditions): boolean {
  return day.windSpeed >= 35;
}

export function getDayVerdict(day: VerdictDay): DayVerdict {
  const weather = conditions(day);

  if (isExtremeHeat(weather)) {
    return {
      text: 'Very hot for little ones — stick to mornings and stay near shade or AC.',
      severity: 'avoid',
    };
  }
  if (isExtremeCold(weather)) {
    return {
      text: 'Quite cold for a young child outside — bundle up and keep outdoor stretches short.',
      severity: 'avoid',
    };
  }
  if (isHeavyRain(weather)) {
    return {
      text: "Wet day — plan an indoor backup, stroller time won't be fun.",
      severity: 'avoid',
    };
  }
  if (isModerateRain(weather)) {
    return {
      text: "Rain's likely — bring a stroller cover and a change of clothes just in case.",
      severity: 'caution',
    };
  }
  if (isModerateCold(weather)) {
    return {
      text: 'Cool start — pack an extra layer for the kids.',
      severity: 'caution',
    };
  }
  if (isHighUv(weather)) {
    return {
      text: 'Strong sun today — sunscreen and hats for everyone, especially midday.',
      severity: 'caution',
    };
  }
  if (isStrongWind(weather)) {
    return {
      text: 'Breezy — the stroller canopy will get a workout.',
      severity: 'caution',
    };
  }

  if (weather.high >= 26) {
    return { text: 'Warm and clear — good day for the park, just pace the midday hours.', severity: 'good' };
  }
  if (weather.high >= 20) {
    return { text: 'Easy, comfortable day to be out and about with the kids.', severity: 'good' };
  }
  if (weather.high < 15) {
    return { text: 'Mild and dry — a pleasant day for short outings with the kids.', severity: 'good' };
  }
  return { text: 'Comfortable weather for exploring together at an easy pace.', severity: 'good' };
}

export function getPackingList(days: VerdictDay[]): string[] {
  const items = new Set<string>();
  const weather = days.map(conditions);
  const hasRain = weather.some((day) => isHeavyRain(day) || isModerateRain(day));
  const hasHeat = weather.some(isExtremeHeat);
  const hasUv = weather.some(isHighUv);
  const hasCold = weather.some((day) => isExtremeCold(day) || isModerateCold(day));
  const hasWind = weather.some(isStrongWind);

  if (hasRain) {
    items.add('Stroller rain cover');
    items.add('Compact umbrella');
    items.add('Spare change of clothes for the kids');
  }
  if (hasHeat) {
    items.add('Light, breathable clothing for everyone');
    items.add('Extra water bottles/sippy cups');
    items.add('Sun hat for the kids');
  }
  if (hasUv) {
    items.add('Kid-safe sunscreen');
    items.add('Sunglasses');
    if (!hasHeat) items.add('Sun hats');
  }
  if (hasCold) {
    items.add('Warm layer/jacket for the kids');
    items.add('Light jacket for yourself');
  }
  if (hasWind) {
    items.add('Something to secure loose items/stroller canopy');
  }

  return Array.from(items);
}
