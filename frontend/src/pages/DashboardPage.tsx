import React from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useApi } from '../hooks/useApi';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  // Fetch user's grievances
  const { data: grievancesData, loading: grievancesLoading, refetch: refetchGrievances } = useApi('/api/grievances?limit=5');
  
  // Only fetch stats for officers and admins
  const shouldFetchStats = user?.role === 'officer' || user?.role === 'admin';
  const { data: statsData, loading: statsLoading, refetch: refetchStats } = useApi(
    shouldFetchStats ? '/api/grievances/stats/overview' : null
  );

  // Refetch data when component mounts (in case user just submitted a grievance)
  React.useEffect(() => {
    const shouldRefresh = sessionStorage.getItem('refreshGrievances');
    if (shouldRefresh) {
      sessionStorage.removeItem('refreshGrievances');
      refetchGrievances();
      if (shouldFetchStats && refetchStats) {
        refetchStats();
      }
    }
  }, [refetchGrievances, refetchStats, shouldFetchStats]);

  const stats = (statsData as any)?.overview || {
    total: 0,
    submitted: 0,
    inProgress: 0,
    resolved: 0,
    highPriority: 0
  };

  const recentGrievances = (grievancesData as any)?.grievances || [];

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
      month: 'short',
      day: 'numeric'
    });
  };

  if (grievancesLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.fullName}
          </h1>
          <p className="mt-2 text-gray-600">
            Manage your grievances and track their progress
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link
            to="/submit-grievance"
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <PlusIcon className="h-8 w-8 text-blue-600 group-hover:text-blue-700" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900 group-hover:text-blue-700">
                  Submit New Grievance
                </h3>
                <p className="text-sm text-gray-500">
                  Report a new issue or complaint
                </p>
              </div>
            </div>
          </Link>

          <Link
            to="/track"
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow group"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <MagnifyingGlassIcon className="h-8 w-8 text-green-600 group-hover:text-green-700" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900 group-hover:text-green-700">
                  Track Complaint
                </h3>
                <p className="text-sm text-gray-500">
                  Check status of any complaint
                </p>
              </div>
            </div>
          </Link>

          {(user?.role === 'officer' || user?.role === 'admin') && (
            <Link
              to="/analytics"
              className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow group"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-8 w-8 text-purple-600 group-hover:text-purple-700" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900 group-hover:text-purple-700">
                    View Analytics
                  </h3>
                  <p className="text-sm text-gray-500">
                    Department performance metrics
                  </p>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold text-sm">{stats.totalGrievances || stats.total}</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Grievances</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalGrievances || stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">In Progress</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.inProgress || stats.in_progress}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Resolved</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.resolved}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">High Priority</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.highPriority || stats.high_priority}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <span className="text-gray-600 font-semibold text-sm">{stats.submitted}</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Submitted</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.submitted}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Grievances */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900">Recent Grievances</h2>
              <Link
                to="/grievances"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View all
              </Link>
            </div>
          </div>

          <div className="divide-y divide-gray-200">
            {recentGrievances.map((grievance: any) => (
              <div key={grievance.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {grievance.complaint_number}
                      </p>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(grievance.status)}`}>
                        {t(`status.${grievance.status}`)}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(grievance.priority)}`}>
                        {t(`priority.${grievance.priority}`)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-900">{grievance.title}</p>
                    <div className="mt-1 flex items-center space-x-4 text-xs text-gray-500">
                      <span>{grievance.department_name || 'Unassigned'}</span>
                      <span>•</span>
                      <span>{formatDate(grievance.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <Link
                      to={`/grievance/${grievance.id}`}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {recentGrievances.length === 0 && (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-500">No grievances found</p>
              <Link
                to="/submit-grievance"
                className="mt-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                Submit your first grievance
              </Link>
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-medium text-blue-900 mb-2">Need Help?</h3>
          <p className="text-blue-700 mb-4">
            Learn how to use SevaPath effectively or get support for your grievances.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/help"
              className="inline-flex items-center px-4 py-2 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-white hover:bg-blue-50"
            >
              Help Center
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center px-4 py-2 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-white hover:bg-blue-50"
            >
              Contact Support
            </Link>
            <Link
              to="/faq"
              className="inline-flex items-center px-4 py-2 border border-blue-300 rounded-md text-sm font-medium text-blue-700 bg-white hover:bg-blue-50"
            >
              FAQ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;