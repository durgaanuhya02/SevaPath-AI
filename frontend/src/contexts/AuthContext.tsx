import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import toast from 'react-hot-toast';
import { apiClient } from '../hooks/useApi';

// Types
interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'citizen' | 'officer' | 'admin';
  phone?: string;
  isVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role?: 'citizen';
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth Provider Component
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
          const userData = JSON.parse(savedUser);
          
          // Verify token with backend before auto-login
          try {
            const response = await apiClient.get('/auth/verify');
            
            if (response.data.success) {
              setUser(userData);
            } else {
              // Token invalid, clear storage
              localStorage.removeItem('authToken');
              localStorage.removeItem('user');
            }
          } catch (error) {
            // Token verification failed, clear storage
            console.log('Token verification failed, clearing storage');
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    try {
      setLoading(true);
      
      const response = await apiClient.post('/auth/login', {
        email,
        password,
      });

      if (response.data.success) {
        const { token, user: userData } = response.data.data;
        
        // Store token and user data
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        setUser(userData);
        toast.success(`Welcome ${userData.fullName}!`);
        
        return userData;
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error: any) {
      console.error('Login error details:', {
        error,
        message: error.message,
        response: error.response,
        code: error.code,
        config: error.config
      });
      
      let message = 'Login failed';
      
      // Better network error detection
      if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
        message = 'Network connection failed. Please check your internet connection and try again.';
      } else if (error.code === 'ECONNREFUSED' || error.message?.includes('ECONNREFUSED')) {
        message = 'Unable to connect to SevaPath servers. Please try again later.';
      } else if (error.response?.status === 0 || !error.response) {
        message = 'Server connection failed. Please check if the backend service is running.';
      } else if (error.response?.status >= 500) {
        message = 'Server error occurred. Please try again later.';
      } else if (error.response?.status === 401) {
        message = 'Invalid email or password. Please check your credentials.';
      } else if (error.response?.status === 403) {
        message = 'Access denied. Please check your permissions.';
      } else {
        message = error.response?.data?.error || error.message || 'Login failed';
      }
      
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: RegisterData): Promise<void> => {
    try {
      setLoading(true);
      
      const response = await apiClient.post('/auth/register', {
        ...userData,
        role: 'citizen', // Default role for registration
      });

      if (response.data.success) {
        toast.success('Registration successful! Please login to continue.');
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || 'Registration failed';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = (): void => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setUser(null);
    toast.success('Logged out successfully');
    
    // Add logout function to window for debugging
    if (typeof window !== 'undefined') {
      (window as any).clearSevaPathAuth = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.reload();
      };
    }
  };

  const updateUser = (userData: Partial<User>): void => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};