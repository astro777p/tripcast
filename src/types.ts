export type Severity = 'good' | 'caution' | 'avoid';

export type Condition =
  | 'clear'
  | 'mostly-clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'overcast'
  | 'fog'
  | 'light-rain'
  | 'rain'
  | 'snow'
  | 'snow-showers'
  | 'storm'
  | 'storm-rain';

export interface DayForecast {
  date: string; // ISO date string
  high: number; // °C
  low: number; // °C
  feelsLike: number; // °C
  rainChance: number; // percentage
  precipitation: number; // mm
  humidity: number; // percentage
  windSpeed: number; // km/h
  uv: number;
  sunrise: string; // "06:42"
  sunset: string; // "19:15"
  condition: Condition;
  verdict: string;
  severity: Severity;
  temperature_2m_max?: number | null;
  temperature_2m_min?: number | null;
  apparent_temperature_max?: number | null;
  apparent_temperature_min?: number | null;
  precipitation_probability_max?: number | null;
  precipitation_sum?: number | null;
  rain_sum?: number | null;
  showers_sum?: number | null;
  snowfall_sum?: number | null;
  precipitation_hours?: number | null;
  relative_humidity_2m_mean?: number | null;
  uv_index_max?: number | null;
  wind_speed_10m_max?: number | null;
  wind_gusts_10m_max?: number | null;
  daylight_duration?: number | null;
  sunshine_duration?: number | null;
  weathercode?: number | null;
}

export interface GeocodeMatch {
  id: number;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface DailyForecast {
  time: string[];
  temperature_2m_max: (number | null)[];
  temperature_2m_min: (number | null)[];
  apparent_temperature_max: (number | null)[];
  apparent_temperature_min: (number | null)[];
  relative_humidity_2m_mean: (number | null)[];
  precipitation_probability_max: (number | null)[];
  precipitation_sum: (number | null)[];
  rain_sum: (number | null)[];
  showers_sum: (number | null)[];
  snowfall_sum: (number | null)[];
  precipitation_hours: (number | null)[];
  uv_index_max: (number | null)[];
  wind_speed_10m_max: (number | null)[];
  wind_gusts_10m_max: (number | null)[];
  sunrise: string[];
  sunset: string[];
  daylight_duration: (number | null)[];
  sunshine_duration: (number | null)[];
  weathercode: (number | null)[];
}

export interface TripForecast {
  city: string;
  latitude: number;
  longitude: number;
  summary: string;
  days: DayForecast[];
  packingList: string[];
}

export type TempUnit = 'C' | 'F';
export type WindUnit = 'kmh' | 'mph';
