import { MapPin } from 'lucide-react';
import type { GeocodeMatch } from '@/types';

interface CityPickerProps {
  matches: GeocodeMatch[];
  onSelect: (match: GeocodeMatch) => void;
  onReset: () => void;
}

function placeSubtitle(match: GeocodeMatch): string {
  return [match.admin1, match.country].filter(Boolean).join(', ');
}

export default function CityPicker({ matches, onSelect, onReset }: CityPickerProps) {
  return (
    <div className="w-full max-w-xl mx-auto px-5 pt-10 pb-6 sm:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A1D1F] dark:text-slate-100 tracking-tight">
          Which city did you mean?
        </h1>
        <button
          onClick={onReset}
          className="bg-accent-500 hover:bg-accent-600 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors"
        >
          New search
        </button>
      </div>
      <p className="text-accent-700 dark:text-slate-300 text-base leading-relaxed mb-6">
        Several places match that name. Pick the one you are traveling to.
      </p>

      <div className="space-y-3">
        {matches.map((match) => {
          const subtitle = placeSubtitle(match);
          return (
            <button
              key={match.id}
              onClick={() => onSelect(match)}
              className="card-gradient rounded-xl border border-accent-100 dark:border-slate-700 p-4 w-full text-left transition-shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-accent-300"
            >
              <div className="flex items-start gap-3">
                <MapPin className="w-4.5 h-4.5 text-accent-400 mt-1 flex-shrink-0" strokeWidth={2} />
                <div>
                  <p className="text-lg font-bold text-[#1A1D1F] dark:text-slate-100 leading-snug">{match.name}</p>
                  {subtitle && (
                    <p className="text-sm font-medium text-accent-700 dark:text-slate-300 mt-1">{subtitle}</p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
