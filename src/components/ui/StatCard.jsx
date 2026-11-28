import React from 'react';

const TONE_MAP = {
  navy: 'bg-[#15345B]/10 text-[#15345B]',
  teal: 'bg-[#16A6A1]/12 text-[#118A85]',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'teal',
  badge,
  onClick,
}) {
  const iconTone = TONE_MAP[tone] || TONE_MAP.teal;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs transition-all duration-200 ${
        onClick ? 'hover:border-[#16A6A1]/50 hover:shadow-md cursor-pointer' : 'hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
              {title}
            </p>
            {badge && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                {badge}
              </span>
            )}
          </div>
          <p className="text-2xl sm:text-[26px] font-bold text-[#15345B] tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconTone}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {subtitle && (
        <p className="mt-3 text-xs text-slate-500 flex items-center gap-1.5">{subtitle}</p>
      )}
    </Wrapper>
  );
}
