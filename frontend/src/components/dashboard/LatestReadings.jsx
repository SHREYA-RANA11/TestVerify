import React from 'react';
import { Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const LatestReadings = ({ readings }) => {
  const getQualityIcon = (quality) => {
    switch(quality) {
      case 'Premium': return <CheckCircle className="quality-icon premium" />;
      case 'Standard': return <CheckCircle className="quality-icon standard" />;
      case 'Low': return <AlertTriangle className="quality-icon low" />;
      case 'Invalid': return <XCircle className="quality-icon invalid" />;
      default: return null;
    }
  };

  return (
    <div className="latest-readings-card">
      <div className="card-header">
        <h3>Latest Readings</h3>
        <Clock size={16} className="header-icon" />
      </div>
      
      <div className="readings-list">
        {readings.map((reading) => (
          <div key={reading.id} className={`reading-item ${reading.quality.toLowerCase()}`}>
            <div className="reading-time">{reading.time}</div>
            <div className="reading-device">{reading.device}</div>
            <div className="reading-values">
              <span className="ph">pH: {reading.ph}</span>
              <span className="tds">TDS: {reading.tds}</span>
              <span className="temp">{reading.temp}°C</span>
            </div>
            <div className="reading-product">
              <span>{reading.product}</span>
              <span className={`quality-badge ${reading.quality.toLowerCase()}`}>
                {getQualityIcon(reading.quality)}
                {reading.quality}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      <button className="view-all-btn">View All History →</button>
    </div>
  );
};

export default LatestReadings;