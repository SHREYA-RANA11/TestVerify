import React, { createContext, useState, useContext, useEffect } from 'react';
import { getSocket, onSensorData, onESP32Status } from '../services/socket';
import { getDashboardStats, getLatestReading } from '../services/api';
import toast from 'react-hot-toast';

const SensorContext = createContext();

export const useSensorData = () => {
  const context = useContext(SensorContext);
  if (!context) {
    throw new Error('useSensorData must be used within a SensorProvider');
  }
  return context;
};

export const SensorProvider = ({ children }) => {
  const [latestReadings, setLatestReadings] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState('ESP32_001');
  const [historicalData, setHistoricalData] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [esp32Devices, setEsp32Devices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load dashboard stats on mount
  useEffect(() => {
    loadDashboardStats();
  }, []);

  // Setup WebSocket listeners
  useEffect(() => {
    const socket = getSocket();

    // Listen for new sensor data
    const unsubscribeSensor = onSensorData((data) => {
      console.log('📊 New sensor data via WebSocket:', data);
      
      // Update latest readings
      setLatestReadings(prev => {
        const newReadings = [data, ...prev].slice(0, 100);
        return newReadings;
      });

      // Show toast notification
      toast.custom((t) => (
        <div className={`toast-data ${data.qualityGrade?.toLowerCase() || 'info'}`}>
          <strong>{data.matchedProduct || 'New Reading'}</strong>
          <br />
          <small>pH: {data.pH?.toFixed(2)} | TDS: {data.tds}ppm</small>
          {data.qualityGrade && (
            <div className="toast-grade">{data.qualityGrade}</div>
          )}
        </div>
      ));

      // Update historical data if it's for selected device
      if (data.deviceId === selectedDevice) {
        setHistoricalData(prev => {
          const newData = [...prev, {
            timestamp: new Date(data.timestamp),
            pH: data.pH,
            tds: data.tds,
            temperature: data.temperature
          }].slice(-50); // Keep last 50 points
          return newData;
        });
      }
    });

    // Listen for ESP32 status changes
    const unsubscribeStatus = onESP32Status((data) => {
      console.log('ESP32 status:', data);
      
      setEsp32Devices(prev => {
        if (data.connected) {
          // Add or update device
          const exists = prev.some(d => d.deviceId === data.deviceId);
          if (exists) {
            return prev.map(d => 
              d.deviceId === data.deviceId 
                ? { ...d, lastSeen: new Date(), ...data }
                : d
            );
          } else {
            return [...prev, { 
              deviceId: data.deviceId, 
              lastSeen: new Date(),
              ...data 
            }];
          }
        } else {
          // Remove device
          return prev.filter(d => d.deviceId !== data.deviceId);
        }
      });
    });

    return () => {
      unsubscribeSensor();
      unsubscribeStatus();
    };
  }, [selectedDevice]);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await getDashboardStats('24h');
      setDashboardStats(response.data);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadDeviceHistory = async (deviceId, days = 7) => {
    try {
      setLoading(true);
      const response = await getHistoricalData(deviceId, days);
      setHistoricalData(response.data);
      setSelectedDevice(deviceId);
    } catch (error) {
      console.error('Failed to load device history:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    latestReadings,
    historicalData,
    dashboardStats,
    esp32Devices,
    selectedDevice,
    loading,
    error,
    setSelectedDevice,
    loadDashboardStats,
    loadDeviceHistory
  };

  return (
    <SensorContext.Provider value={value}>
      {children}
    </SensorContext.Provider>
  );
};