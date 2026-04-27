'use client';

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const visitData = [
  { month: 'Jan', visits: 2, revenue: 4000 },
  { month: 'Feb', visits: 1, revenue: 3000 },
  { month: 'Mar', visits: 2, revenue: 4500 },
  { month: 'Apr', visits: 0, revenue: 0 },
  { month: 'May', visits: 3, revenue: 7200 },
  { month: 'Jun', visits: 2, revenue: 5000 },
  { month: 'Jul', visits: 1, revenue: 2800 },
  { month: 'Aug', visits: 2, revenue: 4200 },
  { month: 'Sep', visits: 0, revenue: 0 },
  { month: 'Oct', visits: 3, revenue: 8100 },
  { month: 'Nov', visits: 2, revenue: 5200 },
  { month: 'Dec', visits: 2, revenue: 6000 },
];

export function VisitChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={visitData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis dataKey="month" stroke="#888" />
        <YAxis stroke="#888" />
        <Tooltip
          contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
          labelStyle={{ color: '#fff' }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="visits"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: '#3b82f6', r: 4 }}
          activeDot={{ r: 6 }}
          name="Number of Visits"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

const spendingData = [
  { year: '2023', amount: 12500 },
  { year: '2024', amount: 38200 },
  { year: '2025', amount: 67500 },
  { year: '2026', amount: 67550 },
];

export function SpendingChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={spendingData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
        <XAxis dataKey="year" stroke="#888" />
        <YAxis stroke="#888" />
        <Tooltip
          contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
          labelStyle={{ color: '#fff' }}
          formatter={(value) => `$${value.toLocaleString()}`}
        />
        <Bar
          dataKey="amount"
          fill="#8b5cf6"
          radius={[8, 8, 0, 0]}
          name="Total Spending"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
