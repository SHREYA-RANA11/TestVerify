import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Home, Activity, History, QrCode, Wifi, WifiOff } from 'lucide-react';

const Navbar = ({ isConnected, esp32Connected }) => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Shield className="brand-icon" size={24} />
        <span>Organic Authenticity Tester</span>
      </div>
      
      <div className="nav-links">
        <Link to="/" className={isActive('/') ? 'active' : ''}>
          <Home size={18} />
          Dashboard
        </Link>
        <Link to="/live" className={isActive('/live') ? 'active' : ''}>
          <Activity size={18} />
          Live Test
        </Link>
        <Link to="/history" className={isActive('/history') ? 'active' : ''}>
          <History size={18} />
          History
        </Link>
        <Link to="/verify" className={isActive('/verify') ? 'active' : ''}>
          <Shield size={18} />
          Blockchain
        </Link>
        <Link to="/qr" className={isActive('/qr') ? 'active' : ''}>
          <QrCode size={18} />
          QR Code
        </Link>
      </div>
      
      <div className="status-indicator">
        <div className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`} />
        <span>{isConnected ? 'Server Connected' : 'Disconnected'}</span>
        
        {esp32Connected ? (
          <Wifi className="esp32-icon connected" size={18} />
        ) : (
          <WifiOff className="esp32-icon disconnected" size={18} />
        )}
      </div>
    </nav>
  );
};

export default Navbar;