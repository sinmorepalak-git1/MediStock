import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export function ChartCard({ title, subtitle, badge = 'Demo Data', children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-bold text-[#15345B]">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {badge && (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200/70">
            {badge}
          </span>
        )}
      </div>
      <div className="w-full h-64">{children}</div>
    </div>
  );
}

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '12px',
  boxShadow: '0 8px 24px -4px rgba(15, 38, 68, 0.12)',
  fontSize: '12px',
  color: '#243247',
};

export function OrderActivityAreaChart({ data, dataKey = 'orders', secondaryKey }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="tealFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#16A6A1" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#16A6A1" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="navyFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#15345B" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#15345B" stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
        <Area
          type="monotone"
          dataKey={dataKey}
          name="Orders"
          stroke="#16A6A1"
          strokeWidth={2.5}
          fillOpacity={1}
          fill="url(#tealFill)"
        />
        {secondaryKey && (
          <Area
            type="monotone"
            dataKey={secondaryKey}
            name="Purchase Value (₹k)"
            stroke="#15345B"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#navyFill)"
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function MonthlyOrdersBarChart({ data, bars }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        {bars.map((b) => (
          <Bar
            key={b.key}
            dataKey={b.key}
            name={b.name}
            fill={b.color}
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function UserGrowthLineChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Line
          type="monotone"
          dataKey="retailers"
          name="Retailers"
          stroke="#15345B"
          strokeWidth={2.5}
          dot={{ r: 4, fill: '#15345B' }}
        />
        <Line
          type="monotone"
          dataKey="wholesalers"
          name="Wholesalers"
          stroke="#16A6A1"
          strokeWidth={2.5}
          dot={{ r: 4, fill: '#16A6A1' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

const PIE_COLORS = ['#15345B', '#16A6A1', '#3B82F6', '#F59E0B', '#10B981', '#6366F1'];

export function DistributionPieChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={56}
          outerRadius={88}
          paddingAngle={3}
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
