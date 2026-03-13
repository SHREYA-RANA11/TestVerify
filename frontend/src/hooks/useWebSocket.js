// hooks/useWebSocket.js
import { useEffect, useState, useCallback } from 'react';
import { getSocket } from '../services/socket';

export const useWebSocket = (eventName, callback) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);

  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);
    const onMessage = (data) => {
      setLastMessage(data);
      if (callback) callback(data);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    
    if (eventName) {
      socket.on(eventName, onMessage);
    }

    setIsConnected(socket.connected);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      if (eventName) {
        socket.off(eventName, onMessage);
      }
    };
  }, [eventName, callback]);

  const emit = useCallback((event, data) => {
    const socket = getSocket();
    if (socket.connected) {
      socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit event:', event);
    }
  }, []);

  return { 
    isConnected, 
    lastMessage, 
    emit,
    socket: getSocket()
  };
};