import { useEffect } from 'react';
import type { DayForecast, TempUnit, WindUnit } from '@/types';
import { convertTemp, convertWind, tempLabel, windLabel } from '@/utils/units';
import { Droplets, Wind, Sun, Sunrise, Sunset, X, Gauge } from 'lucide-react';
import WeatherIcon from './WeatherIcon';

interface DayDetailModalProps {
  day: DayForecast;
  tempUnit: TempUnit;
  windUnit: WindUnit;
  onClose: () => void;
}

function formatDateLong(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-accent-100 dark:border-slate-700 last:border-0">
      <span className="flex items-center gap-2.5 text-sm text-accent-700 dark:text-slate-300">
        {icon}
        {label}
      </span>
      <span className="text-sm font-semibold text-[#1A1D1F] dark:text-slate-100">{value}</span>
    </div>
  );
}

export default function DayDetailModal({ day, tempUnit, windUnit, onClose }: DayDetailModalProps) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/30 animate-overlay-in" />

      <div
        className="relative bg-white dark:bg-slate-800 rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-md max-h-[85vh] overflow-y-auto animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with close button */}
        <div className="card-gradient px-5 pt-5 pb-4 rounded-t-2xl sm:rounded-t-2xl">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-accent-700 dark:text-slate-300 mb-1">
                {formatDateLong(day.date)}
              </p>
              <p className="text-lg font-bold text-[#1A1D1F] dark:text-slate-100 leading-snug pr-4">
                {day.verdict}
              </p>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 w-8 h-8 rounded-full bg-white/80 dark:bg-slate-700/80 hover:bg-white dark:hover:bg-slate-600 flex items-center justify-center transition-colors"
              aria-label="Close"
            >
              <X className="w-4.5 h-4.5 text-accent-700 dark:text-slate-200" strokeWidth={2} />
            </button>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <WeatherIcon condition={day.condition} size={36} />
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#1A1D1F] dark:text-slate-100">
                {convertTemp(day.high, tempUnit)}{tempLabel(tempUnit)}
              </span>
              <span className="text-sm font-medium text-accent-600 dark:text-slate-300">
                / {convertTemp(day.low, tempUnit)}{tempLabel(tempUnit)}
              </span>
            </div>
          </div>
        </div>

        {/* Detail rows */}
        <div className="px-5 py-2">
          <DetailRow
            icon={<Gauge className="w-4 h-4 text-accent-400" strokeWidth={2} />}
            label="Feels like"
            value={`${convertTemp(day.feelsLike, tempUnit)}${tempLabel(tempUnit)}`}
          />
          <DetailRow
            icon={<Droplets className="w-4 h-4 text-accent-400" strokeWidth={2} />}
            label="Humidity"
            value={`${day.humidity}%`}
          />
          <DetailRow
            icon={<Droplets className="w-4 h-4 text-accent-400" strokeWidth={2} />}
            label="Rain chance"
            value={`${day.rainChance}%`}
          />
          <DetailRow
            icon={<Droplets className="w-4 h-4 text-accent-400" strokeWidth={2} />}
            label="Precipitation"
            value={`${day.precipitation} mm`}
          />
          <DetailRow
            icon={<Sun className="w-4 h-4 text-accent-400" strokeWidth={2} />}
            label="UV index"
            value={`${day.uv}`}
          />
          <DetailRow
            icon={<Wind className="w-4 h-4 text-accent-400" strokeWidth={2} />}
            label="Wind speed"
            value={`${convertWind(day.windSpeed, windUnit)} ${windLabel(windUnit)}`}
          />
          <DetailRow
            icon={<Sunrise className="w-4 h-4 text-accent-400" strokeWidth={2} />}
            label="Sunrise"
            value={day.sunrise}
          />
          <DetailRow
            icon={<Sunset className="w-4 h-4 text-accent-400" strokeWidth={2} />}
            label="Sunset"
            value={day.sunset}
          />
        </div>
      </div>
    </div>
  );
}
