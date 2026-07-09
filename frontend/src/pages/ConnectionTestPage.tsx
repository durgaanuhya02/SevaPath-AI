import React, { useState } from 'react';
import { testConnection, ConnectionTestResult } from '../utils/connectionTest';

const ConnectionTestPage: React.FC = () => {
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);
  const [testing, setTesting] = useState(false);

  const runTest = async () => {
    setTesting(true);
    try {
      const result = await testConnection();
      setTestResult(result);
    } catch (error) {
      console.error('Test failed:', error);
    } finally {
      setTesting(false);
    }
  };

  const testDirectAPI = async () => {
    try {
      console.log('Testing direct API call...');
      
      // Test the health endpoint
      const healthResponse = await fetch('/api/health');
      console.log('Health response:', healthResponse);
      const healthData = await healthResponse.json();
      console.log('Health data:', healthData);

      // Test login endpoint
      const loginResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: 'citizen@example.com',
          password: 'password123'
        })
      });
      console.log('Login response:', loginResponse);
      const loginData = await loginResponse.json();
      console.log('Login data:', loginData);

    } catch (error) {
      console.error('Direct API test failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Connection Test</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Environment Info</h2>
          <div className="space-y-2 text-sm">
            <p><strong>NODE_ENV:</strong> {process.env.NODE_ENV}</p>
            <p><strong>API Base URL:</strong> {process.env.REACT_APP_API_BASE_URL}</p>
            <p><strong>Navigator Online:</strong> {navigator.onLine ? 'Yes' : 'No'}</p>
            <p><strong>Current URL:</strong> {window.location.href}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Connection Diagnostic</h2>
          <button
            onClick={runTest}
            disabled={testing}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 mr-4"
          >
            {testing ? 'Testing...' : 'Run Full Test'}
          </button>
          
          <button
            onClick={testDirectAPI}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
          >
            Test Direct API
          </button>

          {testResult && (
            <div className="mt-6 p-4 border rounded-md">
              <h3 className="font-semibold mb-2">Test Results:</h3>
              <pre className="text-sm bg-gray-100 p-2 rounded overflow-auto">
                {JSON.stringify(testResult, null, 2)}
              </pre>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Manual Tests</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-2">Test Login Credentials:</h3>
              <div className="bg-gray-100 p-3 rounded text-sm">
                <p><strong>Email:</strong> citizen@example.com</p>
                <p><strong>Password:</strong> password123</p>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium mb-2">Backend Status:</h3>
              <p className="text-sm text-gray-600">
                Check if backend is running on port 3001. Open browser console (F12) to see detailed error messages.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectionTestPage;