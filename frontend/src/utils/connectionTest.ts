// Connection test utility for debugging network issues

export interface ConnectionTestResult {
  success: boolean;
  error?: string;
  details: {
    internetConnection: boolean;
    apiReachable: boolean;
    backendHealth: boolean;
    responseTime?: number;
  };
}

export const testConnection = async (): Promise<ConnectionTestResult> => {
  const result: ConnectionTestResult = {
    success: false,
    details: {
      internetConnection: navigator.onLine,
      apiReachable: false,
      backendHealth: false
    }
  };

  try {
    // Test 1: Check if browser thinks we're online
    if (!navigator.onLine) {
      result.error = 'Browser reports no internet connection';
      return result;
    }

    // Test 2: Try to reach a reliable external service
    try {
      const startTime = Date.now();
      await fetch('https://httpbin.org/get', { 
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-cache'
      });
      result.details.internetConnection = true;
    } catch (error) {
      result.details.internetConnection = false;
      result.error = 'Cannot reach external services - check internet connection';
      return result;
    }

    // Test 3: Try to reach our API health endpoint
    try {
      const startTime = Date.now();
      const apiUrl = process.env.NODE_ENV === 'development' 
        ? '/api/health'  // Use proxy in development
        : `${process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api'}/health`;
        
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      
      const endTime = Date.now();
      result.details.responseTime = endTime - startTime;
      
      if (response.ok) {
        result.details.apiReachable = true;
        
        const data = await response.json();
        if (data.success) {
          result.details.backendHealth = true;
          result.success = true;
        } else {
          result.error = 'API responded but reported unhealthy status';
        }
      } else {
        result.error = `API returned status ${response.status}`;
      }
    } catch (error: any) {
      result.error = `Cannot reach SevaPath API: ${error.message}`;
    }

  } catch (error: any) {
    result.error = `Connection test failed: ${error.message}`;
  }

  return result;
};

export const getConnectionAdvice = (testResult: ConnectionTestResult): string[] => {
  const advice: string[] = [];

  if (!testResult.details.internetConnection) {
    advice.push('Check your WiFi or mobile data connection');
    advice.push('Try opening other websites to verify internet connectivity');
    advice.push('Restart your router or reconnect to WiFi');
  } else if (!testResult.details.apiReachable) {
    advice.push('SevaPath servers may be temporarily unavailable');
    advice.push('Check if you\'re behind a corporate firewall');
    advice.push('Try refreshing the page or clearing browser cache');
  } else if (!testResult.details.backendHealth) {
    advice.push('SevaPath backend service is experiencing issues');
    advice.push('Please try again in a few minutes');
    advice.push('Contact support if the problem persists');
  }

  if (testResult.details.responseTime && testResult.details.responseTime > 5000) {
    advice.push('Your connection appears to be slow - this may cause timeouts');
  }

  return advice;
};