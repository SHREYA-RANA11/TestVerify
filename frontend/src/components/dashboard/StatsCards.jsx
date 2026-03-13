import React from 'react';
import { Activity, CheckCircle, XCircle, TrendingUp } from 'lucide-react';

const StatsCards = ({ stats }) => {
  const cards = [
    {
      title: 'Total Tests',
      value: stats.totalTests,
      icon: Activity,
      color: '#4facfe',
      bgColor: 'rgba(79, 172, 254, 0.1)',
      change: '+12%'
    },
    {
      title: 'Authentic',
      value: stats.authentic,
      icon: CheckCircle,
      color: '#4caf50',
      bgColor: 'rgba(76, 175, 80, 0.1)',
      change: '+8%'
    },
    {
      title: 'Fake Detected',
      value: stats.fake,
      icon: XCircle,
      color: '#f44336',
      bgColor: 'rgba(244, 67, 54, 0.1)',
      change: '-3%'
    },
    {
      title: 'Accuracy',
      value: `${stats.accuracy}%`,
      icon: TrendingUp,
      color: '#ff9800',
      bgColor: 'rgba(255, 152, 0, 0.1)',
      change: '+2%'
    }
  ];

  return (
    <div className="stats-grid">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div key={index} className="stat-card" style={{ backgroundColor: card.bgColor }}>
            <div className="stat-header">
              <h3>{card.title}</h3>
              <Icon size={24} color={card.color} />
            </div>
            <div className="stat-value">{card.value}</div>
            <div className="stat-footer">
              <span className="stat-change" style={{ color: card.change.startsWith('+') ? '#4caf50' : '#f44336' }}>
                {card.change}
              </span>
              <span className="stat-period">vs last week</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;