import React, { useState, useEffect } from 'react';
import { Activity, TrendingUp, Droplets, Thermometer, Shield, AlertCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StatsCards from './StatsCards';
import LatestReadings from './LatestReadings';
import QualityChart from './QualityChart';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalTests: 1250,
    authentic: 985,
    fake: 265,
    accuracy: 94.2
  });

  const [recentData, setRecentData] = useState([
    { time: '09:00', ph: 6.5, tds: 280, temp: 25 },
    { time: '10:00', ph: 6.2, tds: 320, temp: 24 },
    { time: '11:00', ph: 6.8, tds: 220, temp: 26 },
    { time: '12:00', ph: 6.1, tds: 380, temp: 23 },
    { time: '13:00', ph: 6.4, tds: 290, temp: 25 },
    { time: '14:00', ph: 6.7, tds: 310, temp: 24 },
  ]);

  const [latestReadings, setLatestReadings] = useState([
    { id: 1, time: '2 min ago', device: 'ESP32_001', ph: 6.5, tds: 280, temp: 25, product: 'Turmeric', quality: 'Premium' },
    { id: 2, time: '5 min ago', device: 'ESP32_001', ph: 6.2, tds: 320, temp: 24, product: 'Cumin', quality: 'Standard' },
    { id: 3, time: '12 min ago', device: 'ESP32_002', ph: 4.2, tds: 520, temp: 25, product: 'Honey', quality: 'Premium' },
    { id: 4, time: '25 min ago', device: 'ESP32_001', ph: 5.8, tds: 450, temp: 26, product: 'Milk', quality: 'Invalid' },
    { id: 5, time: '1 hour ago', device: 'ESP32_003', ph: 6.8, tds: 220, temp: 23, product: 'Coriander', quality: 'Standard' },
  ]);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>
          <Activity className="header-icon" />
          Dashboard Overview
        </h1>
        <div className="header-badge">
          <span className="live-indicator"></span>
          Live Updates
        </div>
      </div>

      <StatsCards stats={stats} />

      <div className="charts-row">
        <div className="chart-card">
          <div className="chart-header">
            <Droplets className="chart-icon" />
            <h3>pH Trends</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={recentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="time" stroke="#8f9bb3" />
              <YAxis domain={[0, 14]} stroke="#8f9bb3" />
              <Tooltip 
                contentStyle={{ background: '#1a1a2e', border: '1px solid #4facfe' }}
                labelStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="ph" stroke="#4facfe" strokeWidth={2} dot={{ fill: '#4facfe' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <TrendingUp className="chart-icon" />
            <h3>TDS Levels</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={recentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="time" stroke="#8f9bb3" />
              <YAxis stroke="#8f9bb3" />
              <Tooltip 
                contentStyle={{ background: '#1a1a2e', border: '1px solid #4facfe' }}
                labelStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="tds" stroke="#00f2fe" strokeWidth={2} dot={{ fill: '#00f2fe' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dashboard-grid">
        <QualityChart stats={stats} />
        <LatestReadings readings={latestReadings} />
      </div>
    </div>
  );
};

export default Dashboard;