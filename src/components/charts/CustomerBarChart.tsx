import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useStore } from '../../store';

export const CustomerBarChart: React.FC = () => {
  const customers = useStore((state) => state.customers);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dataByMonth: Record<string, { newCustomers: number; churned: number }> = {};

  customers.forEach(c => {
    const date = new Date(c.lastContact);
    const key = monthNames[date.getMonth()];
    if (!dataByMonth[key]) dataByMonth[key] = { newCustomers: 0, churned: 0 };
    if (c.status === 'Churned') {
      dataByMonth[key].churned += 1;
    } else {
      dataByMonth[key].newCustomers += 1;
    }
  });

  const chartData = monthNames
    .filter(m => dataByMonth[m] !== undefined)
    .map(m => ({ month: m, ...dataByMonth[m] }));

  if (chartData.length === 0) {
    return (
      <div className="h-72 w-full flex items-center justify-center text-slate-400 text-sm">
        No customer data yet. Customers will appear here.
      </div>
    );
  }

  return (
    <div className="h-72 w-full text-xs">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
          <XAxis dataKey="month" stroke="#64748B" tickLine={false} axisLine={false} dy={10} />
          <YAxis stroke="#64748B" tickLine={false} axisLine={false} dx={-10} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              borderColor: '#E2E8F0',
              borderRadius: '0.75rem',
              color: '#111827',
              boxShadow: '0 10px 15px -3px rgba(0,0,0,0.08)',
            }}
          />
          <Bar dataKey="newCustomers" name="New Customers" fill="#8B5CF6" radius={[4, 4, 0, 0]} maxBarSize={40} />
          <Bar dataKey="churned" name="Churned" fill="#EF4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
