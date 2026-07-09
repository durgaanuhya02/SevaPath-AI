import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeftIcon,
  CalendarIcon,
  MapPinIcon,
  UserIcon,
  BuildingOfficeIcon,
  DocumentIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

import { useApi } from '../hooks/useApi';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const GrievanceDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: grievanceData, loading, error } = useApi(`/api/grievances/${id}`);
  const grievance = (grievanceData as any) || {};
  const { data: updatesData } = useApi(`/api/grievances/${id}/updates`);
  const updates = (updatesData as any) || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading grievance details..." />
      </div>
    );
  }

  if (error || !grievance) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Grievance Not Found</h2>
          <p className="text-gray-600 mb-4">{error || 'The requested grievance could not be found.'}</p>
          <Link
            to="/dashboard"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'under_review': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
      case 'closed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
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
    return category.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' & ');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-1" />
            Back to Dashboard
          </Link>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {grievance.complaint_number}
              </h1>
              <p className="text-lg text-gray-600 mt-1">
                {grievance.title}
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(grievance.status)}`}>
                {grievance.status.replace('_', ' ').toUpperCase()}
              </span>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(grievance.priority)}`}>
                {grievance.priority.toUpperCase()} PRIORITY
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{grievance.description}</p>
            </div>

            {/* AI Analysis */}
            {grievance.aiProcessing && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Analysis</h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Predicted Category:</span>
                    <span className="text-sm text-gray-900">{formatCategory(grievance.aiProcessing.predicted_category)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Confidence:</span>
                    <span className="text-sm text-gray-900">{(grievance.aiProcessing.category_confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Predicted Priority:</span>
                    <span className="text-sm text-gray-900">{grievance.aiProcessing.predicted_priority.toUpperCase()}</span>
                  </div>
                  {grievance.aiProcessing.explanation && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-md">
                      <p className="text-sm text-blue-700">{grievance.aiProcessing.explanation}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Attachments */}
            {grievance.attachments && grievance.attachments.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Attachments</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {grievance.attachments.map((attachment: any, index: number) => (
                    <div key={index} className="flex items-center p-3 border border-gray-200 rounded-lg">
                      <DocumentIcon className="h-8 w-8 text-gray-400 mr-3" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {attachment.file_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {attachment.file_type} • {(attachment.file_size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <button className="ml-2 text-blue-600 hover:text-blue-700 text-sm font-medium">
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Updates Timeline */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Updates & Timeline</h2>
              
              {updates && updates.length > 0 ? (
                <div className="flow-root">
                  <ul className="-mb-8">
                    {updates.map((update: any, index: number) => (
                      <li key={update.id}>
                        <div className="relative pb-8">
                          {index !== updates.length - 1 && (
                            <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" />
                          )}
                          <div className="relative flex space-x-3">
                            <div>
                              <span className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center ring-8 ring-white">
                                <ChatBubbleLeftRightIcon className="h-4 w-4 text-white" />
                              </span>
                            </div>
                            <div className="min-w-0 flex-1 pt-1.5">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-gray-900">
                                  Status changed to: {update.new_status.replace('_', ' ').toUpperCase()}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {formatDate(update.created_at)}
                                </p>
                              </div>
                              {update.comment && (
                                <p className="mt-1 text-sm text-gray-600">{update.comment}</p>
                              )}
                              <p className="mt-1 text-xs text-gray-500">
                                Updated by: {update.updated_by_name} ({update.updated_by_role})
                              </p>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No updates available</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Submitted</p>
                    <p className="text-sm text-gray-900">{formatDate(grievance.created_at)}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <UserIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Citizen</p>
                    <p className="text-sm text-gray-900">{grievance.citizen_name}</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Category</p>
                    <p className="text-sm text-gray-900">{formatCategory(grievance.category)}</p>
                  </div>
                </div>

                {grievance.sla_deadline && (
                  <div className="flex items-center">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">SLA Deadline</p>
                      <p className="text-sm text-gray-900">{formatDate(grievance.sla_deadline)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Location Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Location</h3>
              <div className="space-y-3">
                <div className="flex items-start">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-900">
                      {grievance.city && `${grievance.city}, `}
                      {grievance.district}, {grievance.state}
                    </p>
                    <p className="text-sm text-gray-500">Pincode: {grievance.pincode}</p>
                    {grievance.address && (
                      <p className="text-sm text-gray-600 mt-1">{grievance.address}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Department Information */}
            {grievance.department_name && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Assigned Department</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{grievance.department_name}</p>
                    <p className="text-sm text-gray-500">{grievance.department_code}</p>
                  </div>
                  
                  {grievance.officer_name && (
                    <div>
                      <p className="text-sm font-medium text-gray-500">Assigned Officer</p>
                      <p className="text-sm text-gray-900">{grievance.officer_name}</p>
                    </div>
                  )}

                  {grievance.department_email && (
                    <div>
                      <p className="text-sm font-medium text-gray-500">Contact</p>
                      <p className="text-sm text-gray-900">{grievance.department_email}</p>
                      {grievance.department_phone && (
                        <p className="text-sm text-gray-900">{grievance.department_phone}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
              <div className="space-y-3">
                <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium">
                  Print Details
                </button>
                
                {grievance.status === 'resolved' && (
                  <button className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm font-medium">
                    Provide Feedback
                  </button>
                )}
                
                <button className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 text-sm font-medium">
                  Share Complaint
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GrievanceDetailsPage;