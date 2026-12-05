const TONE_STYLES = {
  blue: {
    card: "bg-gradient-to-br from-blue-100/80 via-blue-50/70 to-white border-blue-200/90 border-t-[3px] border-t-blue-600",
    iconBg: "bg-blue-600 text-white shadow-xs",
    watermark: "text-blue-600",
    note: "text-blue-700",
  },
  emerald: {
    card: "bg-gradient-to-br from-emerald-100/80 via-teal-50/70 to-white border-emerald-200/90 border-t-[3px] border-t-emerald-500",
    iconBg: "bg-emerald-600 text-white shadow-xs",
    watermark: "text-emerald-600",
    note: "text-emerald-700",
  },
  teal: {
    card: "bg-gradient-to-br from-teal-100/80 via-emerald-50/65 to-white border-teal-200/90 border-t-[3px] border-t-teal-600",
    iconBg: "bg-teal-600 text-white shadow-xs",
    watermark: "text-teal-600",
    note: "text-teal-700",
  },
  indigo: {
    card: "bg-gradient-to-br from-indigo-100/80 via-indigo-50/70 to-white border-indigo-200/90 border-t-[3px] border-t-indigo-600",
    iconBg: "bg-indigo-600 text-white shadow-xs",
    watermark: "text-indigo-600",
    note: "text-indigo-700",
  },
  sky: {
    card: "bg-gradient-to-br from-sky-100/80 via-cyan-50/70 to-white border-sky-200/90 border-t-[3px] border-t-sky-500",
    iconBg: "bg-sky-600 text-white shadow-xs",
    watermark: "text-sky-600",
    note: "text-sky-700",
  },
  amber: {
    card: "bg-gradient-to-br from-amber-100/85 via-orange-50/65 to-white border-amber-200/90 border-t-[3px] border-t-amber-500",
    iconBg: "bg-amber-500 text-white shadow-xs",
    watermark: "text-amber-600",
    note: "text-amber-700",
  },
  orange: {
    card: "bg-gradient-to-br from-orange-100/85 via-amber-50/65 to-white border-orange-200/90 border-t-[3px] border-t-orange-500",
    iconBg: "bg-orange-500 text-white shadow-xs",
    watermark: "text-orange-600",
    note: "text-orange-700",
  },
  rose: {
    card: "bg-gradient-to-br from-rose-100/80 via-red-50/65 to-white border-rose-200/90 border-t-[3px] border-t-rose-500",
    iconBg: "bg-rose-600 text-white shadow-xs",
    watermark: "text-rose-600",
    note: "text-rose-700",
  },
  purple: {
    card: "bg-gradient-to-br from-purple-100/80 via-violet-50/65 to-white border-purple-200/90 border-t-[3px] border-t-purple-600",
    iconBg: "bg-purple-600 text-white shadow-xs",
    watermark: "text-purple-600",
    note: "text-purple-700",
  },
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "blue",
  className = "",
}) {
  const style = TONE_STYLES[tone] || TONE_STYLES.blue;

  return (
    <div
      className={`relative overflow-hidden rounded-xl p-4 sm:p-5 border shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between min-h-[112px] ${style.card} ${className}`}
    >
      {Icon && (
        <Icon
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-3 -right-3 w-20 h-20 opacity-[0.13] -rotate-12 ${style.watermark}`}
        />
      )}

      <div className="relative z-10 flex items-start justify-between gap-2.5">
        <p className="text-xs font-semibold text-slate-700 leading-snug">{title}</p>
        {Icon && (
          <span
            className={`w-8 h-8 rounded-lg ${style.iconBg} flex items-center justify-center shrink-0`}
          >
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>

      <div className="relative z-10 mt-2.5">
        <p className="text-2xl font-bold text-slate-900 tabular-nums leading-none">
          {value}
        </p>
        {subtitle && (
          <p className={`text-[11px] font-semibold mt-1.5 ${style.note}`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
