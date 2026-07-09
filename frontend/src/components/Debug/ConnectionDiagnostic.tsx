import React, { useState } from 'react';
import { 
  WifiIcon, 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { testConnection, getConnectionAdvice, ConnectionTestResult } from '../../utils/connectionTest';

const ConnectionDiagnostic: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);

  const runDiagnostic = async () => {
    setTesting(true);
    try {
      const result = await testConnection();
      setTestResult(result);
    } catch (error) {
      console.error('Diagnostic failed:', error);
    } finally {
      setTesting(false);
    }
  };

  const getStatusIcon = (status: boolean) => {
    return status ? (
      <CheckCircleIcon className="h-5 w-5 text-green-500" />
    ) : (
      <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
    );
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 z-50"
        title="Connection Diagnostic"
      >
        <WifiIcon className="h-6 w-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-xl border border-gray-200 p-6 w-96 z-50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Connection Diagnostic</h3>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      </div>

      <div className="space-y-4">
        <button
          onClick={runDiagnostic}
          disabled={testing}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
        >
          {testing ? (
            <>
              <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
              Testing Connection...
            </>
          ) : (
            <>
              <WifiIcon className="h-4 w-4 mr-2" />
              Run Diagnostic
            </>
          )}
        </button>

        {testResult && (
          <div className="space-y-3">
            <div className="border-t pt-3">
              <h4 className="font-medium text-gray-900 mb-2">Test Results:</h4>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>Internet Connection:</span>
                  {getStatusIcon(testResult.details.internetConnection)}
                </div>
                
                <div className="flex items-center justify-between">
                  <span>API Reachable:</span>
                  {getStatusIcon(testResult.details.apiReachable)}
                </div>
                
                <div className="flex items-center justify-between">
                  <span>Backend Health:</span>
                  {getStatusIcon(testResult.details.backendHealth)}
                </div>

                {testResult.details.responseTime && (
                  <div className="flex items-center justify-between">
                    <span>Response Time:</span>
                    <span className={`font-mono ${
                      testResult.details.responseTime > 2000 ? 'text-red-600' : 
                      testResult.details.responseTime > 1000 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {testResult.details.responseTime}ms
                    </span>
                  </div>
                )}
              </div>
            </div>

            {testResult.error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3">
                <div className="flex">
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mr-2 flex-shrink-0" />
                  <div>
                    <h5 className="text-sm font-medium text-red-800">Error:</h5>
                    <p className="text-sm text-red-700 mt-1">{testResult.error}</p>
                  </div>
                </div>
              </div>
            )}

            {!testResult.success && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <div className="flex">
                  <InformationCircleIcon className="h-5 w-5 text-blue-400 mr-2 flex-shrink-0" />
                  <div>
                    <h5 className="text-sm font-medium text-blue-800">Suggestions:</h5>
                    <ul className="text-sm text-blue-700 mt-1 space-y-1">
                      {getConnectionAdvice(testResult).map((advice, index) => (
                        <li key={index}>• {advice}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {testResult.success && (
              <div className="bg-green-50 border border-green-200 rounded-md p-3">
                <div className="flex">
                  <CheckCircleIcon className="h-5 w-5 text-green-400 mr-2" />
                  <div>
                    <h5 className="text-sm font-medium text-green-800">All Good!</h5>
                    <p className="text-sm text-green-700 mt-1">
                      Your connection to SevaPath is working properly.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionDiagnostic;