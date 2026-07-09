import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface UseWebSocketReturn {
  socket: Socket | null;
  connected: boolean;
  subscribeToGrievance: (grievanceId: string) => void;
  unsubscribeFromGrievance: (grievanceId: string) => void;
  subscribeToDepartment: (departmentId: string) => void;
}

export const useWebSocket = (): UseWebSocketReturn => {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      // Disconnect if user is not authenticated
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setConnected(false);
      }
      return;
    }

    // Connect to WebSocket server
    const token = localStorage.getItem('sevapath_token');
    if (!token) return;

    const socket = io(process.env.REACT_APP_WS_URL || 'http://localhost:3001', {
      auth: {
        token,
      },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    // Connection event handlers
    socket.on('connect', () => {
      console.log('Connected to WebSocket server');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
      setConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      setConnected(false);
    });

    // Grievance update handler
    socket.on('grievance:updated', (data) => {
      console.log('Grievance updated:', data);
      toast.success(`Grievance ${data.grievanceId} has been updated`);
      
      // Trigger a refetch of grievance data
      window.dispatchEvent(new CustomEvent('grievance:updated', { 
        detail: data 
      }));
    });

    // New grievance handler (for officers/admins)
    socket.on('grievance:new', (data) => {
      console.log('New grievance:', data);
      if (user.role === 'officer' || user.role === 'admin') {
        toast(`New grievance assigned: ${data.grievance.complaint_number}`);
        
        // Trigger a refetch of grievances list
        window.dispatchEvent(new CustomEvent('grievance:new', { 
          detail: data 
        }));
      }
    });

    // Notification handler
    socket.on('notification:new', (data) => {
      console.log('New notification:', data);
      toast(data.notification.title);
      
      // Trigger notification update
      window.dispatchEvent(new CustomEvent('notification:new', { 
        detail: data 
      }));
    });

    // System alert handler
    socket.on('system:alert', (data) => {
      console.log('System alert:', data);
      
      switch (data.type) {
        case 'error':
          toast.error(data.message);
          break;
        case 'warning':
          toast.error(data.message, { duration: 6000 });
          break;
        case 'info':
        default:
          toast(data.message);
          break;
      }
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [user]);

  const subscribeToGrievance = (grievanceId: string) => {
    if (socketRef.current && connected) {
      socketRef.current.emit('subscribe:grievance', grievanceId);
    }
  };

  const unsubscribeFromGrievance = (grievanceId: string) => {
    if (socketRef.current && connected) {
      socketRef.current.emit('unsubscribe:grievance', grievanceId);
    }
  };

  const subscribeToDepartment = (departmentId: string) => {
    if (socketRef.current && connected && (user?.role === 'officer' || user?.role === 'admin')) {
      socketRef.current.emit('subscribe:department', departmentId);
    }
  };

  return {
    socket: socketRef.current,
    connected,
    subscribeToGrievance,
    unsubscribeFromGrievance,
    subscribeToDepartment,
  };
};