import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useStore } from '../../store';

export const RevenueAreaChart: React.FC = () => {
  const orders = useStore((state) => state.orders);

  // Build monthly revenue aggregation from real order data
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueByMonth: Record<string, number> = {};

  orders
    .filter(o => o.status !== 'Cancelled')
    .forEach(o => {
      const date = new Date(o.date);
      const key = monthNames[date.getMonth()];
      revenueByMonth[key] = (revenueByMonth[key] || 0) + o.amount;
    });

  const chartData = monthNames
    .filter(m => revenueByMonth[m] !== undefined)
    .map(m => ({ month: m, revenue: revenueByMonth[m] }));

  if (chartData.length === 0) {
    return (
      <div className="h-72 w-full flex items-center justify-center text-slate-400 text-sm">
        No revenue data yet. Orders will appear here.
      </div>
    );
  }

  return (
    <div className="h-72 w-full text-xs">
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
          <XAxis
            dataKey="month"
            stroke="#64748B"
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis
            stroke="#64748B"
            tickLine={false}
            axisLine={false}
            dx={-10}
            tickFormatter={(v) => `$${v / 1000}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#E2E8F0',
              borderRadius: '0.75rem',
              color: '#111827',
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.08)',
            }}
            formatter={(value: any) => [`$${value.toLocaleString()}`, 'Revenue']}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#4F46E5"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#revenueGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
