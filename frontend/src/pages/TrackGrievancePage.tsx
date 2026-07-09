import React, { useState } from 'react';
import { 
  MagnifyingGlassIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  MapPinIcon,
  UserIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { useApiMutation } from '../hooks/useApi';
import { useLanguage } from '../contexts/LanguageContext';

interface GrievanceDetails {
  id: string;
  complaint_number: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  state: string;
  district: string;
  city: string;
  created_at: string;
  updated_at: string;
  department_name?: string;
  citizen_name?: string;
  ai_predicted_category?: string;
  ai_confidence_score?: number;
  emotion_analysis?: any;
  status_history?: Array<{
    status: string;
    updated_at: string;
    updated_by: string;
    comments?: string;
  }>;
}

const TrackGrievancePage: React.FC = () => {
  const [complaintNumber, setComplaintNumber] = useState('');
  const [grievanceDetails, setGrievanceDetails] = useState<GrievanceDetails | null>(null);
  const [error, setError] = useState('');
  const { mutate, loading } = useApiMutation();
  const { t } = useLanguage();

  const handleSearch = async () => {
    if (!complaintNumber.trim()) {
      setError('Please enter a complaint number');
      return;
    }

    try {
      setError('');
      const response = await mutate(`/grievances/track/${complaintNumber}`, {}, 'GET');
      
      if (response.success) {
        setGrievanceDetails(response.data);
      } else {
        setError('Grievance not found. Please check the complaint number.');
        setGrievanceDetails(null);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch grievance details');
      setGrievanceDetails(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-orange-100 text-orange-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-gray-100 text-gray-800';
      case 'medium': return 'bg-blue-100 text-blue-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCategory = (category: string) => {
    return category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted': return <ClockIcon className="h-5 w-5 text-blue-600" />;
      case 'under_review': return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600" />;
      case 'in_progress': return <ClockIcon className="h-5 w-5 text-orange-600" />;
      case 'resolved': return <CheckCircleIcon className="h-5 w-5 text-green-600" />;
      case 'closed': return <CheckCircleIcon className="h-5 w-5 text-gray-600" />;
      default: return <ClockIcon className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Track Your Grievance</h1>
          <p className="mt-2 text-gray-600">
            Enter your complaint number to check the status and progress
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="max-w-md mx-auto">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Complaint Number
            </label>
            <div className="flex space-x-3">
              <div className="flex-1">
                <input
                  type="text"
                  value={complaintNumber}
                  onChange={(e) => setComplaintNumber(e.target.value.toUpperCase())}
                  placeholder="Enter complaint number (e.g., SEV2024000001)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <MagnifyingGlassIcon className="h-5 w-5" />
                )}
              </button>
            </div>
            {error && (
              <p className="mt-2 text-sm text-red-600">{error}</p>
            )}
          </div>
        </div>

        {/* Grievance Details */}
        {grievanceDetails && (
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Grievance Details</h2>
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(grievanceDetails.status)}`}>
                    {getStatusIcon(grievanceDetails.status)}
                    <span className="ml-2">{grievanceDetails.status.replace(/_/g, ' ').toUpperCase()}</span>
                  </span>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(grievanceDetails.priority)}`}>
                    {grievanceDetails.priority.toUpperCase()} PRIORITY
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {grievanceDetails.title}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {grievanceDetails.description}
                  </p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <DocumentTextIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-500">Category:</span>
                      <span className="ml-2 font-medium">{formatCategory(grievanceDetails.category)}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPinIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-500">Location:</span>
                      <span className="ml-2">{grievanceDetails.city}, {grievanceDetails.district}, {grievanceDetails.state}</span>
                    </div>
                    {grievanceDetails.department_name && (
                      <div className="flex items-center">
                        <UserIcon className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-gray-500">Assigned to:</span>
                        <span className="ml-2 font-medium">{grievanceDetails.department_name}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">Timeline</h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-500">Created:</span>
                        <span className="ml-2">{formatDate(grievanceDetails.created_at)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Last Updated:</span>
                        <span className="ml-2">{formatDate(grievanceDetails.updated_at)}</span>
                      </div>
                    </div>
                  </div>

                  {/* AI Analysis */}
                  {grievanceDetails.ai_predicted_category && (
                    <div className="mt-4 bg-blue-50 rounded-lg p-4">
                      <h4 className="font-medium text-blue-900 mb-2">AI Analysis</h4>
                      <div className="space-y-1 text-sm">
                        <div>
                          <span className="text-blue-700">Predicted Category:</span>
                          <span className="ml-2 font-medium">{formatCategory(grievanceDetails.ai_predicted_category)}</span>
                        </div>
                        {grievanceDetails.ai_confidence_score && (
                          <div>
                            <span className="text-blue-700">Confidence:</span>
                            <span className="ml-2">{Math.round(grievanceDetails.ai_confidence_score * 100)}%</span>
                          </div>
                        )}
                        {grievanceDetails.emotion_analysis?.urgency_score > 0 && (
                          <div>
                            <span className="text-blue-700">Urgency Score:</span>
                            <span className="ml-2 font-medium text-red-600">{grievanceDetails.emotion_analysis.urgency_score}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Status History */}
            {grievanceDetails.status_history && grievanceDetails.status_history.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Status History</h2>
                <div className="space-y-4">
                  {grievanceDetails.status_history.map((history, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        {getStatusIcon(history.status)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900">
                            {history.status.replace(/_/g, ' ').toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatDate(history.updated_at)}
                          </span>
                        </div>
                        {history.comments && (
                          <p className="mt-1 text-sm text-gray-600">{history.comments}</p>
                        )}
                        <p className="text-xs text-gray-500">Updated by: {history.updated_by}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Help Section */}
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-lg font-medium text-blue-900 mb-2">Need Help?</h3>
              <p className="text-blue-700 mb-4">
                If you have questions about your grievance or need additional support, contact us.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button className="inline-flex items-center px-4 py-2 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-white hover:bg-blue-50">
                  Contact Support
                </button>
                <button className="inline-flex items-center px-4 py-2 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-white hover:bg-blue-50">
                  View FAQ
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        {!grievanceDetails && !error && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">How to Track Your Grievance</h2>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">1</span>
                <p>Enter your complaint number in the search box above</p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">2</span>
                <p>Your complaint number starts with "SEV" followed by the year and a 6-digit number</p>
              </div>
              <div className="flex items-start space-x-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">3</span>
                <p>View detailed status, timeline, and any updates from the assigned department</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackGrievancePage;