import React from 'react';

const STATUS_STYLES = {
  // Orders
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Accepted: 'bg-teal-50 text-[#118A85] border-teal-200',
  Processing: 'bg-blue-50 text-blue-700 border-blue-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',

  // Stock
  'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200',
  'Out of Stock': 'bg-red-50 text-red-700 border-red-200',

  // Verification / Account
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Suspended: 'bg-red-50 text-red-700 border-red-200',

  // Invoices & Tickets
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Due: 'bg-amber-50 text-amber-700 border-amber-200',
  Open: 'bg-red-50 text-red-700 border-red-200',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Warning: 'bg-amber-50 text-amber-700 border-amber-200',
  High: 'bg-red-50 text-red-700 border-red-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
};

const DOT_STYLES = {
  Pending: 'bg-amber-500',
  Accepted: 'bg-[#16A6A1]',
  Processing: 'bg-blue-500',
  Completed: 'bg-emerald-500',
  Rejected: 'bg-red-500',
  'In Stock': 'bg-emerald-500',
  'Low Stock': 'bg-amber-500',
  'Out of Stock': 'bg-red-500',
  Verified: 'bg-emerald-500',
  Approved: 'bg-emerald-500',
  Suspended: 'bg-red-500',
  Paid: 'bg-emerald-500',
  Due: 'bg-amber-500',
  Open: 'bg-red-500',
  'Under Review': 'bg-amber-500',
  Resolved: 'bg-emerald-500',
  Success: 'bg-emerald-500',
  Warning: 'bg-amber-500',
};

export function getStockStatus(stock, reorderLevel = 50) {
  if (stock <= 0) return 'Out of Stock';
  if (stock <= reorderLevel) return 'Low Stock';
  return 'In Stock';
}

export default function StatusBadge({ status, showDot = true, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const dot = DOT_STYLES[status] || 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
      {status}
    </span>
  );
}
