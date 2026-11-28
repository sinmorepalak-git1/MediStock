import React from 'react';

export default function Logo({ variant = 'dark', collapsed = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-10 h-10' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';
  const primaryText = variant === 'light' ? 'text-white' : 'text-[#15345B]';
  const subText = variant === 'light' ? 'text-slate-300' : 'text-slate-500';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-[#16A6A1] flex items-center justify-center shadow-sm shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="w-5 h-5 text-white" fill="none">
          <rect x="6" y="6" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="2.2" />
          <path d="M16 10.5V21.5M10.5 16H21.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
      {!collapsed && (
        <div className="leading-tight">
          <span className={`${textSize} font-bold tracking-tight ${primaryText}`}>
            Medi<span className="text-[#16A6A1]">Stock</span>
          </span>
          {size === 'lg' && (
            <p className={`text-[11px] font-medium ${subText}`}>B2B Pharma Procurement</p>
          )}
        </div>
      )}
    </div>
  );
}
