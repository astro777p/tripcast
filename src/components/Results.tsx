import { useState, useMemo, useEffect, useRef } from 'react';
import type { TripForecast, TempUnit, WindUnit } from '@/types';
import DayCard from './DayCard';
import DayDetailModal from './DayDetailModal';
import PackingList from './PackingList';
import { RotateCcw, ArrowUp, Luggage } from 'lucide-react';

interface ResultsProps {
  forecast: TripForecast;
  onReset: () => void;
  onReload: () => void;
}

export default function Results({ forecast, onReset, onReload }: ResultsProps) {
  const [tempUnit, setTempUnit] = useState<TempUnit>('C');
  const [windUnit, setWindUnit] = useState<WindUnit>('kmh');
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const packingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onScroll() {
      setShowTopBtn(window.scrollY > 400);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function scrollToPacking() {
    packingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const { warmestDate, coolestDate } = useMemo(() => {
    if (forecast.days.length === 0) return { warmestDate: null, coolestDate: null };
    let warmest = forecast.days[0];
    let coolest = forecast.days[0];
    for (const day of forecast.days) {
      if (day.high > warmest.high) warmest = day;
      if (day.high < coolest.high) coolest = day;
    }
    return { warmestDate: warmest.date, coolestDate: coolest.date };
  }, [forecast.days]);

  const expandedDay = expandedDate
    ? forecast.days.find((d) => d.date === expandedDate) ?? null
    : null;

  function toggleTemp() {
    setTempUnit((prev) => (prev === 'C' ? 'F' : 'C'));
  }

  function toggleWind() {
    setWindUnit((prev) => (prev === 'kmh' ? 'mph' : 'kmh'));
  }

  return (
    <div className="w-full max-w-xl mx-auto px-5 pt-8 pb-6 sm:pt-12">
      {/* Top bar: city, unit toggles, reload, new search */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="text-sm font-medium text-accent-700 dark:text-slate-300">{forecast.city}</span>
        <div className="flex flex-wrap items-center justify-between gap-3 order-3 basis-full pt-2 sm:order-none sm:basis-auto sm:pt-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              <button
                onClick={toggleTemp}
                className="text-xs font-semibold px-2.5 py-1 rounded-md border dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 transition-colors"
              >
                <span className={tempUnit === 'C' ? 'text-white bg-accent-500 px-1.5 py-0.5 rounded' : 'text-accent-600 dark:text-slate-300 px-1.5 py-0.5'}>°C</span>
                <span className={tempUnit === 'F' ? 'text-white bg-accent-500 px-1.5 py-0.5 rounded' : 'text-accent-600 dark:text-slate-300 px-1.5 py-0.5'}>°F</span>
              </button>
              <button
                onClick={toggleWind}
                className="text-xs font-semibold px-2.5 py-1 rounded-md border dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 transition-colors"
              >
                <span className={windUnit === 'kmh' ? 'text-white bg-accent-500 px-1.5 py-0.5 rounded' : 'text-accent-600 dark:text-slate-300 px-1.5 py-0.5'}>km/h</span>
                <span className={windUnit === 'mph' ? 'text-white bg-accent-500 px-1.5 py-0.5 rounded' : 'text-accent-600 dark:text-slate-300 px-1.5 py-0.5'}>mph</span>
              </button>
            </div>
            <button
              onClick={onReload}
              className="flex items-center gap-1 text-xs font-medium text-accent-600 dark:text-slate-300 hover:text-accent-700 dark:hover:text-slate-100 transition-colors"
              aria-label="Reload forecast"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
          <button
            onClick={scrollToPacking}
            className="flex items-center gap-1.5 text-xs font-medium text-accent-600 dark:text-slate-300 hover:text-accent-700 dark:hover:text-slate-100 transition-colors"
          >
            <Luggage className="w-3.5 h-3.5" strokeWidth={2} />
            Packing list
          </button>
        </div>
        <button
          onClick={onReset}
          className="order-2 bg-accent-500 hover:bg-accent-600 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors sm:order-none"
        >
          New search
        </button>
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A1D1F] dark:text-slate-100 leading-tight mb-6 animate-fade-in-up">
        {forecast.summary}
      </h1>

      <div className="space-y-3">
        {forecast.days.map((day, i) => (
          <div
            key={day.date}
            className="animate-fade-in-up"
            style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}
          >
            <DayCard
              day={day}
              tempUnit={tempUnit}
              windUnit={windUnit}
              tag={
                day.date === warmestDate ? 'warmest' :
                day.date === coolestDate ? 'coolest' : null
              }
              onExpand={() => setExpandedDate(day.date)}
            />
          </div>
        ))}
      </div>

      <div ref={packingRef}>
        <PackingList items={forecast.packingList} />
      </div>

      {expandedDay && (
        <DayDetailModal
          day={expandedDay}
          tempUnit={tempUnit}
          windUnit={windUnit}
          onClose={() => setExpandedDate(null)}
        />
      )}

      {/* Floating back-to-top button */}
      {showTopBtn && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-5 right-5 w-11 h-11 rounded-full bg-accent-500 hover:bg-accent-600 text-white flex items-center justify-center shadow-lg transition-colors animate-fade-in z-40"
          aria-label="Back to top"
        >
          <ArrowUp className="w-5 h-5" strokeWidth={2} />
        </button>
      )}
    </div>
  );
}
