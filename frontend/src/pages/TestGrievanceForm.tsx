import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../hooks/useApi';
import toast from 'react-hot-toast';

const TestGrievanceForm: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleTestSubmit = async () => {
    setLoading(true);
    try {
      const testData = {
        title: 'Test Grievance - Road Pothole Issue',
        description: 'This is a test grievance submission to check if the form validation is working properly. There are dangerous potholes on the main road causing accidents.',
        category: 'roads_transport',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        city: 'Bengaluru',
        village: 'Electronic City',
        wardNumber: '123',
        pincode: '560100',
        address: 'Electronic City Phase 1, Bengaluru',
        isAnonymous: false
      };

      console.log('Test data:', testData);

      const formData = new FormData();
      Object.entries(testData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });

      const token = localStorage.getItem('authToken');
      console.log('Token present:', !!token);

      const response = await fetch('/api/grievances', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();
      console.log('Response status:', response.status);
      console.log('Response data:', result);

      if (result.success) {
        toast.success('Test grievance submitted successfully!');
      } else {
        toast.error(`Submission failed: ${result.error || 'Unknown error'}`);
      }
    } catch (error: any) {
      console.error('Test submission error:', error);
      toast.error(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleApiTest = async () => {
    try {
      console.log('Testing API connection...');
      const response = await apiClient.get('/health');
      console.log('API Health response:', response.data);
      toast.success('API connection successful!');
    } catch (error: any) {
      console.error('API test error:', error);
      toast.error(`API Error: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Test Grievance Form</h1>
        
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-2">User Info</h2>
            <p><strong>Name:</strong> {user?.fullName}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> {user?.role}</p>
          </div>

          <div className="border-t pt-4">
            <h2 className="text-lg font-semibold mb-4">Tests</h2>
            
            <div className="space-y-3">
              <button
                onClick={handleApiTest}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
              >
                Test API Connection
              </button>
              
              <button
                onClick={handleTestSubmit}
                disabled={loading}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Test Grievance Submission'}
              </button>
            </div>
          </div>

          <div className="border-t pt-4">
            <h2 className="text-lg font-semibold mb-2">Instructions</h2>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
              <li>Open browser console (F12) to see detailed logs</li>
              <li>Click "Test API Connection" to verify backend connectivity</li>
              <li>Click "Test Grievance Submission" to test form validation</li>
              <li>Check console for any validation errors or success messages</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestGrievanceForm;