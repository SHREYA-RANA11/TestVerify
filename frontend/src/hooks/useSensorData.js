// hooks/useSensorData.js
import { useState, useEffect, useCallback } from 'react';
import { getSocket } from '../services/socket';
import api from '../services/api';

export const useSensorData = (deviceId, options = {}) => {
  const { autoRefresh = true, refreshInterval = 5000 } = options;
  
  const [data, setData] = useState([]);
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = getSocket();

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    const handleSensorData = (newData) => {
      if (newData.deviceId === deviceId) {
        setLatest(newData);
        setData(prev => [...prev, {
          ...newData,
          timestamp: new Date(newData.timestamp)
        }].slice(-50));
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('sensor-data', handleSensorData);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('sensor-data', handleSensorData);
    };
  }, [deviceId]);

  const loadHistory = useCallback(async (days = 7) => {
    if (!deviceId) return;
    
    try {
      setLoading(true);
      const response = await api.get(`/sensors/history/${deviceId}?days=${days}`);
      setData(response.data.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [deviceId]);

  const loadLatest = useCallback(async () => {
    if (!deviceId) return;
    
    try {
      const response = await api.get(`/sensors/latest/${deviceId}`);
      setLatest(response.data.data);
    } catch (err) {
      console.error('Failed to load latest reading:', err);
    }
  }, [deviceId]);

  useEffect(() => {
    if (!autoRefresh || !deviceId) return;

    loadLatest();

    const interval = setInterval(() => {
      if (!isConnected) {
        loadLatest();
      }
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [deviceId, autoRefresh, refreshInterval, isConnected, loadLatest]);

  return {
    data,
    latest,
    loading,
    error,
    isConnected,
    loadHistory,
    loadLatest
  };
};