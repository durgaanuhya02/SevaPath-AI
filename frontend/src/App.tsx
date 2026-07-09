import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';

// Layout Components
import Layout from './components/Layout/Layout';
import LoadingSpinner from './components/UI/LoadingSpinner';

// Pages
import PortalSelectionPage from './pages/PortalSelectionPage';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import CitizenLoginPage from './pages/CitizenLoginPage';
import OfficerLoginPage from './pages/OfficerLoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import RegisterPage from './pages/RegisterPage';
import CitizenRegisterPage from './pages/CitizenRegisterPage';
import DashboardPage from './pages/DashboardPage';
import SubmitGrievancePage from './pages/SubmitGrievancePage';
import TrackGrievancePage from './pages/TrackGrievancePage';
import GrievanceDetailsPage from './pages/GrievanceDetailsPage';
import GrievanceListPage from './pages/GrievanceListPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import OfficerDashboardPage from './pages/OfficerDashboardPage';
import AnalyticsPage from './pages/AnalyticsPage';
import NotFoundPage from './pages/NotFoundPage';
import ConnectionTestPage from './pages/ConnectionTestPage';
import TestGrievanceForm from './pages/TestGrievanceForm';
import GovernmentSchemesPage from './pages/GovernmentSchemesPage';

// Styles
import './App.css';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

// Protected Route Component
const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  allowedRoles?: string[];
}> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Public Route Component (redirect if authenticated, except for login pages)
const PublicRoute: React.FC<{ 
  children: React.ReactNode;
  allowWhenLoggedIn?: boolean;
}> = ({ children, allowWhenLoggedIn = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (user && !allowWhenLoggedIn) {
    // Redirect based on user role
    const redirectPath = user.role === 'citizen' ? '/dashboard' : 
                        user.role === 'officer' ? '/officer-dashboard' : 
                        '/admin-dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading SevaPath..." />
      </div>
    );
  }

  return (
    <Layout>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PortalSelectionPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/about" element={<LandingPage />} />
        <Route path="/track" element={<TrackGrievancePage />} />
        <Route path="/government-schemes" element={<GovernmentSchemesPage />} />
        <Route path="/connection-test" element={<ConnectionTestPage />} />
        <Route path="/test-grievance" element={<TestGrievanceForm />} />
        
        {/* Auth Routes */}
        <Route 
          path="/login" 
          element={
            <PublicRoute allowWhenLoggedIn={true}>
              <LoginPage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/citizen-login" 
          element={
            <PublicRoute allowWhenLoggedIn={true}>
              <CitizenLoginPage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/officer-login" 
          element={
            <PublicRoute allowWhenLoggedIn={true}>
              <OfficerLoginPage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/admin-login" 
          element={
            <PublicRoute allowWhenLoggedIn={true}>
              <AdminLoginPage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/register" 
          element={
            <PublicRoute allowWhenLoggedIn={true}>
              <RegisterPage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/citizen-register" 
          element={
            <PublicRoute allowWhenLoggedIn={true}>
              <CitizenRegisterPage />
            </PublicRoute>
          } 
        />

        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/my-grievances" 
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <GrievanceListPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/grievances" 
          element={
            <ProtectedRoute>
              <GrievanceListPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/submit-grievance" 
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <SubmitGrievancePage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/grievance/:id" 
          element={
            <ProtectedRoute>
              <GrievanceDetailsPage />
            </ProtectedRoute>
          } 
        />

        {/* Admin Routes */}
        <Route 
          path="/admin-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          } 
        />

        {/* Officer Routes */}
        <Route 
          path="/officer-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['officer', 'admin']}>
              <OfficerDashboardPage />
            </ProtectedRoute>
          } 
        />

        {/* Analytics Routes */}
        <Route 
          path="/analytics" 
          element={
            <ProtectedRoute allowedRoles={['officer', 'admin']}>
              <AnalyticsPage />
            </ProtectedRoute>
          } 
        />

        {/* 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <AppContent />
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
};

export default App;