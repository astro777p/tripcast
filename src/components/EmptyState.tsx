import { useState } from 'react';
import { Calendar, MapPin, Search } from 'lucide-react';
import { Moon, Sun } from 'lucide-react';
import type { Theme } from '@/App';

interface EmptyStateProps {
  onSubmit: (city: string, startDate: string, endDate: string) => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function maxDateISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDateLong(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function EmptyState({ onSubmit, theme, onThemeChange }: EmptyStateProps) {
  const [city, setCity] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [validationError, setValidationError] = useState('');

  const minDate = todayISO();
  const maxDate = maxDateISO();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!city.trim()) {
      setValidationError('Enter a city to search.');
      return;
    }
    if (!startDate || !endDate) {
      setValidationError('Pick both a start and end date.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setValidationError('End date must be after the start date.');
      return;
    }
    setValidationError('');
    onSubmit(city.trim(), startDate, endDate);
  }

  return (
    <div className="w-full max-w-xl mx-auto px-5 pt-10 pb-6 sm:pt-16">
      <div className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1A1D1F] dark:text-slate-100 tracking-tight mb-3">
          Tripcast
        </h1>
        <p className="text-accent-700 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
          Pick a city and travel dates. Get a simple verdict on whether
          the weather will be family friendly, plus a packing list for everyone on the trip.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="min-w-0 bg-white dark:bg-slate-800 rounded-2xl border border-accent-100 dark:border-slate-700 p-5 sm:p-6 shadow-sm"
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="city" className="block text-sm font-semibold text-accent-700 dark:text-slate-300 mb-1.5">
              City
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-accent-400" strokeWidth={2} />
              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Pilani"
                className="w-full pl-10 pr-4 py-2.5 text-base rounded-lg border border-accent-200 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:placeholder:text-slate-400 focus:border-accent-500 focus:ring-2 focus:ring-accent-50 outline-none transition-colors"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="start-date" className="block text-sm font-semibold text-accent-700 dark:text-slate-300 mb-1.5">
                Start date
              </label>
              <div className="relative min-w-0 max-w-full overflow-hidden">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-accent-400 pointer-events-none" strokeWidth={2} />
                <input
                  id="start-date"
                  type="date"
                  value={startDate}
                  min={minDate}
                  max={maxDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="block w-full h-[46px] min-w-0 max-w-full box-border px-3 py-0 text-center text-base rounded-lg border border-accent-200 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 focus:border-accent-500 focus:ring-2 focus:ring-accent-50 outline-none transition-colors"
                />
              </div>
            </div>
            <div className="min-w-0">
              <label htmlFor="end-date" className="block text-sm font-semibold text-accent-700 dark:text-slate-300 mb-1.5">
                End date
              </label>
              <div className="relative min-w-0 max-w-full overflow-hidden">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-accent-400 pointer-events-none" strokeWidth={2} />
                <input
                  id="end-date"
                  type="date"
                  value={endDate}
                  min={startDate || minDate}
                  max={maxDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="block w-full h-[46px] min-w-0 max-w-full box-border px-3 py-0 text-center text-base rounded-lg border border-accent-200 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 focus:border-accent-500 focus:ring-2 focus:ring-accent-50 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {startDate && endDate && new Date(endDate) >= new Date(startDate) && (
            <p className="text-sm text-accent-600 dark:text-slate-300">
              {formatDateLong(startDate)} to {formatDateLong(endDate)}
            </p>
          )}

          {validationError && (
            <p className="text-sm text-severity-avoid dark:text-red-300 font-medium">{validationError}</p>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            <Search className="w-4.5 h-4.5" strokeWidth={2} />
            Check the forecast
          </button>

        </div>
      </form>
      <div className="flex items-center justify-center pt-4">
        <button
          type="button"
          onClick={() => onThemeChange(theme === 'light' ? 'dark' : 'light')}
          className="inline-flex items-center gap-2 rounded-lg border border-accent-200 px-3 py-1.5 text-sm font-semibold text-accent-700 transition-colors hover:bg-accent-50 focus:outline-none focus:ring-2 focus:ring-accent-300 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? <Moon className="h-4 w-4" strokeWidth={2} /> : <Sun className="h-4 w-4" strokeWidth={2} />}
          {theme === 'light' ? 'Dark' : 'Light'}
        </button>
      </div>
    </div>
  );
}
