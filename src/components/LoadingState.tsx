export default function LoadingState() {
  return (
    <div className="w-full max-w-xl mx-auto px-5 pt-8 pb-6 sm:pt-12">
      {/* Top bar skeleton */}
      <div className="flex items-center justify-between mb-4">
        <div className="skeleton-pulse h-4 w-20 bg-accent-100 dark:bg-slate-700" />
        <div className="flex gap-2">
          <div className="skeleton-pulse h-6 w-16 bg-accent-100 dark:bg-slate-700 rounded-md" />
          <div className="skeleton-pulse h-6 w-16 bg-accent-100 dark:bg-slate-700 rounded-md" />
        </div>
      </div>

      {/* Summary skeleton */}
      <div className="mb-6">
        <div className="skeleton-pulse h-9 w-3/4 bg-accent-100 dark:bg-slate-700 mb-2" />
        <div className="skeleton-pulse h-9 w-1/2 bg-accent-100 dark:bg-slate-700" />
      </div>

      {/* Day card skeletons matching new layout */}
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="card-gradient rounded-xl border border-accent-100 dark:border-slate-700 p-4"
          >
            {/* Top row: date+dot (left), icon block (right) */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="skeleton-pulse w-2.5 h-2.5 rounded-full bg-accent-100 dark:bg-slate-700" />
                <div className="skeleton-pulse h-4 w-28 bg-accent-100 dark:bg-slate-700" />
              </div>
              <div className="skeleton-pulse w-10 h-10 rounded-lg bg-accent-100 dark:bg-slate-700" />
            </div>

            {/* Verdict skeleton */}
            <div className="skeleton-pulse h-5 w-full bg-accent-100 dark:bg-slate-700 mb-2" />
            <div className="skeleton-pulse h-5 w-4/5 bg-accent-100 dark:bg-slate-700 mb-4" />

            {/* Temp block skeleton */}
            <div className="flex items-baseline gap-2 mb-1">
              <div className="skeleton-pulse h-8 w-14 bg-accent-100 dark:bg-slate-700" />
              <div className="skeleton-pulse h-4 w-12 bg-accent-100 dark:bg-slate-700" />
            </div>
            <div className="skeleton-pulse h-3 w-20 bg-accent-100 dark:bg-slate-700 mb-3" />

            {/* Detail row + tag skeleton */}
            <div className="flex items-center gap-4">
              <div className="skeleton-pulse h-3 w-14 bg-accent-100 dark:bg-slate-700" />
              <div className="skeleton-pulse h-3 w-14 bg-accent-100 dark:bg-slate-700" />
              <div className="skeleton-pulse h-5 w-20 bg-accent-100 dark:bg-slate-700 rounded-full ml-auto" />
            </div>
          </div>
        ))}
      </div>

      {/* Packing list skeleton */}
      <div className="mt-6">
        <div className="skeleton-pulse h-5 w-32 bg-accent-100 dark:bg-slate-700 mb-3" />
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-accent-100 dark:border-slate-700 p-4 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="skeleton-pulse w-5 h-5 rounded-md bg-accent-100 dark:bg-slate-700" />
              <div className="skeleton-pulse h-3 flex-1 bg-accent-100 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
