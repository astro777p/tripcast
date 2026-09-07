import type { TempUnit, WindUnit } from '@/types';

export function convertTemp(celsius: number, unit: TempUnit): number {
  if (unit === 'F') return Math.round(celsius * 9 / 5 + 32);
  return Math.round(celsius);
}

export function convertWind(kmh: number, unit: WindUnit): number {
  if (unit === 'mph') return Math.round(kmh * 0.621371);
  return Math.round(kmh);
}

export function tempLabel(unit: TempUnit): string {
  return unit === 'F' ? '°F' : '°C';
}

export function windLabel(unit: WindUnit): string {
  return unit === 'mph' ? 'mph' : 'km/h';
}
