import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  CogIcon,
  ShieldCheckIcon,
  EnvelopeIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowLeftIcon,
  KeyIcon,
  FingerPrintIcon,
  ExclamationTriangleIcon,
  LockClosedIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/UI/LoadingSpinner';

interface AdminLoginForm {
  email: string;
  password: string;
  mfaCode?: string;
  biometricCode?: string;
}

const AdminLoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<'credentials' | 'mfa' | 'biometric'>('credentials');
  const [authSteps, setAuthSteps] = useState({
    credentials: false,
    mfa: false,
    biometric: false
  });

  const { login, loading, user, logout } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<AdminLoginForm>();

  const onSubmit = async (data: AdminLoginForm) => {
    try {
      if (step === 'credentials') {
        // Validate admin credentials
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        if (!data.email.includes('admin') || !data.email.endsWith('.gov.in')) {
          throw new Error('Invalid admin credentials. Please use your administrative email.');
        }

        setAuthSteps(prev => ({ ...prev, credentials: true }));
        setStep('mfa');
        toast.success('Credentials verified. MFA authentication required.');
        return;
      }

      if (step === 'mfa') {
        // Validate MFA
        if (!data.mfaCode || data.mfaCode.length !== 6) {
          throw new Error('Please enter a valid 6-digit MFA code');
        }

        if (data.mfaCode !== '123456') {
          throw new Error('Invalid MFA code. Please try again.');
        }

        setAuthSteps(prev => ({ ...prev, mfa: true }));
        setStep('biometric');
        toast.success('MFA verified. Biometric authentication required.');
        return;
      }

      if (step === 'biometric') {
        // Validate biometric/security code
        if (!data.biometricCode || data.biometricCode.length !== 8) {
          throw new Error('Please enter a valid 8-digit security code');
        }

        if (data.biometricCode !== '12345678') {
          throw new Error('Invalid security code. Access denied.');
        }

        setAuthSteps(prev => ({ ...prev, biometric: true }));
        
        // Final login
        const user = await login(data.email, data.password);
        
        if (user.role !== 'admin') {
          toast.error('Access denied. Administrative privileges required.');
          return;
        }

        toast.success('Welcome to SevaPath Admin Portal!');
        
        // Add a small delay to ensure state is updated
        setTimeout(() => {
          navigate('/admin-dashboard');
          
          // Fallback to window.location if React Router fails
          setTimeout(() => {
            if (window.location.pathname !== '/admin-dashboard') {
              window.location.href = '/admin-dashboard';
            }
          }, 200);
        }, 100);
      }
      
    } catch (error: any) {
      console.error('Admin login error:', error);
      toast.error(error.message || 'Authentication failed. Please try again.');
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 'credentials': return 'Administrator Login';
      case 'mfa': return 'Multi-Factor Authentication';
      case 'biometric': return 'Biometric Verification';
      default: return 'Administrator Login';
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 'credentials': return 'Enter your administrative credentials to begin secure authentication';
      case 'mfa': return 'Enter the 6-digit code from your authenticator app or SMS';
      case 'biometric': return 'Complete final security verification to access admin dashboard';
      default: return 'Enter your administrative credentials to begin secure authentication';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-purple-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className="flex items-center text-purple-600 hover:text-purple-800 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Back to Portal Selection
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <img 
                src="/emblem-india.svg" 
                alt="Government of India" 
                className="h-10 w-10"
              />
              <div className="text-right">
                <h1 className="text-lg font-bold text-gray-900">SevaPath</h1>
                <p className="text-xs text-gray-600">Admin Portal</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-12">
        {/* Logout Notice for Already Logged In Users */}
        {user && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mr-2" />
              <div>
                <p className="text-sm text-yellow-800">
                  You are currently logged in as <strong>{user.fullName}</strong> ({user.role}).
                </p>
                <button
                  onClick={logout}
                  className="text-sm text-yellow-700 underline hover:text-yellow-900 mt-1"
                >
                  Click here to logout and switch accounts
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className={`flex items-center ${step === 'credentials' ? 'text-purple-600' : authSteps.credentials ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === 'credentials' ? 'bg-purple-600 text-white' : authSteps.credentials ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                1
              </div>
              <span className="ml-2 text-sm font-medium">Credentials</span>
            </div>
            
            <div className={`flex items-center ${step === 'mfa' ? 'text-purple-600' : authSteps.mfa ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === 'mfa' ? 'bg-purple-600 text-white' : authSteps.mfa ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                2
              </div>
              <span className="ml-2 text-sm font-medium">MFA</span>
            </div>
            
            <div className={`flex items-center ${step === 'biometric' ? 'text-purple-600' : authSteps.biometric ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === 'biometric' ? 'bg-purple-600 text-white' : authSteps.biometric ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                3
              </div>
              <span className="ml-2 text-sm font-medium">Biometric</span>
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ 
                width: step === 'credentials' ? '33%' : step === 'mfa' ? '66%' : '100%' 
              }}
            ></div>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <div className="text-center mb-8">
            {/* Progress Indicator */}
            <div className="flex items-center justify-center mb-6 space-x-4">
              <div className={`flex items-center ${authSteps.credentials ? 'text-green-600' : step === 'credentials' ? 'text-purple-600' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                  authSteps.credentials ? 'bg-green-600 text-white' : 
                  step === 'credentials' ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {authSteps.credentials ? '✓' : '1'}
                </div>
                <span className="ml-2 text-sm font-medium hidden sm:block">Credentials</span>
              </div>
              
              <div className="w-8 h-0.5 bg-gray-300"></div>
              
              <div className={`flex items-center ${authSteps.mfa ? 'text-green-600' : step === 'mfa' ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                  authSteps.mfa ? 'bg-green-600 text-white' : 
                  step === 'mfa' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {authSteps.mfa ? '✓' : '2'}
                </div>
                <span className="ml-2 text-sm font-medium hidden sm:block">MFA</span>
              </div>
              
              <div className="w-8 h-0.5 bg-gray-300"></div>
              
              <div className={`flex items-center ${step === 'biometric' ? 'text-indigo-600' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step === 'biometric' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  3
                </div>
                <span className="ml-2 text-sm font-medium hidden sm:block">Biometric</span>
              </div>
            </div>
            
            <div className="flex justify-center mb-4">
              <div className={`p-3 rounded-full ${
                step === 'credentials' ? 'bg-purple-100' : 
                step === 'mfa' ? 'bg-blue-100' : 'bg-indigo-100'
              }`}>
                {step === 'credentials' && <CogIcon className="h-8 w-8 text-purple-600" />}
                {step === 'mfa' && <KeyIcon className="h-8 w-8 text-blue-600" />}
                {step === 'biometric' && <FingerPrintIcon className="h-8 w-8 text-indigo-600" />}
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {getStepTitle()}
            </h2>
            <p className="text-gray-600">
              {getStepDescription()}
            </p>
          </div>

          {/* Security Notice */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-red-800 mb-1">Maximum Security Zone</h3>
                <p className="text-xs text-red-700">
                  This is a high-security administrative portal. All access attempts are logged, 
                  monitored, and require multi-level authentication. Unauthorized access is strictly prohibited.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {step === 'credentials' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Administrative Email *
                  </label>
                  <div className="relative">
                    <EnvelopeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      {...register('email', {
                        required: 'Administrative email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.gov\.in$/i,
                          message: 'Please use your official administrative email (.gov.in)'
                        }
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="admin@sevapath.gov.in"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Must be your official administrative email with .gov.in domain
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Administrative Password *
                  </label>
                  <div className="relative">
                    <LockClosedIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      {...register('password', {
                        required: 'Password is required',
                        minLength: {
                          value: 12,
                          message: 'Administrative password must be at least 12 characters'
                        }
                      })}
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter your administrative password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="h-5 w-5" />
                      ) : (
                        <EyeIcon className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                  )}
                </div>
              </>
            )}

            {step === 'mfa' && (
              <>
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <ShieldCheckIcon className="h-8 w-8 text-blue-600" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    Enter the 6-digit code from your authenticator app
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    MFA Authentication Code *
                  </label>
                  <input
                    type="text"
                    {...register('mfaCode', {
                      required: 'MFA code is required',
                      pattern: {
                        value: /^\d{6}$/,
                        message: 'Please enter a valid 6-digit MFA code'
                      }
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-center text-2xl tracking-widest"
                    placeholder="000000"
                    maxLength={6}
                  />
                  {errors.mfaCode && (
                    <p className="mt-1 text-sm text-red-600">{errors.mfaCode.message}</p>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-xs text-blue-700">
                    <strong>Security Tip:</strong> Use Google Authenticator, Authy, or similar 
                    TOTP app for generating time-based codes.
                  </p>
                </div>
              </>
            )}

            {step === 'biometric' && (
              <>
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-green-100 rounded-full">
                      <FingerPrintIcon className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    Final security verification required
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Biometric Security Code *
                  </label>
                  <input
                    type="password"
                    {...register('biometricCode', {
                      required: 'Security code is required',
                      pattern: {
                        value: /^\d{8}$/,
                        message: 'Please enter a valid 8-digit security code'
                      }
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-center text-xl tracking-widest"
                    placeholder="••••••••"
                    maxLength={8}
                  />
                  {errors.biometricCode && (
                    <p className="mt-1 text-sm text-red-600">{errors.biometricCode.message}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Enter your 8-digit biometric security code
                  </p>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-xs text-green-700">
                    <strong>Final Step:</strong> This completes the multi-level authentication 
                    process for administrative access.
                  </p>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span className="ml-2">Authenticating...</span>
                </>
              ) : (
                <>
                  {step === 'credentials' && 'Verify Credentials'}
                  {step === 'mfa' && 'Verify MFA Code'}
                  {step === 'biometric' && 'Complete Authentication'}
                </>
              )}
            </button>
          </form>

          {step !== 'credentials' && (
            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  if (step === 'mfa') {
                    setStep('credentials');
                    setAuthSteps(prev => ({ ...prev, credentials: false }));
                  } else if (step === 'biometric') {
                    setStep('mfa');
                    setAuthSteps(prev => ({ ...prev, mfa: false }));
                  }
                }}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                ← Back to previous step
              </button>
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-8 text-center">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Administrator Support</h3>
            <p className="text-xs text-gray-600 mb-2">
              For security issues or account lockouts, contact the system security team
            </p>
            <p className="text-xs text-gray-500">
              Emergency Contact: 1800-XXX-XXXX | Email: security@sevapath.gov.in
            </p>
          </div>
        </div>

        {/* Demo Credentials */}
        <div className="mt-6 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-purple-900 mb-3">🔐 Administrator Demo Credentials</h3>
          <div className="bg-white rounded p-3 border border-purple-100">
            <div className="text-xs text-purple-800 space-y-2">
              <div className="flex items-center justify-between">
                <span><strong>Email:</strong></span>
                <code className="bg-purple-100 px-2 py-1 rounded">admin@sevapath.gov.in</code>
              </div>
              <div className="flex items-center justify-between">
                <span><strong>Password:</strong></span>
                <code className="bg-purple-100 px-2 py-1 rounded">password123</code>
              </div>
              <div className="flex items-center justify-between">
                <span><strong>MFA Code:</strong></span>
                <code className="bg-blue-100 px-2 py-1 rounded">123456</code>
              </div>
              <div className="flex items-center justify-between">
                <span><strong>Security Code:</strong></span>
                <code className="bg-indigo-100 px-2 py-1 rounded">12345678</code>
              </div>
            </div>
          </div>
          <div className="mt-2 text-xs text-purple-700 text-center">
            <span className="inline-flex items-center">
              <LockClosedIcon className="h-3 w-3 mr-1" />
              Maximum security authentication required
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;