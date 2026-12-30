'use client';

import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

// const COLORS = ['var(--color-brand-primary)', 'var(--color-brand-secondary)'];

const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={12}
      fontWeight={600}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function CustomPieChart({ data }) {
  return (
    <ResponsiveContainer height={207} width="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={85}
          paddingAngle={0}
          stroke="none"
          dataKey="value"
          label={renderCustomizedLabel}
          labelLine={false}
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={
                entry.name === 'Group A'
                  ? 'var(--color-brand-secondary)'
                  : entry.name === 'Group B'
                    ? 'var(--color-brand-primary)'
                    : entry.name === 'Group C'
                      ? 'var(--color-back-900)'
                      : 'var(--color-error-500)'
              }
            />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
}
