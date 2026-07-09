import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Footer from './Footer';
import ErrorBoundary from '../ErrorBoundary/ErrorBoundary';
import NetworkStatus from '../UI/NetworkStatus';
import NotificationBanner from '../Government/NotificationBanner';

interface LayoutProps {
  children?: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  
  // Show notification banner on main pages
  const showNotificationBanner = ['/', '/about', '/home'].includes(location.pathname) || 
                                location.pathname.includes('dashboard');

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-gray-50">
        {/* Network Status Bar */}
        <NetworkStatus />
        
        {/* Government Notification Banner */}
        {showNotificationBanner && <NotificationBanner />}
        
        {/* Main Content */}
        <main className="flex-1">
          {children || <Outlet />}
        </main>
        
        {/* Footer */}
        <Footer />
        
        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </ErrorBoundary>
  );
};

export default Layout;