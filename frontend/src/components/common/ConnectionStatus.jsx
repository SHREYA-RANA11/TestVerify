import React from 'react';
import { Wifi, WifiOff, Cpu } from 'lucide-react';

const ConnectionStatus = ({ isConnected, esp32Connected }) => {
  return (
    <div className="connection-status-bar">
      <div className="status-item">
        <div className={`status-light ${isConnected ? 'connected' : 'disconnected'}`} />
        <span>Server: </span>
        <span className={isConnected ? 'connected-text' : 'disconnected-text'}>
          {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>
      
      <div className="status-item">
        <Cpu size={16} className={esp32Connected ? 'esp32-on' : 'esp32-off'} />
        <span>ESP32: </span>
        <span className={esp32Connected ? 'connected-text' : 'disconnected-text'}>
          {esp32Connected ? 'Online' : 'Offline'}
        </span>
      </div>

      <div className="status-item">
        <span className="live-badge">
          <span className="pulse-dot"></span>
          LIVE
        </span>
      </div>
    </div>
  );
};

export default ConnectionStatus;