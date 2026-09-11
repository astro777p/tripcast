import { useState, useEffect, useCallback, useRef } from 'react';
import type { GeocodeMatch, TripForecast } from '@/types';
import { fetchDailyForecast, fetchGeocodeMatches } from '@/weatherApi';
import { buildForecastFromDaily } from '@/buildForecast';
import EmptyState from '@/components/EmptyState';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import Results from '@/components/Results';
import CityPicker from '@/components/CityPicker';

type AppState =
  | { status: 'empty' }
  | { status: 'loading'; city: string; startDate: string; endDate: string }
  | { status: 'choose'; matches: GeocodeMatch[]; city: string; startDate: string; endDate: string }
  | { status: 'error'; errorType: 'not-found' | 'generic'; city: string; startDate: string; endDate: string }
  | { status: 'results'; forecast: TripForecast; startDate: string; endDate: string };

const DEFAULT_TITLE = 'Tripcast';

export default function App() {
  const [state, setState] = useState<AppState>({ status: 'empty' });
  const requestId = useRef(0);
  const requestController = useRef<AbortController | null>(null);

  function beginRequest(): AbortSignal {
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    return controller.signal;
  }

  function cancelRequest() {
    requestController.current?.abort();
    requestController.current = null;
  }

  useEffect(() => {
    switch (state.status) {
      case 'empty':
        document.title = DEFAULT_TITLE;
        break;
      case 'loading':
        document.title = 'Checking forecast…';
        break;
      case 'choose':
        document.title = 'Which city?';
        break;
      case 'error':
        document.title = 'No results found';
        break;
      case 'results':
        document.title = `${state.forecast.city} — Tripcast`;
        break;
    }
  }, [state]);

  useEffect(() => {
    if (state.status === 'empty' || state.status === 'choose' || state.status === 'results') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [state.status]);

  const loadForecast = useCallback(
    async (
      place: GeocodeMatch,
      startDate: string,
      endDate: string,
      city: string,
      id: number,
      signal: AbortSignal,
    ) => {
      try {
        const daily = await fetchDailyForecast(
          place.latitude,
          place.longitude,
          startDate,
          endDate,
          signal,
        );
        if (id !== requestId.current) return;
        const forecast = buildForecastFromDaily(place, daily);
        setState({ status: 'results', forecast, startDate, endDate });
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
        if (id !== requestId.current) return;
        setState({ status: 'error', errorType: 'generic', city, startDate, endDate });
      }
    },
    [],
  );

  const runSearch = useCallback(
    async (city: string, startDate: string, endDate: string) => {
      const id = ++requestId.current;
      const signal = beginRequest();
      setState({ status: 'loading', city, startDate, endDate });

      try {
        const matches = await fetchGeocodeMatches(city, signal);
        if (id !== requestId.current) return;

        if (matches.length === 0) {
          setState({ status: 'error', errorType: 'not-found', city, startDate, endDate });
          return;
        }

        if (matches.length > 1) {
          setState({ status: 'choose', matches, city, startDate, endDate });
          return;
        }

        await loadForecast(matches[0], startDate, endDate, city, id, signal);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
        if (id !== requestId.current) return;
        setState({ status: 'error', errorType: 'generic', city, startDate, endDate });
      }
    },
    [loadForecast],
  );

  const handleSelectPlace = useCallback(
    (match: GeocodeMatch) => {
      if (state.status !== 'choose') return;
      const { city, startDate, endDate } = state;
      const id = ++requestId.current;
      const signal = beginRequest();
      setState({ status: 'loading', city, startDate, endDate });
      void loadForecast(match, startDate, endDate, city, id, signal);
    },
    [state, loadForecast],
  );

  const handleReset = useCallback(() => {
    requestId.current += 1;
    cancelRequest();
    setState({ status: 'empty' });
  }, []);

  const handleRetry = useCallback(() => {
    requestId.current += 1;
    cancelRequest();
    setState({ status: 'empty' });
  }, []);

  const handleReload = useCallback(() => {
    if (state.status !== 'results') return;
    const { forecast, startDate, endDate } = state;
    const id = ++requestId.current;
    const signal = beginRequest();
    setState({ status: 'loading', city: forecast.city, startDate, endDate });
    void loadForecast(
      {
        id: 0,
        name: forecast.city,
        latitude: forecast.latitude,
        longitude: forecast.longitude,
      },
      startDate,
      endDate,
      forecast.city,
      id,
      signal,
    );
  }, [state, loadForecast]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#F5F7F8' }}>
      <main className="flex-1 flex flex-col">
        {state.status === 'empty' && (
          <EmptyState onSubmit={runSearch} />
        )}
        {state.status === 'loading' && <LoadingState />}
        {state.status === 'choose' && (
          <CityPicker
            matches={state.matches}
            onSelect={handleSelectPlace}
            onReset={handleReset}
          />
        )}
        {state.status === 'error' && (
          <ErrorState type={state.errorType} onRetry={handleRetry} />
        )}
        {state.status === 'results' && (
          <Results forecast={state.forecast} onReset={handleReset} onReload={handleReload} />
        )}
      </main>
    </div>
  );
}
