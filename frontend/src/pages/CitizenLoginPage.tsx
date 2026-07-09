import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  IdentificationIcon,
  ShieldCheckIcon,
  PhoneIcon,
  EnvelopeIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowLeftIcon,
  DocumentCheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/UI/LoadingSpinner';

interface CitizenLoginForm {
  aadhaarNumber: string;
  email: string;
  password: string;
  mobileNumber: string;
  otp?: string;
}

const CitizenLoginPage: React.FC = () => {
  const [step, setStep] = useState<'aadhaar' | 'otp' | 'credentials'>('aadhaar');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [aadhaarVerified, setAadhaarVerified] = useState(false);

  const { login, loading, user, logout } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm<CitizenLoginForm>();

  const aadhaarNumber = watch('aadhaarNumber');
  const mobileNumber = watch('mobileNumber');

  // Validate Aadhaar number format
  const validateAadhaar = (value: string) => {
    const aadhaarRegex = /^\d{4}\s?\d{4}\s?\d{4}$/;
    return aadhaarRegex.test(value.replace(/\s/g, '')) || 'Please enter a valid 12-digit Aadhaar number';
  };

  // Format Aadhaar number with spaces
  const formatAadhaar = (value: string) => {
    const digits = value.replace(/\D/g, '');
    const formatted = digits.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
    return formatted;
  };

  // Handle Aadhaar verification
  const handleAadhaarVerification = async (data: CitizenLoginForm) => {
    setIsVerifying(true);
    
    try {
      // Simulate Aadhaar verification API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock verification - in real implementation, this would call UIDAI API
      const cleanAadhaar = data.aadhaarNumber.replace(/\s/g, '');
      
      if (cleanAadhaar.length !== 12) {
        throw new Error('Invalid Aadhaar number format');
      }

      // Simulate successful verification
      setAadhaarVerified(true);
      setStep('otp');
      toast.success('Aadhaar verified successfully! OTP sent to your registered mobile number.');
      
      // Simulate OTP sending
      setOtpSent(true);
      
    } catch (error: any) {
      toast.error(error.message || 'Aadhaar verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle OTP verification
  const handleOtpVerification = async (data: CitizenLoginForm) => {
    setIsVerifying(true);
    
    try {
      // Simulate OTP verification
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (!data.otp || data.otp.length !== 6) {
        throw new Error('Please enter a valid 6-digit OTP');
      }

      // Mock OTP validation - in real implementation, verify with UIDAI
      if (data.otp !== '123456') {
        throw new Error('Invalid OTP. Please try again.');
      }

      setStep('credentials');
      toast.success('Mobile number verified successfully!');
      
    } catch (error: any) {
      toast.error(error.message || 'OTP verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle final login
  const handleLogin = async (data: CitizenLoginForm) => {
    try {
      const user = await login(data.email, data.password);
      
      if (user.role !== 'citizen') {
        toast.error('This portal is only for citizens. Please use the appropriate portal for your role.');
        return;
      }

      toast.success('Welcome to SevaPath Citizen Portal!');
      
      // Add a small delay to ensure state is updated
      setTimeout(() => {
        navigate('/dashboard');
        
        // Fallback to window.location if React Router fails
        setTimeout(() => {
          if (window.location.pathname !== '/dashboard') {
            window.location.href = '/dashboard';
          }
        }, 200);
      }, 100);
      
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed. Please try again.');
    }
  };

  const onSubmit = (data: CitizenLoginForm) => {
    if (step === 'aadhaar') {
      handleAadhaarVerification(data);
    } else if (step === 'otp') {
      handleOtpVerification(data);
    } else {
      handleLogin(data);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-orange-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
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
                <p className="text-xs text-gray-600">Citizen Portal</p>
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
            <div className={`flex items-center ${step === 'aadhaar' ? 'text-blue-600' : aadhaarVerified ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === 'aadhaar' ? 'bg-blue-600 text-white' : aadhaarVerified ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                1
              </div>
              <span className="ml-2 text-sm font-medium">Aadhaar</span>
            </div>
            
            <div className={`flex items-center ${step === 'otp' ? 'text-blue-600' : step === 'credentials' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === 'otp' ? 'bg-blue-600 text-white' : step === 'credentials' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                2
              </div>
              <span className="ml-2 text-sm font-medium">OTP</span>
            </div>
            
            <div className={`flex items-center ${step === 'credentials' ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === 'credentials' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                3
              </div>
              <span className="ml-2 text-sm font-medium">Login</span>
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ 
                width: step === 'aadhaar' ? '33%' : step === 'otp' ? '66%' : '100%' 
              }}
            ></div>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <IdentificationIcon className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {step === 'aadhaar' && 'Aadhaar Verification'}
              {step === 'otp' && 'Mobile Verification'}
              {step === 'credentials' && 'Citizen Login'}
            </h2>
            <p className="text-gray-600">
              {step === 'aadhaar' && 'Enter your Aadhaar details for verification'}
              {step === 'otp' && 'Enter the OTP sent to your registered mobile'}
              {step === 'credentials' && 'Enter your login credentials'}
            </p>
          </div>

          {/* Security Notice */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-yellow-800 mb-1">Security Notice</h3>
                <p className="text-xs text-yellow-700">
                  Your Aadhaar information is encrypted and secure. We follow Government of India 
                  data protection guidelines. Never share your OTP with anyone.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Step 1: Aadhaar Verification */}
            {step === 'aadhaar' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Aadhaar Number *
                  </label>
                  <div className="relative">
                    <IdentificationIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      {...register('aadhaarNumber', {
                        required: 'Aadhaar number is required',
                        validate: validateAadhaar,
                        onChange: (e) => {
                          const formatted = formatAadhaar(e.target.value);
                          setValue('aadhaarNumber', formatted);
                        }
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="XXXX XXXX XXXX"
                      maxLength={14}
                    />
                  </div>
                  {errors.aadhaarNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.aadhaarNumber.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      {...register('mobileNumber', {
                        required: 'Mobile number is required',
                        pattern: {
                          value: /^[6-9]\d{9}$/,
                          message: 'Please enter a valid 10-digit mobile number'
                        }
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter mobile number"
                      maxLength={10}
                    />
                  </div>
                  {errors.mobileNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.mobileNumber.message}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    This should be the mobile number linked to your Aadhaar
                  </p>
                </div>
              </>
            )}

            {/* Step 2: OTP Verification */}
            {step === 'otp' && (
              <>
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-green-100 rounded-full">
                      <ShieldCheckIcon className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    OTP sent to mobile number ending with ****{mobileNumber?.slice(-4)}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter 6-digit OTP *
                  </label>
                  <input
                    type="text"
                    {...register('otp', {
                      required: 'OTP is required',
                      pattern: {
                        value: /^\d{6}$/,
                        message: 'Please enter a valid 6-digit OTP'
                      }
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-2xl tracking-widest"
                    placeholder="000000"
                    maxLength={6}
                  />
                  {errors.otp && (
                    <p className="mt-1 text-sm text-red-600">{errors.otp.message}</p>
                  )}
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    className="text-sm text-blue-600 hover:text-blue-800"
                    onClick={() => {
                      toast.success('OTP resent successfully!');
                    }}
                  >
                    Didn't receive OTP? Resend
                  </button>
                </div>
              </>
            )}

            {/* Step 3: Login Credentials */}
            {step === 'credentials' && (
              <>
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-green-100 rounded-full">
                      <DocumentCheckIcon className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                  <p className="text-sm text-green-600 font-medium">
                    ✓ Aadhaar and mobile number verified successfully
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <div className="relative">
                    <EnvelopeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      {...register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Please enter a valid email address'
                        }
                      })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your email"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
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
                          value: 6,
                          message: 'Password must be at least 6 characters'
                        }
                      })}
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
            )}

            <button
              type="submit"
              disabled={loading || isVerifying}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center"
            >
              {(loading || isVerifying) ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span className="ml-2">
                    {step === 'aadhaar' && 'Verifying Aadhaar...'}
                    {step === 'otp' && 'Verifying OTP...'}
                    {step === 'credentials' && 'Logging in...'}
                  </span>
                </>
              ) : (
                <>
                  {step === 'aadhaar' && 'Verify Aadhaar'}
                  {step === 'otp' && 'Verify OTP'}
                  {step === 'credentials' && 'Login to Portal'}
                </>
              )}
            </button>
          </form>

          {step === 'credentials' && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link to="/citizen-register" className="text-blue-600 hover:text-blue-800 font-medium">
                  Register as Citizen
                </Link>
              </p>
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-8 text-center">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Need Help?</h3>
            <p className="text-xs text-gray-600 mb-2">
              For Aadhaar related issues, visit{' '}
              <a href="https://uidai.gov.in" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                uidai.gov.in
              </a>
            </p>
            <p className="text-xs text-gray-500">
              Technical Support: 1800-XXX-XXXX | Email: support@sevapath.gov.in
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenLoginPage;