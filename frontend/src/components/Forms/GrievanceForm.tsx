import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { 
  CloudArrowUpIcon, 
  ExclamationTriangleIcon 
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

import { apiClient } from '../../hooks/useApi';
import { useLanguage } from '../../contexts/LanguageContext';

interface GrievanceFormData {
  title: string;
  description: string;
  category: string;
  state: string;
  district: string;
  city: string;
  village?: string;
  wardNumber?: string;
  pincode: string;
  address: string;
  isAnonymous: boolean;
}

const GrievanceForm: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [indianStates, setIndianStates] = useState<Array<{name: string, code: string, type: string}>>([]);
  const [districts, setDistricts] = useState<Array<{name: string, code: string}>>([]);
  const [cities, setCities] = useState<Array<{name: string, type: string}>>([]);
  const [villages, setVillages] = useState<Array<{name: string, pincode: string, facilities: string[]}>>([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    trigger
  } = useForm<GrievanceFormData>();

  // Fetch Indian states on component mount
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await apiClient.get('/departments/states');
        if (response.data.success) {
          setIndianStates(response.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch states:', error);
        // Fallback to hardcoded states
        setIndianStates([
          { name: 'Karnataka', code: 'karnataka', type: 'state' },
          { name: 'Maharashtra', code: 'maharashtra', type: 'state' },
          { name: 'Tamil Nadu', code: 'tamil_nadu', type: 'state' },
          { name: 'Delhi', code: 'delhi', type: 'union_territory' },
          { name: 'Uttar Pradesh', code: 'uttar_pradesh', type: 'state' },
        ]);
      }
    };

    fetchStates();
  }, []);

  // Fetch districts when state changes
  useEffect(() => {
    const fetchDistricts = async () => {
      if (selectedState) {
        try {
          const response = await apiClient.get(`/departments/states/${selectedState}/districts`);
          if (response.data.success) {
            setDistricts(response.data.data);
            setCities([]);
            setVillages([]);
            setSelectedDistrict('');
            setSelectedCity('');
          }
        } catch (error) {
          console.error('Failed to fetch districts:', error);
          setDistricts([]);
        }
      }
    };

    fetchDistricts();
  }, [selectedState]);

  // Fetch cities when district changes
  useEffect(() => {
    const fetchCities = async () => {
      if (selectedState && selectedDistrict) {
        try {
          const response = await apiClient.get(`/departments/states/${selectedState}/districts/${selectedDistrict}/cities`);
          if (response.data.success) {
            setCities(response.data.data);
            setVillages([]);
            setSelectedCity('');
          }
        } catch (error) {
          console.error('Failed to fetch cities:', error);
          setCities([]);
        }
      }
    };

    fetchCities();
  }, [selectedState, selectedDistrict]);

  // Fetch villages when city changes
  useEffect(() => {
    const fetchVillages = async () => {
      if (selectedState && selectedDistrict && selectedCity) {
        try {
          const response = await apiClient.get(`/departments/states/${selectedState}/districts/${selectedDistrict}/cities/${selectedCity}/villages`);
          if (response.data.success) {
            setVillages(response.data.data);
          }
        } catch (error) {
          console.error('Failed to fetch villages:', error);
          setVillages([]);
        }
      }
    };

    fetchVillages();
  }, [selectedState, selectedDistrict, selectedCity]);

  const categories = [
    { value: 'roads_transport', label: 'Roads & Transport' },
    { value: 'water_supply', label: 'Water Supply' },
    { value: 'electricity', label: 'Electricity' },
    { value: 'sanitation_waste', label: 'Sanitation & Waste' },
    { value: 'public_health', label: 'Public Health' },
    { value: 'municipal_services', label: 'Municipal Services' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length + files.length > 5) {
      toast.error('Maximum 5 files allowed');
      return;
    }
    setFiles(prev => [...prev, ...selectedFiles]);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: GrievanceFormData) => {
    try {
      setLoading(true);
      console.log('=== GRIEVANCE FORM SUBMISSION ===');
      console.log('Form data being submitted:', data);
      console.log('Current user from localStorage:', localStorage.getItem('user'));
      console.log('Auth token from localStorage:', localStorage.getItem('authToken'));
      
      const formData = new FormData();
      
      // Append form data
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
          console.log(`Appending ${key}:`, value);
        }
      });

      // Append files
      files.forEach(file => {
        formData.append('attachments', file);
      });

      console.log('FormData prepared with', Object.keys(data).length, 'fields and', files.length, 'files');

      // Use fetch for FormData to ensure proper headers
      const token = localStorage.getItem('authToken');
      console.log('Token:', token ? 'Present' : 'Missing');
      
      console.log('Making request to /api/grievances...');
      const response = await fetch('/api/grievances', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      const result = await response.json();
      console.log('Response body:', result);
      
      if (result.success) {
        console.log('SUCCESS: Grievance submitted successfully');
        toast.success('Grievance submitted successfully!');
        
        // Set flag to refresh dashboard data
        sessionStorage.setItem('refreshGrievances', 'true');
        
        navigate('/dashboard');
      } else {
        console.log('ERROR: Submission failed:', result.error);
        throw new Error(result.error || 'Failed to submit grievance');
      }
    } catch (error: any) {
      console.error('Grievance submission error:', error);
      toast.error(error.message || 'Failed to submit grievance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = async () => {
    if (currentStep === 1) {
      // Validate step 1 fields before proceeding
      const isValid = await trigger(['title', 'description', 'category']);
      if (!isValid) {
        toast.error('Please fix the validation errors before proceeding to the next step.');
        return;
      }
    }
    setCurrentStep(prev => Math.min(prev + 1, 3));
  };
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {step}
              </div>
              <div className={`ml-2 text-sm font-medium ${
                step <= currentStep ? 'text-blue-600' : 'text-gray-500'
              }`}>
                {step === 1 && 'Basic Details'}
                {step === 2 && 'Location & Files'}
                {step === 3 && 'Review & Submit'}
              </div>
              {step < 3 && (
                <div className={`w-16 h-0.5 ml-4 ${
                  step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Validation Guidelines */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">📝 Form Requirements</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• <strong>Title:</strong> Minimum 10 characters (e.g., "Road repair needed")</li>
            <li>• <strong>Description:</strong> Minimum 20 characters (provide detailed information)</li>
            <li>• <strong>Category:</strong> Select the most appropriate category for your complaint</li>
            <li>• <strong>Location:</strong> All location fields are required for proper routing</li>
          </ul>
        </div>

        {/* Step 1: Basic Details */}
        {currentStep === 1 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Basic Complaint Details
            </h2>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Complaint Title * 
                  <span className="text-xs text-gray-500 ml-2">
                    (Minimum 10 characters, Maximum 500)
                  </span>
                </label>
                <input
                  {...register('title', {
                    required: 'Title is required',
                    minLength: { value: 10, message: 'Title must be at least 10 characters' },
                    maxLength: { value: 500, message: 'Title must be less than 500 characters' }
                  })}
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Road repair needed in my locality (minimum 10 characters)"
                />
                <div className="flex justify-between items-center mt-1">
                  <div>
                    {errors.title && (
                      <p className="text-sm text-red-600">{errors.title.message}</p>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {watch('title')?.length || 0}/500 characters
                  </div>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                </label>
                <select
                  {...register('category', { required: 'Category is required' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Detailed Description *
                  <span className="text-xs text-gray-500 ml-2">
                    (Minimum 20 characters, Maximum 5000)
                  </span>
                </label>
                <textarea
                  {...register('description', {
                    required: 'Description is required',
                    minLength: { value: 20, message: 'Description must be at least 20 characters' },
                    maxLength: { value: 5000, message: 'Description must be less than 5000 characters' }
                  })}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Provide detailed information about your complaint. Describe the issue, location details, when it started, and how it affects you. (Minimum 20 characters required)"
                />
                <div className="flex justify-between items-center mt-1">
                  <div>
                    {errors.description && (
                      <p className="text-sm text-red-600">{errors.description.message}</p>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {watch('description')?.length || 0}/5000 characters
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
              >
                Next Step
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Location & Files */}
        {currentStep === 2 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Location Details & Attachments
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {/* State */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State *
                </label>
                <select
                  {...register('state', { required: 'State is required' })}
                  onChange={(e) => {
                    const selectedStateData = indianStates.find(s => s.name === e.target.value);
                    if (selectedStateData) {
                      setSelectedState(selectedStateData.code);
                      setValue('state', selectedStateData.name); // Send state name, not code
                      setValue('district', '');
                      setValue('city', '');
                      setValue('village', '');
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select state</option>
                  {indianStates.map(state => (
                    <option key={state.code} value={state.name}>
                      {state.name} {state.type === 'union_territory' ? '(UT)' : ''}
                    </option>
                  ))}
                </select>
                {errors.state && (
                  <p className="mt-1 text-sm text-red-600">{errors.state.message}</p>
                )}
              </div>

              {/* District */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  District *
                </label>
                <select
                  {...register('district', { required: 'District is required' })}
                  onChange={(e) => {
                    const selectedDistrictData = districts.find(d => d.name === e.target.value);
                    if (selectedDistrictData) {
                      setSelectedDistrict(selectedDistrictData.code);
                      setValue('district', selectedDistrictData.name); // Send district name, not code
                      setValue('city', '');
                      setValue('village', '');
                    }
                  }}
                  disabled={!selectedState}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">Select district</option>
                  {districts.map(district => (
                    <option key={district.code} value={district.name}>
                      {district.name}
                    </option>
                  ))}
                </select>
                {errors.district && (
                  <p className="mt-1 text-sm text-red-600">{errors.district.message}</p>
                )}
              </div>

              {/* City */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City/Town *
                </label>
                <select
                  {...register('city', { required: 'City is required' })}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setValue('city', e.target.value); // Send city name
                    setValue('village', '');
                  }}
                  disabled={!selectedDistrict}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">Select city/town</option>
                  {cities.map(city => (
                    <option key={city.name} value={city.name}>
                      {city.name} ({city.type})
                    </option>
                  ))}
                </select>
                {errors.city && (
                  <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>
                )}
              </div>

              {/* Village (Optional) */}
              {villages.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Village/Area (Optional)
                  </label>
                  <select
                    {...register('village')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select village/area</option>
                    {villages.map(village => (
                      <option key={village.name} value={village.name}>
                        {village.name} - {village.pincode}
                      </option>
                    ))}
                  </select>
                  {watch('village') && villages.find(v => v.name === watch('village')) && (
                    <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                      <strong>Available Facilities:</strong>
                      <ul className="list-disc list-inside mt-1">
                        {villages.find(v => v.name === watch('village'))?.facilities.map((facility, index) => (
                          <li key={index}>{facility}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Pincode */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pincode *
                </label>
                <input
                  {...register('pincode', {
                    required: 'Pincode is required',
                    pattern: { value: /^[1-9][0-9]{5}$/, message: 'Invalid pincode' }
                  })}
                  type="text"
                  maxLength={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter 6-digit pincode"
                />
                {errors.pincode && (
                  <p className="mt-1 text-sm text-red-600">{errors.pincode.message}</p>
                )}
              </div>

              {/* Ward Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ward Number (Optional)
                </label>
                <input
                  {...register('wardNumber')}
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter ward number if applicable"
                />
              </div>
            </div>

            {/* Address */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Complete Address
              </label>
              <textarea
                {...register('address')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter complete address where the issue is located"
              />
            </div>

            {/* File Upload */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attachments (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <CloudArrowUpIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-sm text-gray-600 mb-2">
                  Upload photos or documents related to your complaint
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  Choose Files
                </label>
                <p className="text-xs text-gray-500 mt-2">
                  Maximum 5 files, 10MB each. Supported: JPG, PNG, PDF
                </p>
              </div>

              {/* File List */}
              {files.length > 0 && (
                <div className="mt-4 space-y-2">
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                      <span className="text-sm text-gray-700">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Next Step
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Review & Submit */}
        {currentStep === 3 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Review Your Complaint
            </h2>

            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Title:</span>
                  <p className="text-gray-900">{watch('title')}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Category:</span>
                  <p className="text-gray-900">
                    {categories.find(c => c.value === watch('category'))?.label}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <span className="font-medium text-gray-700">Description:</span>
                  <p className="text-gray-900">{watch('description')}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Location:</span>
                  <p className="text-gray-900">
                    {watch('city')}, {watch('district')}, {watch('state')} - {watch('pincode')}
                  </p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Attachments:</span>
                  <p className="text-gray-900">{files.length} file(s)</p>
                </div>
              </div>
            </div>

            {/* Anonymous Option */}
            <div className="mb-6">
              <label className="flex items-center">
                <input
                  {...register('isAnonymous')}
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">
                  Submit this complaint anonymously
                </span>
              </label>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
              <div className="flex">
                <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    Important Information
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <ul className="list-disc list-inside space-y-1">
                      <li>Your complaint will be processed by the relevant government department</li>
                      <li>You will receive updates via email and SMS</li>
                      <li>False complaints may result in legal action</li>
                      <li>All information provided will be kept confidential</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Previous
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  'Submit Complaint'
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default GrievanceForm;