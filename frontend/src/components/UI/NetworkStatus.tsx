import React from 'react';
import { 
  WifiIcon, 
  ExclamationTriangleIcon,
  ArrowPathIcon 
} from '@heroicons/react/24/outline';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';

interface NetworkStatusProps {
  showWhenOnline?: boolean;
}

const NetworkStatus: React.FC<NetworkStatusProps> = ({ showWhenOnline = false }) => {
  const { isOnline, isApiReachable, refresh } = useNetworkStatus();

  // Don't show anything if everything is working and showWhenOnline is false
  if (isOnline && isApiReachable && !showWhenOnline) {
    return null;
  }

  // Show different messages based on the issue
  const getStatusMessage = () => {
    if (!isOnline) {
      return {
        type: 'offline',
        title: 'No Internet Connection',
        message: 'Please check your WiFi or mobile data connection.',
        color: 'bg-red-500'
      };
    }
    
    if (!isApiReachable) {
      return {
        type: 'api-error',
        title: 'Server Connection Issue',
        message: 'Unable to connect to SevaPath servers. Please try again.',
        color: 'bg-yellow-500'
      };
    }

    return {
      type: 'online',
      title: 'Connected',
      message: 'All systems operational.',
      color: 'bg-green-500'
    };
  };

  const status = getStatusMessage();

  return (
    <div className={`${status.color} text-white px-4 py-2 text-sm flex items-center justify-between`}>
      <div className="flex items-center">
        {status.type === 'offline' && <WifiIcon className="h-4 w-4 mr-2" />}
        {status.type === 'api-error' && <ExclamationTriangleIcon className="h-4 w-4 mr-2" />}
        {status.type === 'online' && <WifiIcon className="h-4 w-4 mr-2" />}
        
        <div>
          <span className="font-medium">{status.title}</span>
          <span className="ml-2 opacity-90">{status.message}</span>
        </div>
      </div>

      {(status.type === 'offline' || status.type === 'api-error') && (
        <button
          onClick={refresh}
          className="ml-4 p-1 hover:bg-white hover:bg-opacity-20 rounded"
          title="Retry connection"
        >
          <ArrowPathIcon className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default NetworkStatus;