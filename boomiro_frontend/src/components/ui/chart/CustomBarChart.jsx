'use client';

import {
  BarChart,
  Bar,
  ResponsiveContainer,
  YAxis,
  XAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

function CustomBarChart({ data }) {
  return (
    <div className="w-full max-w-full h-[219px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} stackOffset="sign">
          <CartesianGrid strokeDasharray="3 3" />
          <YAxis width={40} tickMargin={40} />
          <XAxis dataKey="name" />
          <Tooltip />
          {/* <Legend /> */}
          <Bar dataKey="value" fill="var(--color-brand-secondary)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
} 

export default CustomBarChart;
