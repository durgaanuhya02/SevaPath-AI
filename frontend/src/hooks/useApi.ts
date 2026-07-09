import { useState, useEffect } from 'react';
import axios from 'axios';

// Configure axios defaults
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors
    if (!error.response) {
      if (error.code === 'ECONNREFUSED') {
        error.message = 'Unable to connect to SevaPath servers. Please check if the backend service is running.';
      } else if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
        error.message = 'Network connection failed. Please check your internet connection.';
      } else if (error.code === 'ECONNABORTED') {
        error.message = 'Request timeout. Please check your connection and try again.';
      }
    } else if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(url: string | null, options?: any): ApiState<T> & { refetch: () => void } {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: url ? true : false,
    error: null,
  });

  const fetchData = async () => {
    if (!url) {
      setState({
        data: null,
        loading: false,
        error: null,
      });
      return;
    }

    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      // Remove /api prefix if it exists since we're using baseURL
      const cleanUrl = url.startsWith('/api') ? url.substring(4) : url;
      
      const response = await apiClient.get(cleanUrl, options);
      setState({
        data: response.data.data || response.data,
        loading: false,
        error: null,
      });
    } catch (error: any) {
      setState({
        data: null,
        loading: false,
        error: error.response?.data?.error || error.message || 'An error occurred',
      });
    }
  };

  useEffect(() => {
    fetchData();
  }, [url]);

  return {
    ...state,
    refetch: fetchData,
  };
}

export function useApiMutation<T>() {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const mutate = async (url: string, data?: any, method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'GET' = 'POST') => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      // Remove /api prefix if it exists since we're using baseURL
      const cleanUrl = url.startsWith('/api') ? url.substring(4) : url;
      
      const response = await apiClient({
        method,
        url: cleanUrl,
        data,
      });
      
      setState({
        data: response.data.data || response.data,
        loading: false,
        error: null,
      });
      
      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'An error occurred';
      setState({
        data: null,
        loading: false,
        error: errorMessage,
      });
      throw error;
    }
  };

  return {
    ...state,
    mutate,
  };
}

// Export the configured axios instance for direct use
export { apiClient };