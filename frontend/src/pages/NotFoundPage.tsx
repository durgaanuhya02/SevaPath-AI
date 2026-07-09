import React from 'react';
import { Link } from 'react-router-dom';
import { HomeIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          {/* 404 Illustration */}
          <div className="mx-auto h-32 w-32 text-gray-400 mb-8">
            <svg
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="w-full h-full"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.291-1.1-5.5-2.709M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          {/* Error Message */}
          <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            Page Not Found
          </h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            Sorry, we couldn't find the page you're looking for. 
            The page might have been moved, deleted, or you entered the wrong URL.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <HomeIcon className="h-5 w-5 mr-2" />
              Go to Homepage
            </Link>
            
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <ArrowLeftIcon className="h-5 w-5 mr-2" />
              Go Back
            </button>
          </div>

          {/* Help Links */}
          <div className="mt-12 border-t border-gray-200 pt-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Looking for something specific?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <Link
                  to="/submit-grievance"
                  className="block text-blue-600 hover:text-blue-700"
                >
                  Submit a Grievance
                </Link>
                <Link
                  to="/track"
                  className="block text-blue-600 hover:text-blue-700"
                >
                  Track Your Complaint
                </Link>
                <Link
                  to="/dashboard"
                  className="block text-blue-600 hover:text-blue-700"
                >
                  Dashboard
                </Link>
              </div>
              <div className="space-y-2">
                <Link
                  to="/help"
                  className="block text-blue-600 hover:text-blue-700"
                >
                  Help Center
                </Link>
                <Link
                  to="/contact"
                  className="block text-blue-600 hover:text-blue-700"
                >
                  Contact Support
                </Link>
                <Link
                  to="/faq"
                  className="block text-blue-600 hover:text-blue-700"
                >
                  FAQ
                </Link>
              </div>
            </div>
          </div>

          {/* Government Footer */}
          <div className="mt-8 text-xs text-gray-500">
            <p>Government of India | Digital India Initiative</p>
            <p>If you believe this is an error, please contact technical support</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;