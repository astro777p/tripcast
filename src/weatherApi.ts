import type { DailyForecast, GeocodeMatch } from '@/types';

export async function fetchGeocodeMatches(name: string): Promise<GeocodeMatch[]> {
  const response = await fetch(`/api/geocode?name=${encodeURIComponent(name)}`);
  if (!response.ok) {
    throw new Error('geocoding_failed');
  }
  const data = await response.json();
  return Array.isArray(data.results) ? data.results : [];
}

export async function fetchDailyForecast(
  latitude: number,
  longitude: number,
  startDate: string,
  endDate: string,
): Promise<DailyForecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: startDate,
    end_date: endDate,
  });
  const response = await fetch(`/api/forecast?${params}`);
  if (!response.ok) {
    throw new Error('forecast_failed');
  }
  const daily = await response.json();
  if (!daily || !Array.isArray(daily.time)) {
    throw new Error('forecast_failed');
  }
  return daily as DailyForecast;
}
