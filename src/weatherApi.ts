import type { DailyForecast, GeocodeMatch } from '@/types';

const REQUEST_TIMEOUT_MS = 10000;

async function fetchWithTimeout(url: string, signal?: AbortSignal): Promise<Response> {
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);
  const abort = () => controller.abort();

  if (signal?.aborted) controller.abort();
  else signal?.addEventListener('abort', abort, { once: true });

  try {
    const response = await fetch(url, { signal: controller.signal });
    return response;
  } catch (error) {
    if (timedOut) {
      const timeoutError = new Error('request_timeout');
      timeoutError.name = 'TimeoutError';
      throw timeoutError;
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', abort);
  }
}

export async function fetchGeocodeMatches(name: string, signal?: AbortSignal): Promise<GeocodeMatch[]> {
  const response = await fetchWithTimeout(`/api/geocode?name=${encodeURIComponent(name)}`, signal);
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
  signal?: AbortSignal,
): Promise<DailyForecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: startDate,
    end_date: endDate,
  });
  const response = await fetchWithTimeout(`/api/forecast?${params}`, signal);
  if (!response.ok) {
    throw new Error('forecast_failed');
  }
  const daily = await response.json();
  if (!daily || !Array.isArray(daily.time)) {
    throw new Error('forecast_failed');
  }
  return daily as DailyForecast;
}
