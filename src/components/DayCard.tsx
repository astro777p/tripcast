import type { DayForecast, Severity, TempUnit, WindUnit } from '@/types';
import { convertTemp, convertWind, tempLabel, windLabel } from '@/utils/units';
import { Droplets, Wind, ChevronRight } from 'lucide-react';
import WeatherIcon from './WeatherIcon';

const SEVERITY_DOT: Record<Severity, string> = {
  good: 'bg-severity-good',
  caution: 'bg-severity-caution',
  avoid: 'bg-severity-avoid',
};

function formatDateLong(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

interface DayCardProps {
  day: DayForecast;
  tempUnit: TempUnit;
  windUnit: WindUnit;
  tag?: 'warmest' | 'coolest' | null;
  onExpand: () => void;
}

export default function DayCard({ day, tempUnit, windUnit, tag, onExpand }: DayCardProps) {
  return (
    <button
      onClick={onExpand}
      className="card-gradient rounded-xl border border-accent-100 dark:border-slate-700 p-4 w-full text-left transition-shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-accent-300"
    >
      {/* Top row: date + dot (left), weather icon (right) */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${SEVERITY_DOT[day.severity]}`} />
          <span className="text-sm font-medium text-accent-700 dark:text-slate-300">
            {formatDateLong(day.date)}
          </span>
        </div>
        <WeatherIcon condition={day.condition} size={40} />
      </div>

      {/* Verdict — largest, boldest element */}
      <p className="text-lg font-bold text-[#1A1D1F] dark:text-slate-100 leading-snug mb-4">
        {day.verdict}
      </p>

      {/* Temperature block */}
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-3xl font-extrabold text-[#1A1D1F] dark:text-slate-100">
          {convertTemp(day.high, tempUnit)}{tempLabel(tempUnit)}
        </span>
        <span className="text-sm font-medium text-accent-600 dark:text-slate-300">
          / {convertTemp(day.low, tempUnit)}{tempLabel(tempUnit)}
        </span>
      </div>
      <p className="text-xs text-accent-600 dark:text-slate-400 mb-3">
        Feels like {convertTemp(day.feelsLike, tempUnit)}{tempLabel(tempUnit)}
      </p>

      {/* Icon-labeled detail row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-accent-700 dark:text-slate-300">
        <span className="flex items-center gap-1">
          <Droplets className="w-3.5 h-3.5 text-accent-400" strokeWidth={2} />
          {day.rainChance}% rain
        </span>
        <span className="flex items-center gap-1">
          <Wind className="w-3.5 h-3.5 text-accent-400" strokeWidth={2} />
          {convertWind(day.windSpeed, windUnit)} {windLabel(windUnit)}
        </span>
        {tag && (
          <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${
            tag === 'warmest'
              ? 'bg-orange-50 text-orange-600'
              : 'bg-sky-50 text-sky-600'
          }`}>
            {tag === 'warmest' ? 'Warmest day' : 'Coolest day'}
          </span>
        )}
        <ChevronRight className="w-4 h-4 text-accent-300 ml-auto" strokeWidth={2} />
      </div>
    </button>
  );
}
