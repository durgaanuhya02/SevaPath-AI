import React from 'react';
import GrievanceForm from '../components/Forms/GrievanceForm';

const SubmitGrievancePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Submit Your Grievance
          </h1>
          <p className="text-lg text-gray-600">
            Report issues and complaints to the appropriate government department
          </p>
        </div>

        {/* Form */}
        <GrievanceForm />

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-medium text-blue-900 mb-2">Need Help?</h3>
          <p className="text-blue-700 mb-4">
            If you're having trouble submitting your complaint or need assistance, we're here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="tel:1800-XXX-XXXX"
              className="inline-flex items-center px-4 py-2 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-white hover:bg-blue-50"
            >
              Call Helpline: 1800-XXX-XXXX
            </a>
            <a
              href="mailto:support@sevapath.gov.in"
              className="inline-flex items-center px-4 py-2 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-white hover:bg-blue-50"
            >
              Email Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitGrievancePage;