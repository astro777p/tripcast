import { useState } from 'react';
import { Check, Luggage } from 'lucide-react';

interface PackingListProps {
  items: string[];
}

export default function PackingList({ items }: PackingListProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const allChecked = checked.size === items.length && items.length > 0;

  function toggle(item: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(item)) {
        next.delete(item);
      } else {
        next.add(item);
      }
      return next;
    });
  }

  return (
    <div className="mt-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#1A1D1F] dark:text-slate-100 mb-3">
        <Luggage className="w-5 h-5 text-accent-500" strokeWidth={2} />
        Packing list
      </h2>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-accent-100 dark:border-slate-700 p-4">
        {allChecked ? (
          <div className="flex flex-col items-center justify-center py-6 animate-all-set">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center mb-3">
              <Check className="w-6 h-6 text-severity-good animate-check-pop" strokeWidth={2.5} />
            </div>
            <p className="text-base font-semibold text-[#1A1D1F] dark:text-slate-100">You're all set!</p>
            <p className="text-sm text-accent-600 dark:text-slate-300 mt-1">Everything's checked off. Have a good trip.</p>
          </div>
        ) : (
          <ul className="space-y-1">
            {items.map((item) => {
              const isChecked = checked.has(item);
              return (
                <li key={item}>
                  <button
                    onClick={() => toggle(item)}
                    className="flex items-center gap-3 w-full text-left py-1.5 group"
                  >
                    <span
                      className={`flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        isChecked
                          ? 'bg-accent-500 border-accent-500'
                          : 'border-accent-200 dark:border-slate-600 group-hover:border-accent-400'
                      }`}
                    >
                      {isChecked && (
                        <Check className="w-3.5 h-3.5 text-white animate-check-pop" strokeWidth={3} />
                      )}
                    </span>
                    <span
                      className={`text-sm transition-colors ${
                        isChecked ? 'text-accent-400 line-through' : 'text-accent-800 dark:text-slate-200'
                      }`}
                    >
                      {item}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
