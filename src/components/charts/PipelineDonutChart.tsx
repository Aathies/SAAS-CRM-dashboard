import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useStore } from '../../store';

const COLORS = ['#94A3B8', '#38BDF8', '#8B5CF6', '#F59E0B', '#10B981'];
const STATUS_LABELS = ['Pending', 'Processing', 'Shipped', 'Cancelled', 'Delivered'];

export const PipelineDonutChart: React.FC = () => {
  const orders = useStore((state) => state.orders);

  const statusCounts: Record<string, number> = {};
  orders.forEach(o => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });

  const chartData = STATUS_LABELS
    .filter(s => statusCounts[s] > 0)
    .map(s => ({ name: s, value: statusCounts[s] }));

  if (chartData.length === 0) {
    return (
      <div className="h-72 w-full flex items-center justify-center text-slate-400 dark:text-slate-600 text-sm">
        No orders yet. Pipeline status will appear here.
      </div>
    );
  }

  return (
    <div className="h-72 w-full text-xs flex flex-col justify-center">
      <ResponsiveContainer width="100%" height="80%">
        <PieChart>
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              borderColor: 'hsl(var(--border))',
              borderRadius: '0.75rem',
              color: 'hsl(var(--foreground))',
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
            }}
          />
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={4}
            dataKey="value"
          >
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      {/* Custom Legend */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-2 px-2 select-none">
        {chartData.map((entry, index) => (
          <div key={`legend-${index}`} className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <span>{entry.name} ({entry.value})</span>
          </div>
        ))}
      </div>
    </div>
  );
};
