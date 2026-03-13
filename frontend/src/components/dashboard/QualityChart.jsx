import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const QualityChart = ({ stats }) => {
  const data = [
    { name: 'Premium', value: 585, color: '#4caf50' },
    { name: 'Standard', value: 400, color: '#2196f3' },
    { name: 'Low', value: 200, color: '#ff9800' },
    { name: 'Invalid', value: 65, color: '#f44336' }
  ];

  return (
    <div className="quality-chart-card">
      <div className="card-header">
        <h3>Quality Distribution</h3>
      </div>
      
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ background: '#1a1a2e', border: '1px solid #4facfe' }}
            labelStyle={{ color: '#fff' }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
      
      <div className="quality-stats">
        <div className="stat-item">
          <span className="dot premium"></span>
          <span>Premium: {data[0].value}</span>
        </div>
        <div className="stat-item">
          <span className="dot standard"></span>
          <span>Standard: {data[1].value}</span>
        </div>
        <div className="stat-item">
          <span className="dot low"></span>
          <span>Low: {data[2].value}</span>
        </div>
        <div className="stat-item">
          <span className="dot invalid"></span>
          <span>Invalid: {data[3].value}</span>
        </div>
      </div>
    </div>
  );
};

export default QualityChart;