import React from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const STYLES = {
  success: {
    wrap: 'bg-white border-emerald-200 text-[#243247]',
    iconWrap: 'bg-emerald-50 text-emerald-600',
    Icon: CheckCircle2,
  },
  warning: {
    wrap: 'bg-white border-amber-200 text-[#243247]',
    iconWrap: 'bg-amber-50 text-amber-600',
    Icon: AlertTriangle,
  },
  danger: {
    wrap: 'bg-white border-red-200 text-[#243247]',
    iconWrap: 'bg-red-50 text-red-600',
    Icon: XCircle,
  },
  info: {
    wrap: 'bg-white border-teal-200 text-[#243247]',
    iconWrap: 'bg-teal-50 text-[#16A6A1]',
    Icon: Info,
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none">
      {toasts.map((toast) => {
        const cfg = STYLES[toast.type] || STYLES.info;
        const Icon = cfg.Icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg ${cfg.wrap}`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${cfg.iconWrap}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              {toast.title && <p className="text-xs font-bold text-[#15345B]">{toast.title}</p>}
              <p className="text-xs text-slate-600 leading-relaxed mt-0.5">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
