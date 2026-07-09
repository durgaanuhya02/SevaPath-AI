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
  ExclamationTriangleIcon,
  UserIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/UI/LoadingSpinner';

interface CitizenRegisterForm {
  aadhaarNumber: string;
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  mobileNumber: string;
  otp?: string;
  address: string;
  state: string;
  district: string;
  pincode: string;
  agreeToTerms: boolean;
}

const CitizenRegisterPage: React.FC = () => {
  const [step, setStep] = useState<'aadhaar' | 'otp' | 'details'>('aadhaar');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [aadhaarVerified, setAadhaarVerified] = useState(false);

  const { register: registerUser, loading } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm<CitizenRegisterForm>();

  const aadhaarNumber = watch('aadhaarNumber');
  const mobileNumber = watch('mobileNumber');
  const password = watch('password');

  // Indian states for dropdown
  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
  ];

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
  const handleAadhaarVerification = async (data: CitizenRegisterForm) => {
    setIsVerifying(true);
    
    try {
      // Simulate Aadhaar verification API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const cleanAadhaar = data.aadhaarNumber.replace(/\s/g, '');
      
      if (cleanAadhaar.length !== 12) {
        throw new Error('Invalid Aadhaar number format');
      }

      // Simulate successful verification
      setAadhaarVerified(true);
      setStep('otp');
      toast.success('Aadhaar verified successfully! OTP sent to your registered mobile number.');
      
    } catch (error: any) {
      toast.error(error.message || 'Aadhaar verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle OTP verification
  const handleOtpVerification = async (data: CitizenRegisterForm) => {
    setIsVerifying(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (!data.otp || data.otp.length !== 6) {
        throw new Error('Please enter a valid 6-digit OTP');
      }

      if (data.otp !== '123456') {
        throw new Error('Invalid OTP. Please try again.');
      }

      setStep('details');
      toast.success('Mobile number verified successfully!');
      
    } catch (error: any) {
      toast.error(error.message || 'OTP verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle final registration
  const handleRegistration = async (data: CitizenRegisterForm) => {
    try {
      if (data.password !== data.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (!data.agreeToTerms) {
        throw new Error('Please agree to the terms and conditions');
      }

      await registerUser({
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        phone: data.mobileNumber,
        role: 'citizen'
      });

      toast.success('Registration successful! Please login to continue.');
      navigate('/citizen-login');
      
    } catch (error: any) {
      // Error is already handled in the register function
    }
  };

  const onSubmit = (data: CitizenRegisterForm) => {
    if (step === 'aadhaar') {
      handleAadhaarVerification(data);
    } else if (step === 'otp') {
      handleOtpVerification(data);
    } else {
      handleRegistration(data);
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
                to="/citizen-login"
                className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Back to Login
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
                <p className="text-xs text-gray-600">Citizen Registration</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12">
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
            
            <div className={`flex items-center ${step === 'otp' ? 'text-blue-600' : step === 'details' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === 'otp' ? 'bg-blue-600 text-white' : step === 'details' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                2
              </div>
              <span className="ml-2 text-sm font-medium">OTP</span>
            </div>
            
            <div className={`flex items-center ${step === 'details' ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === 'details' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                3
              </div>
              <span className="ml-2 text-sm font-medium">Details</span>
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
                {step === 'aadhaar' && <IdentificationIcon className="h-8 w-8 text-blue-600" />}
                {step === 'otp' && <ShieldCheckIcon className="h-8 w-8 text-blue-600" />}
                {step === 'details' && <UserIcon className="h-8 w-8 text-blue-600" />}
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {step === 'aadhaar' && 'Aadhaar Verification'}
              {step === 'otp' && 'Mobile Verification'}
              {step === 'details' && 'Complete Registration'}
            </h2>
            <p className="text-gray-600">
              {step === 'aadhaar' && 'Verify your Aadhaar to start registration'}
              {step === 'otp' && 'Enter the OTP sent to your mobile'}
              {step === 'details' && 'Fill in your details to complete registration'}
            </p>
          </div>

          {/* Security Notice */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-yellow-800 mb-1">Registration Requirements</h3>
                <p className="text-xs text-yellow-700">
                  Only Indian citizens with valid Aadhaar cards can register. Your information 
                  is secure and protected under Government of India data protection guidelines.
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
                    Mobile Number (linked to Aadhaar) *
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
                </div>
              </>
            )}

            {/* Step 2: OTP Verification */}
            {step === 'otp' && (
              <>
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 bg-green-100 rounded-full">
                      <DocumentCheckIcon className="h-8 w-8 text-green-600" />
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
              </>
            )}

            {/* Step 3: Registration Details */}
            {step === 'details' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      {...register('fullName', {
                        required: 'Full name is required',
                        minLength: {
                          value: 2,
                          message: 'Name must be at least 2 characters'
                        }
                      })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your full name"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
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
                            value: 8,
                            message: 'Password must be at least 8 characters'
                          }
                        })}
                        className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Create password"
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

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        {...register('confirmPassword', {
                          required: 'Please confirm your password',
                          validate: (value) => value === password || 'Passwords do not match'
                        })}
                        className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Confirm password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showConfirmPassword ? (
                          <EyeSlashIcon className="h-5 w-5" />
                        ) : (
                          <EyeIcon className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      State *
                    </label>
                    <select
                      {...register('state', {
                        required: 'Please select your state'
                      })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select your state</option>
                      {indianStates.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                    {errors.state && (
                      <p className="mt-1 text-sm text-red-600">{errors.state.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      District *
                    </label>
                    <input
                      type="text"
                      {...register('district', {
                        required: 'District is required'
                      })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your district"
                    />
                    {errors.district && (
                      <p className="mt-1 text-sm text-red-600">{errors.district.message}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Address *
                    </label>
                    <textarea
                      {...register('address', {
                        required: 'Address is required'
                      })}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your complete address"
                    />
                    {errors.address && (
                      <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      {...register('pincode', {
                        required: 'PIN code is required',
                        pattern: {
                          value: /^\d{6}$/,
                          message: 'Please enter a valid 6-digit PIN code'
                        }
                      })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter PIN code"
                      maxLength={6}
                    />
                    {errors.pincode && (
                      <p className="mt-1 text-sm text-red-600">{errors.pincode.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start">
                  <input
                    type="checkbox"
                    {...register('agreeToTerms', {
                      required: 'You must agree to the terms and conditions'
                    })}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-3 text-sm text-gray-700">
                    I agree to the{' '}
                    <a href="/terms" className="text-blue-600 hover:text-blue-800">
                      Terms and Conditions
                    </a>{' '}
                    and{' '}
                    <a href="/privacy" className="text-blue-600 hover:text-blue-800">
                      Privacy Policy
                    </a>{' '}
                    of SevaPath. I understand that my information will be used in accordance 
                    with Government of India data protection guidelines.
                  </label>
                </div>
                {errors.agreeToTerms && (
                  <p className="text-sm text-red-600">{errors.agreeToTerms.message}</p>
                )}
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
                    {step === 'details' && 'Creating Account...'}
                  </span>
                </>
              ) : (
                <>
                  {step === 'aadhaar' && 'Verify Aadhaar'}
                  {step === 'otp' && 'Verify OTP'}
                  {step === 'details' && 'Complete Registration'}
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/citizen-login" className="text-blue-600 hover:text-blue-800 font-medium">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenRegisterPage;