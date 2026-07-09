import { useState, useEffect } from 'react';

interface NetworkStatus {
  isOnline: boolean;
  isApiReachable: boolean;
  connectionType: string;
  effectiveType: string;
}

export const useNetworkStatus = () => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    isApiReachable: false,
    connectionType: 'unknown',
    effectiveType: 'unknown'
  });

  const checkApiConnection = async (): Promise<boolean> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      const response = await fetch('/api/health', {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Cache-Control': 'no-cache'
        }
      });

      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      console.log('API connection check failed:', error);
      return false;
    }
  };

  const updateNetworkStatus = async () => {
    const isOnline = navigator.onLine;
    const isApiReachable = isOnline ? await checkApiConnection() : false;
    
    // Get connection info if available
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    
    setNetworkStatus({
      isOnline,
      isApiReachable,
      connectionType: connection?.type || 'unknown',
      effectiveType: connection?.effectiveType || 'unknown'
    });
  };

  useEffect(() => {
    // Initial check
    updateNetworkStatus();

    // Listen for online/offline events
    const handleOnline = () => {
      console.log('Network: Online event detected');
      updateNetworkStatus();
    };

    const handleOffline = () => {
      console.log('Network: Offline event detected');
      setNetworkStatus(prev => ({
        ...prev,
        isOnline: false,
        isApiReachable: false
      }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Periodic API health check
    const intervalId = setInterval(updateNetworkStatus, 30000); // Check every 30 seconds

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(intervalId);
    };
  }, []);

  return {
    ...networkStatus,
    refresh: updateNetworkStatus
  };
};