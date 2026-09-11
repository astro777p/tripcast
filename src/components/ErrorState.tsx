import { CloudOff, AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  type: 'not-found' | 'generic';
  onRetry: () => void;
}

export default function ErrorState({ type, onRetry }: ErrorStateProps) {
  const isNotFound = type === 'not-found';

  return (
    <div className="w-full max-w-xl mx-auto px-5 pt-16 pb-10 sm:pt-24">
      <div className="flex flex-col items-center text-center">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-5 ${isNotFound ? 'bg-accent-50 dark:bg-slate-700' : 'bg-amber-50 dark:bg-amber-950/50'}`}>
          {isNotFound ? (
            <CloudOff className="w-8 h-8 text-accent-400" strokeWidth={1.5} />
          ) : (
            <AlertTriangle className="w-8 h-8 text-severity-caution" strokeWidth={1.5} />
          )}
        </div>

        <h2 className="text-2xl font-bold text-[#1A1D1F] dark:text-slate-100 mb-2">
          {isNotFound ? 'No forecast for that city' : 'Something went wrong'}
        </h2>

        <p className="text-accent-700 dark:text-slate-300 text-base leading-relaxed mb-6 max-w-sm">
          {isNotFound
            ? 'Could not find weather data for the city you entered. Check the spelling or try a nearby major city.'
            : 'The forecast service is not responding right now. This is usually temporary, so please try again in a moment.'}
        </p>

        <button
          onClick={onRetry}
          className="flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={2} />
          Try again
        </button>
      </div>
    </div>
  );
}
