import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  ShieldCheckIcon,
  IdentificationIcon,
  EnvelopeIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowLeftIcon,
  BuildingOfficeIcon,
  KeyIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/UI/LoadingSpinner';

interface OfficerLoginForm {
  employeeId: string;
  email: string;
  password: string;
  department: string;
  state: string;
  mfaCode?: string;
}

const OfficerLoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [requiresMFA, setRequiresMFA] = useState(false);
  const [mfaSent, setMfaSent] = useState(false);

  const { login, loading, user, logout } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<OfficerLoginForm>();

  const departments = [
    { value: 'pwd', label: 'Public Works Department (PWD)' },
    { value: 'water', label: 'Water Supply & Sewerage Board' },
    { value: 'electricity', label: 'Electricity Board' },
    { value: 'municipal', label: 'Municipal Corporation' },
    { value: 'health', label: 'Health & Family Welfare' },
    { value: 'transport', label: 'Transport Department' },
    { value: 'revenue', label: 'Revenue Department' },
    { value: 'police', label: 'Police Department' },
    { value: 'education', label: 'Education Department' },
    { value: 'agriculture', label: 'Agriculture & Farmers Welfare' },
    { value: 'forest', label: 'Forest Department' },
    { value: 'labour', label: 'Labour & Employment' },
    { value: 'urban', label: 'Urban Development' },
    { value: 'rural', label: 'Rural Development & Panchayati Raj' },
    { value: 'social', label: 'Social Justice & Empowerment' },
    { value: 'women', label: 'Women & Child Development' },
    { value: 'food', label: 'Food & Civil Supplies' },
    { value: 'tourism', label: 'Tourism Department' },
    { value: 'environment', label: 'Environment & Climate Change' },
    { value: 'it', label: 'Information Technology' }
  ];

  const states = [
    { code: 'AN', name: 'Andaman and Nicobar Islands' },
    { code: 'AP', name: 'Andhra Pradesh' },
    { code: 'AR', name: 'Arunachal Pradesh' },
    { code: 'AS', name: 'Assam' },
    { code: 'BR', name: 'Bihar' },
    { code: 'CH', name: 'Chandigarh' },
    { code: 'CT', name: 'Chhattisgarh' },
    { code: 'DN', name: 'Dadra and Nagar Haveli' },
    { code: 'DD', name: 'Daman and Diu' },
    { code: 'DL', name: 'Delhi' },
    { code: 'GA', name: 'Goa' },
    { code: 'GJ', name: 'Gujarat' },
    { code: 'HR', name: 'Haryana' },
    { code: 'HP', name: 'Himachal Pradesh' },
    { code: 'JK', name: 'Jammu and Kashmir' },
    { code: 'JH', name: 'Jharkhand' },
    { code: 'KA', name: 'Karnataka' },
    { code: 'KL', name: 'Kerala' },
    { code: 'LD', name: 'Lakshadweep' },
    { code: 'MP', name: 'Madhya Pradesh' },
    { code: 'MH', name: 'Maharashtra' },
    { code: 'MN', name: 'Manipur' },
    { code: 'ML', name: 'Meghalaya' },
    { code: 'MZ', name: 'Mizoram' },
    { code: 'NL', name: 'Nagaland' },
    { code: 'OR', name: 'Odisha' },
    { code: 'PY', name: 'Puducherry' },
    { code: 'PB', name: 'Punjab' },
    { code: 'RJ', name: 'Rajasthan' },
    { code: 'SK', name: 'Sikkim' },
    { code: 'TN', name: 'Tamil Nadu' },
    { code: 'TG', name: 'Telangana' },
    { code: 'TR', name: 'Tripura' },
    { code: 'UP', name: 'Uttar Pradesh' },
    { code: 'UT', name: 'Uttarakhand' },
    { code: 'WB', name: 'West Bengal' }
  ];

  const onSubmit = async (data: OfficerLoginForm) => {
    try {
      // First validate government credentials
      if (!requiresMFA) {
        // Simulate government employee verification
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Mock validation - in real implementation, verify with government employee database
        if (!data.employeeId.match(/^[A-Z]{2}\d{6}$/)) {
          throw new Error('Invalid Employee ID format. Use format: XX123456 (State Code + 6 digits)');
        }

        if (!data.email.endsWith('.gov.in')) {
          throw new Error('Please use your official government email address (.gov.in)');
        }

        if (!data.state) {
          throw new Error('Please select your state/UT');
        }

        // Simulate MFA requirement for officers
        setRequiresMFA(true);
        setMfaSent(true);
        toast.success('Credentials verified. MFA code sent to your registered device.');
        return;
      }

      // Verify MFA and login
      if (!data.mfaCode || data.mfaCode.length !== 6) {
        throw new Error('Please enter a valid 6-digit MFA code');
      }

      // Mock MFA validation
      if (data.mfaCode !== '123456') {
        throw new Error('Invalid MFA code. Please try again.');
      }

      const user = await login(data.email, data.password);
      
      if (user.role !== 'officer' && user.role !== 'admin') {
        toast.error('Access denied. This portal is only for government officers.');
        return;
      }

      const targetDashboard = user.role === 'admin' ? '/admin-dashboard' : '/officer-dashboard';
      
      toast.success('Welcome to SevaPath Officer Portal!');
      
      // Add a small delay to ensure state is updated
      setTimeout(() => {
        navigate(targetDashboard);
        
        // Fallback to window.location if React Router fails
        setTimeout(() => {
          if (window.location.pathname !== targetDashboard) {
            window.location.href = targetDashboard;
          }
        }, 200);
      }, 100);
      
    } catch (error: any) {
      console.error('Officer login error:', error);
      toast.error(error.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-green-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className="flex items-center text-green-600 hover:text-green-800 transition-colors"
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
                <p className="text-xs text-gray-600">Officer Portal</p>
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

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className={`p-3 rounded-full ${!requiresMFA ? 'bg-green-100' : 'bg-blue-100'}`}>
                {!requiresMFA ? (
                  <ShieldCheckIcon className="h-8 w-8 text-green-600" />
                ) : (
                  <KeyIcon className="h-8 w-8 text-blue-600" />
                )}
              </div>
            </div>
            
            {/* Progress Indicator */}
            <div className="flex items-center justify-center mb-4 space-x-4">
              <div className={`flex items-center ${!requiresMFA ? 'text-green-600' : 'text-green-600'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  !requiresMFA ? 'bg-green-600 text-white' : 'bg-green-600 text-white'
                }`}>
                  {!requiresMFA ? '1' : '✓'}
                </div>
                <span className="ml-2 text-sm font-medium">Credentials</span>
              </div>
              
              <div className="w-8 h-0.5 bg-gray-300"></div>
              
              <div className={`flex items-center ${requiresMFA ? 'text-blue-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  requiresMFA ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  2
                </div>
                <span className="ml-2 text-sm font-medium">MFA</span>
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {!requiresMFA ? 'Officer Portal Login' : 'Multi-Factor Authentication'}
            </h2>
            <p className="text-gray-600">
              {!requiresMFA 
                ? 'Enter your government credentials to access the system'
                : 'Enter the MFA code sent to your registered device'
              }
            </p>
          </div>

          {/* Security Notice */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-red-800 mb-1">Authorized Access Only</h3>
                <p className="text-xs text-red-700">
                  This portal is restricted to authorized government officers only. 
                  All access attempts are logged and monitored for security purposes.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {!requiresMFA ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Government Employee ID *
                  </label>
                  <div className="relative">
                    <IdentificationIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      {...register('employeeId', {
                        required: 'Employee ID is required',
                        pattern: {
                          value: /^[A-Z]{2}\d{6}$/,
                          message: 'Employee ID format: XX123456 (State Code + 6 digits)'
                        }
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent uppercase"
                      placeholder="XX123456"
                      maxLength={8}
                    />
                  </div>
                  {errors.employeeId && (
                    <p className="mt-1 text-sm text-red-600">{errors.employeeId.message}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Enter your official government employee ID (State Code + 6 digits)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State/Union Territory *
                  </label>
                  <div className="relative">
                    <BuildingOfficeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <select
                      {...register('state', {
                        required: 'Please select your state/UT'
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="">Select your state/UT</option>
                      {states.map((state) => (
                        <option key={state.code} value={state.code}>
                          {state.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.state && (
                    <p className="mt-1 text-sm text-red-600">{errors.state.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department *
                  </label>
                  <div className="relative">
                    <BuildingOfficeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <select
                      {...register('department', {
                        required: 'Please select your department'
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="">Select your department</option>
                      {departments.map((dept) => (
                        <option key={dept.value} value={dept.value}>
                          {dept.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.department && (
                    <p className="mt-1 text-sm text-red-600">{errors.department.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Official Email Address *
                  </label>
                  <div className="relative">
                    <EnvelopeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      {...register('email', {
                        required: 'Official email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]*\.gov\.in$/i,
                          message: 'Please use your official .gov.in email address'
                        }
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="officer@state.gov.in"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Use your official government email ending with .gov.in
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      {...register('password', {
                        required: 'Password is required',
                        minLength: {
                          value: 8,
                          message: 'Password must be at least 8 characters'
                        }
                      })}
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Enter your password"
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
            ) : (
              <>
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <KeyIcon className="h-8 w-8 text-blue-600" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    Multi-Factor Authentication code sent to your registered device
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter 6-digit MFA Code *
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-center text-2xl tracking-widest"
                    placeholder="000000"
                    maxLength={6}
                  />
                  {errors.mfaCode && (
                    <p className="mt-1 text-sm text-red-600">{errors.mfaCode.message}</p>
                  )}
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    className="text-sm text-green-600 hover:text-green-800"
                    onClick={() => {
                      toast.success('MFA code resent successfully!');
                    }}
                  >
                    Didn't receive code? Resend
                  </button>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span className="ml-2">
                    {!requiresMFA ? 'Verifying Credentials...' : 'Authenticating...'}
                  </span>
                </>
              ) : (
                <>
                  {!requiresMFA ? 'Verify & Continue' : 'Login to Portal'}
                </>
              )}
            </button>
          </form>

          {requiresMFA && (
            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setRequiresMFA(false);
                  setMfaSent(false);
                }}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                ← Back to credentials
              </button>
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-8 text-center">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Officer Support</h3>
            <p className="text-xs text-gray-600 mb-2">
              For account issues, contact your department IT administrator
            </p>
            <p className="text-xs text-gray-500">
              Technical Support: 1800-XXX-XXXX | Email: officer-support@sevapath.gov.in
            </p>
          </div>
        </div>

        {/* Demo Credentials */}
        <div className="mt-6 bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-3">🇮🇳 Pan-India Demo Credentials</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-white rounded p-3 border border-blue-100">
              <h4 className="font-semibold text-blue-800 mb-2">Karnataka Officer</h4>
              <div className="text-blue-700 space-y-1">
                <p><strong>Employee ID:</strong> KA123456</p>
                <p><strong>State:</strong> Karnataka</p>
                <p><strong>Email:</strong> officer@karnataka.gov.in</p>
              </div>
            </div>
            <div className="bg-white rounded p-3 border border-green-100">
              <h4 className="font-semibold text-green-800 mb-2">Maharashtra Officer</h4>
              <div className="text-green-700 space-y-1">
                <p><strong>Employee ID:</strong> MH789012</p>
                <p><strong>State:</strong> Maharashtra</p>
                <p><strong>Email:</strong> officer@maharashtra.gov.in</p>
              </div>
            </div>
            <div className="bg-white rounded p-3 border border-purple-100">
              <h4 className="font-semibold text-purple-800 mb-2">Delhi Officer</h4>
              <div className="text-purple-700 space-y-1">
                <p><strong>Employee ID:</strong> DL345678</p>
                <p><strong>State:</strong> Delhi</p>
                <p><strong>Email:</strong> officer@delhi.gov.in</p>
              </div>
            </div>
            <div className="bg-white rounded p-3 border border-orange-100">
              <h4 className="font-semibold text-orange-800 mb-2">Tamil Nadu Officer</h4>
              <div className="text-orange-700 space-y-1">
                <p><strong>Employee ID:</strong> TN901234</p>
                <p><strong>State:</strong> Tamil Nadu</p>
                <p><strong>Email:</strong> officer@tamilnadu.gov.in</p>
              </div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-blue-200">
            <p className="text-xs text-blue-800">
              <strong>Common for all:</strong> Password: <code className="bg-blue-100 px-1 rounded">password123</code> | 
              MFA Code: <code className="bg-blue-100 px-1 rounded">123456</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfficerLoginPage;