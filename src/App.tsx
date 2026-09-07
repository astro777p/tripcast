import { useState, useEffect, useCallback } from 'react';
import type { TripForecast } from '@/types';
import { generateMockForecast, isKnownCity } from '@/mockData';
import EmptyState from '@/components/EmptyState';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import Results from '@/components/Results';

type AppState =
  | { status: 'empty' }
  | { status: 'loading'; city: string; startDate: string; endDate: string }
  | { status: 'error'; errorType: 'not-found' | 'generic'; city: string; startDate: string; endDate: string }
  | { status: 'results'; forecast: TripForecast };

const DEFAULT_TITLE = 'Tripcast — Weather Advice for Your Trip';

function getDebugMode(): 'not-found' | 'generic' | null {
  const params = new URLSearchParams(window.location.search);
  const debug = params.get('debug');
  if (debug === 'error-notfound') return 'not-found';
  if (debug === 'error-generic') return 'generic';
  return null;
}

export default function App() {
  const [state, setState] = useState<AppState>({ status: 'empty' });

  useEffect(() => {
    switch (state.status) {
      case 'empty':
        document.title = DEFAULT_TITLE;
        break;
      case 'loading':
        document.title = 'Checking forecast…';
        break;
      case 'error':
        document.title = 'No results found';
        break;
      case 'results':
        document.title = `${state.forecast.city} — Tripcast`;
        break;
    }
  }, [state]);

  const runForecast = useCallback(
    (city: string, startDate: string, endDate: string) => {
      setState({ status: 'loading', city, startDate, endDate });

      setTimeout(() => {
        const debug = getDebugMode();
        if (debug === 'not-found') {
          setState({ status: 'error', errorType: 'not-found', city, startDate, endDate });
          return;
        }
        if (debug === 'generic') {
          setState({ status: 'error', errorType: 'generic', city, startDate, endDate });
          return;
        }
        if (!isKnownCity(city)) {
          setState({ status: 'error', errorType: 'not-found', city, startDate, endDate });
          return;
        }

        const forecast = generateMockForecast(city, startDate, endDate);
        setState({ status: 'results', forecast });
      }, 900);
    },
    [],
  );

  const handleSubmit = useCallback(
    (city: string, startDate: string, endDate: string) => {
      runForecast(city, startDate, endDate);
    },
    [runForecast],
  );

  const handleReset = useCallback(() => {
    setState({ status: 'empty' });
  }, []);

  const handleRetry = useCallback(() => {
    setState({ status: 'empty' });
  }, []);

  const handleReload = useCallback(() => {
    if (state.status === 'results') {
      const { city } = state.forecast;
      const first = state.forecast.days[0];
      const last = state.forecast.days[state.forecast.days.length - 1];
      if (first && last) {
        runForecast(city, first.date, last.date);
      }
    }
  }, [state, runForecast]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#F5F7F8' }}>
      <main className="flex-1 flex flex-col">
        {state.status === 'empty' && (
          <EmptyState onSubmit={handleSubmit} />
        )}
        {state.status === 'loading' && <LoadingState />}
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
