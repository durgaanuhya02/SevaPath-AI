import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import toast from 'react-hot-toast';

const TrackComplaintForm: React.FC = () => {
  const [complaintNumber, setComplaintNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!complaintNumber.trim()) {
      toast.error('Please enter a complaint number');
      return;
    }

    // Validate complaint number format (SEV2024XXXXXX)
    const complaintRegex = /^SEV\d{4}\d{6}$/;
    if (!complaintRegex.test(complaintNumber.trim())) {
      toast.error('Invalid complaint number format. Example: SEV2024000001');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.get(`/grievances/search/${complaintNumber.trim()}`);
      
      if (response.data.success) {
        // Navigate to grievance details or show modal with basic info
        const grievance = response.data.data;
        
        // For public tracking, show limited information
        navigate('/track', { 
          state: { 
            grievance: {
              id: grievance.id,
              complaintNumber: grievance.complaint_number,
              title: grievance.title,
              status: grievance.status,
              priority: grievance.priority,
              category: grievance.category,
              createdAt: grievance.created_at,
              departmentName: grievance.department_name,
            }
          } 
        });
      }
    } catch (error: any) {
      if (error.response?.status === 404) {
        toast.error('Complaint not found. Please check the complaint number.');
      } else {
        toast.error('Failed to track complaint. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label htmlFor="complaintNumber" className="sr-only">
            Complaint Number
          </label>
          <input
            type="text"
            id="complaintNumber"
            value={complaintNumber}
            onChange={(e) => setComplaintNumber(e.target.value.toUpperCase())}
            placeholder="Enter complaint number (e.g., SEV2024000001)"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            maxLength={13}
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {loading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            <>
              <MagnifyingGlassIcon className="h-5 w-5 mr-2" />
              Track
            </>
          )}
        </button>
      </div>
      
      <p className="mt-2 text-sm text-gray-600">
        Enter your complaint number to track the current status and updates
      </p>
    </form>
  );
};

export default TrackComplaintForm;