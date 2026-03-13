import React from 'react';
import { Droplets, Beaker, Thermometer } from 'lucide-react';

const SensorDisplay = ({ reading }) => {
  return (
    <div className="sensor-display">
      <h3>Real-time Sensor Readings</h3>
      <div className="sensor-grid">
        <div className="sensor-card">
          <div className="sensor-icon">
            <Droplets size={32} />
          </div>
          <div className="sensor-label">pH Level</div>
          <div className="sensor-value">
            {reading ? reading.pH : '--'}
            <span className="sensor-unit"></span>
          </div>
        </div>
        
        <div className="sensor-card">
          <div className="sensor-icon">
            <Beaker size={32} />
          </div>
          <div className="sensor-label">TDS (ppm)</div>
          <div className="sensor-value">
            {reading ? reading.tds : '--'}
            <span className="sensor-unit">ppm</span>
          </div>
        </div>
        
        <div className="sensor-card">
          <div className="sensor-icon">
            <Thermometer size={32} />
          </div>
          <div className="sensor-label">Temperature</div>
          <div className="sensor-value">
            {reading ? reading.temperature : '--'}
            <span className="sensor-unit">°C</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SensorDisplay;