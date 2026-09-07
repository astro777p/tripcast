export type Severity = 'good' | 'caution' | 'avoid';

export type Condition = 'clear' | 'cloudy' | 'overcast' | 'rain' | 'storm' | 'snow';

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
}

export interface TripForecast {
  city: string;
  summary: string;
  days: DayForecast[];
  packingList: string[];
}

export type TempUnit = 'C' | 'F';
export type WindUnit = 'kmh' | 'mph';
