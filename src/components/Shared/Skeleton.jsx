export function StatCardsSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl p-4 sm:p-5 border border-slate-200 bg-white min-h-[112px] animate-pulse flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="h-3.5 w-24 bg-slate-200 rounded" />
            <div className="w-8 h-8 rounded-lg bg-slate-200 shrink-0" />
          </div>
          <div className="mt-3 space-y-2">
            <div className="h-6 w-16 bg-slate-200 rounded" />
            <div className="h-3 w-28 bg-slate-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 6 }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-pulse">
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex gap-4">
        {Array.from({ length: cols }).map((_, idx) => (
          <div key={idx} className="h-3 flex-1 bg-slate-200 rounded" />
        ))}
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={rowIdx} className="px-4 py-4 flex items-center gap-4">
            {Array.from({ length: cols }).map((__, colIdx) => (
              <div
                key={colIdx}
                className={`h-3.5 flex-1 rounded ${
                  colIdx === 0 ? "bg-slate-200 max-w-[120px]" : "bg-slate-100"
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 animate-pulse">
      <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <div className="h-5 w-64 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-10 bg-slate-100 rounded-lg" />
          <div className="h-10 bg-slate-100 rounded-lg" />
        </div>
        <div className="h-20 bg-slate-100 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-10 bg-slate-100 rounded-lg" />
          <div className="h-10 bg-slate-100 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-10 bg-slate-100 rounded-lg" />
          <div className="h-10 bg-slate-100 rounded-lg" />
        </div>
      </div>
      <div className="space-y-5">
        <div className="h-52 bg-slate-200 rounded-xl" />
        <div className="h-32 bg-white border border-slate-200 rounded-xl" />
      </div>
    </div>
  );
}

export function SidebarBrandSkeleton() {
  return (
    <div className="flex items-center gap-3 animate-pulse">
      <div className="w-[84px] h-11 rounded-xl bg-slate-700/60 shrink-0" />
      <div className="space-y-1.5 flex-1">
        <div className="h-4 w-24 bg-slate-700/60 rounded" />
        <div className="h-2.5 w-28 bg-slate-800/80 rounded" />
      </div>
    </div>
  );
}

export function SidebarSiteSkeleton() {
  return (
    <div className="w-full p-2.5 rounded-xl bg-[#131e33] border border-slate-700/60 flex items-center gap-2.5 animate-pulse">
      <div className="w-9 h-9 rounded-lg bg-slate-700/60 shrink-0" />
      <div className="space-y-1.5 flex-1 min-w-0">
        <div className="h-3.5 w-28 bg-slate-700/60 rounded" />
        <div className="h-2.5 w-20 bg-slate-800/80 rounded" />
      </div>
    </div>
  );
}

export function SectionGridSkeleton({ cols = 2, rows = 2 }) {
  const total = cols * rows;
  return (
    <div
      className={`grid grid-cols-1 ${
        cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"
      } gap-5 animate-pulse`}
    >
      {Array.from({ length: total }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
        >
          <div className="h-4 w-44 bg-slate-200 rounded" />
          <div className="h-3 w-full bg-slate-100 rounded" />
          <div className="h-3 w-5/6 bg-slate-100 rounded" />
          <div className="h-16 w-full bg-slate-100 rounded-lg" />
        </div>
      ))}
    </div>
  );
}
