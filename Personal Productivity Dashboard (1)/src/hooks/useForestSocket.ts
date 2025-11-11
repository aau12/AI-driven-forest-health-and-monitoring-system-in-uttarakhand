/**
 * Real-time Forest Health WebSocket Hook
 * Connects to backend and receives live ML predictions
 */
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface ForestData {
  density: number;
  density_percent: number;
  status: string;
  area: number;
  degraded: number;
  timestamp: number;
  ndvi: number;
}

export function useForestSocket() {
  const [forestData, setForestData] = useState<ForestData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Connect to backend WebSocket
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('✓ Connected to Forest Monitoring System');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('✗ Disconnected from server');
      setIsConnected(false);
    });

    newSocket.on('forest_update', (data: ForestData) => {
      console.log('📡 Received update:', data);
      setForestData(data);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const requestUpdate = () => {
    if (socket) {
      socket.emit('request_update');
    }
  };

  return { forestData, isConnected, requestUpdate };
}
