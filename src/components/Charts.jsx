import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface border border-gray-200 dark:border-gray-800 p-3 rounded-lg shadow-lg">
        <p className="text-sm font-semibold text-textMain mb-1">{label}</p>
        {payload.map((p, idx) => (
          <p key={idx} className="text-sm text-textMuted">
            <span className="font-medium" style={{ color: p.color }}>{p.name}: </span>
            {p.value.toLocaleString()} {p.name === 'Speed' ? 'km/h' : 'articles'}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const SpeedChart = ({ data }) => {
  return (
    <div className="bg-surface p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 h-[300px] flex flex-col">
      <h3 className="text-sm font-medium text-textMuted uppercase tracking-wider mb-4">ISS Speed Trend (Last 30 polls)</h3>
      <div className="flex-1 w-full">
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} vertical={false} />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 10, fill: '#64748b' }} 
                tickMargin={10}
                minTickGap={20}
              />
              <YAxis 
                domain={['auto', 'auto']} 
                tick={{ fontSize: 10, fill: '#64748b' }}
                width={45}
              />
              <RechartsTooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="speed" 
                name="Speed"
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
                animationDuration={300}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-textMuted text-sm">
            Waiting for more data points...
          </div>
        )}
      </div>
    </div>
  );
};

export const NewsChart = ({ articles }) => {
  // Group articles by source as a proxy for "category" distribution
  const distribution = articles.reduce((acc, curr) => {
    const source = curr.source?.name || 'Unknown';
    if (!acc[source]) acc[source] = 0;
    acc[source] += 1;
    return acc;
  }, {});

  const data = Object.keys(distribution).map(key => ({
    name: key,
    value: distribution[key]
  })).sort((a, b) => b.value - a.value).slice(0, 7); // Top 7 sources

  return (
    <div className="bg-surface p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 h-[300px] flex flex-col">
      <h3 className="text-sm font-medium text-textMuted uppercase tracking-wider mb-4">News Distribution (By Source)</h3>
      <div className="flex-1 w-full">
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                animationDuration={500}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-textMuted text-sm">
            No news data available.
          </div>
        )}
      </div>
    </div>
  );
};
