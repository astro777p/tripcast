import type { DayForecast, TripForecast, Severity } from '@/types';

const MOCK_DAYS: Omit<DayForecast, 'date'>[] = [
  {
    high: 26,
    low: 16,
    feelsLike: 27,
    rainChance: 5,
    precipitation: 0,
    humidity: 45,
    windSpeed: 11,
    uv: 7,
    sunrise: '06:42',
    sunset: '19:15',
    condition: 'clear',
    verdict: 'A genuinely lovely day to spend outdoors.',
    severity: 'good',
  },
  {
    high: 20,
    low: 12,
    feelsLike: 18,
    rainChance: 80,
    precipitation: 8,
    humidity: 82,
    windSpeed: 22,
    uv: 2,
    sunrise: '06:43',
    sunset: '19:13',
    condition: 'rain',
    verdict: 'Carry a raincoat and plan indoor activities for the afternoon.',
    severity: 'caution',
  },
  {
    high: 22,
    low: 14,
    feelsLike: 21,
    rainChance: 20,
    precipitation: 1,
    humidity: 58,
    windSpeed: 14,
    uv: 5,
    sunrise: '06:44',
    sunset: '19:11',
    condition: 'cloudy',
    verdict: 'Comfortable for walking around, with only a slight shower risk.',
    severity: 'good',
  },
  {
    high: 33,
    low: 23,
    feelsLike: 36,
    rainChance: 10,
    precipitation: 0,
    humidity: 38,
    windSpeed: 8,
    uv: 10,
    sunrise: '06:45',
    sunset: '19:10',
    condition: 'clear',
    verdict: 'Avoid being outside between 11am and 4pm when the heat peaks.',
    severity: 'avoid',
  },
  {
    high: 18,
    low: 10,
    feelsLike: 16,
    rainChance: 40,
    precipitation: 3,
    humidity: 68,
    windSpeed: 29,
    uv: 3,
    sunrise: '06:46',
    sunset: '19:08',
    condition: 'overcast',
    verdict: 'Cool and windy enough to want a jacket, but no real rain expected.',
    severity: 'caution',
  },
  {
    high: 24,
    low: 15,
    feelsLike: 24,
    rainChance: 15,
    precipitation: 0,
    humidity: 52,
    windSpeed: 13,
    uv: 6,
    sunrise: '06:47',
    sunset: '19:06',
    condition: 'cloudy',
    verdict: 'A solid travel day with nothing in the forecast to work around.',
    severity: 'good',
  },
];

const KNOWN_CITIES = [
  'lisbon', 'porto', 'paris', 'london', 'tokyo', 'new york',
  'san francisco', 'rome', 'barcelona', 'amsterdam', 'berlin',
  'sydney', 'vancouver', 'chicago', 'boston', 'seattle',
];

const SEVERITY_RANK: Record<Severity, number> = { good: 0, caution: 1, avoid: 2 };

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function buildPackingList(days: Omit<DayForecast, 'date'>[]): string[] {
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

function buildSummary(days: Omit<DayForecast, 'date'>[]): string {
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

export function generateMockForecast(city: string, startDate: string, endDate: string): TripForecast {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days: DayForecast[] = [];

  const cursor = new Date(start);
  let mockIdx = 0;
  while (cursor <= end && days.length < 14) {
    const mockDay = MOCK_DAYS[mockIdx % MOCK_DAYS.length];
    days.push({ ...mockDay, date: formatDate(cursor) });
    cursor.setDate(cursor.getDate() + 1);
    mockIdx++;
  }

  return {
    city: cityDisplay(city),
    summary: buildSummary(days),
    days,
    packingList: buildPackingList(days),
  };
}

function cityDisplay(city: string): string {
  return city
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export function isKnownCity(city: string): boolean {
  return KNOWN_CITIES.includes(city.trim().toLowerCase());
}
