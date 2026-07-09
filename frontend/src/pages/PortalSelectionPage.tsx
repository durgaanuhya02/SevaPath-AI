import React from 'react';
import { Link } from 'react-router-dom';
import {
  UserIcon,
  ShieldCheckIcon,
  CogIcon,
  ArrowRightIcon,
  IdentificationIcon,
  DocumentCheckIcon,
  GlobeAltIcon,
  ArrowRightOnRectangleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';

const PortalSelectionPage: React.FC = () => {
  const { user, logout } = useAuth();
  
  const portals = [
    {
      id: 'citizen',
      title: 'Citizen Portal',
      subtitle: 'नागरिक पोर्टल',
      description: 'Submit and track your grievances. Requires Aadhaar verification for Indian citizens.',
      icon: UserIcon,
      color: 'bg-blue-600 hover:bg-blue-700',
      borderColor: 'border-blue-200',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      link: '/citizen-login',
      requirements: [
        'Valid Aadhaar Card',
        'Indian Citizenship',
        'Mobile Number linked to Aadhaar',
        'Email Address'
      ]
    },
    {
      id: 'officer',
      title: 'Officer Portal',
      subtitle: 'अधिकारी पोर्टल',
      description: 'Government officers can manage and resolve citizen grievances.',
      icon: ShieldCheckIcon,
      color: 'bg-green-600 hover:bg-green-700',
      borderColor: 'border-green-200',
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      link: '/officer-login',
      requirements: [
        'Government Employee ID',
        'Department Authorization',
        'Official Email Address',
        'Verified Government Account'
      ]
    },
    {
      id: 'admin',
      title: 'Admin Portal',
      subtitle: 'प्रशासक पोर्टल',
      description: 'System administrators can manage the entire grievance system.',
      icon: CogIcon,
      color: 'bg-purple-600 hover:bg-purple-700',
      borderColor: 'border-purple-200',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
      link: '/admin-login',
      requirements: [
        'Administrative Privileges',
        'System Access Authorization',
        'Multi-factor Authentication',
        'Security Clearance'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-orange-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img 
                src="/emblem-india.svg" 
                alt="Government of India" 
                className="h-12 w-12"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SevaPath</h1>
                <p className="text-sm text-gray-600">Government of India | भारत सरकार</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Digital India Initiative</p>
                <p className="text-xs text-gray-500">डिजिटल इंडिया पहल</p>
              </div>
              {user && (
                <button
                  onClick={logout}
                  className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  <ArrowRightOnRectangleIcon className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Government Notifications Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-center space-x-4">
            <GlobeAltIcon className="h-5 w-5 animate-pulse" />
            <div className="text-center">
              <p className="text-sm font-medium">
                🚨 Latest: PM-KISAN Scheme Registration Open | Ayushman Bharat Health Cards Available | 
                Digital Ration Card Updates | Pradhan Mantri Awas Yojana Applications
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Title Section */}
        <div className="text-center mb-12">
          {user && (
            <div className="mb-6 bg-orange-100 border-2 border-orange-300 rounded-lg p-4 max-w-4xl mx-auto">
              <div className="flex items-center justify-center space-x-4">
                <ExclamationTriangleIcon className="h-6 w-6 text-orange-600" />
                <div className="text-center">
                  <p className="text-orange-800 font-semibold">
                    You are currently logged in as <strong>{user.fullName}</strong> ({user.role})
                  </p>
                  <button
                    onClick={logout}
                    className="mt-2 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                  >
                    Logout to Switch Accounts
                  </button>
                </div>
              </div>
            </div>
          )}
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Welcome to SevaPath
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            AI-Powered Citizen Grievance Redressal System
          </p>
          <p className="text-lg text-gray-500 mb-8">
            एआई-संचालित नागरिक शिकायत निवारण प्रणाली
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <IdentificationIcon className="h-5 w-5 text-blue-600" />
              <span className="text-blue-800 font-semibold">
                {user ? `Welcome back, ${user.fullName}!` : 'Secure Access Portal'}
              </span>
            </div>
            <p className="text-blue-700 text-sm">
              {user ? (
                <>
                  You are currently logged in as {user.role}. Click logout above to access a different portal, 
                  or continue to your dashboard.
                </>
              ) : (
                <>
                  Please select your portal type below. All portals require proper identification and verification 
                  as per Government of India security protocols.
                </>
              )}
            </p>
          </div>
        </div>

        {/* Portal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {portals.map((portal) => (
            <div
              key={portal.id}
              className={`bg-white rounded-xl shadow-lg border-2 ${portal.borderColor} hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
            >
              <div className="p-8">
                {/* Icon */}
                <div className="flex justify-center mb-6">
                  <div className={`p-4 rounded-full ${portal.iconBg}`}>
                    <portal.icon className={`h-12 w-12 ${portal.iconColor}`} />
                  </div>
                </div>

                {/* Title */}
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {portal.title}
                  </h3>
                  <p className="text-lg text-gray-600 mb-4">
                    {portal.subtitle}
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    {portal.description}
                  </p>
                </div>

                {/* Requirements */}
                <div className="mb-8">
                  <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <DocumentCheckIcon className="h-4 w-4 mr-2" />
                    Requirements:
                  </h4>
                  <ul className="space-y-2">
                    {portal.requirements.map((req, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-center">
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-3"></div>
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Button */}
                <Link
                  to={user && user.role === portal.id ? 
                      (portal.id === 'citizen' ? '/dashboard' : 
                       portal.id === 'officer' ? '/officer-dashboard' : 
                       '/admin-dashboard') : 
                      portal.link}
                  className={`w-full ${portal.color} text-white py-4 px-6 rounded-lg font-semibold text-center transition-colors flex items-center justify-center group`}
                >
                  {user && user.role === portal.id ? 
                    `Continue to ${portal.title}` : 
                    `Access ${portal.title}`}
                  <ArrowRightIcon className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Government Schemes Notifications */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Latest Government Schemes & Updates
            </h2>
            <p className="text-gray-600">नवीनतम सरकारी योजनाएं और अपडेट</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">PM-KISAN Scheme</h3>
              <p className="text-sm text-blue-800">₹6000 annual income support for farmers. Apply now!</p>
              <div className="mt-2 text-xs text-blue-600">Last Date: 31st March 2026</div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <h3 className="font-semibold text-green-900 mb-2">Ayushman Bharat</h3>
              <p className="text-sm text-green-800">Free health insurance up to ₹5 lakh per family.</p>
              <div className="mt-2 text-xs text-green-600">Registration Open</div>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
              <h3 className="font-semibold text-orange-900 mb-2">PM Awas Yojana</h3>
              <p className="text-sm text-orange-800">Housing for all - subsidized home loans available.</p>
              <div className="mt-2 text-xs text-orange-600">Apply Online</div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <h3 className="font-semibold text-purple-900 mb-2">Digital India</h3>
              <p className="text-sm text-purple-800">Digital literacy programs and e-governance services.</p>
              <div className="mt-2 text-xs text-purple-600">Ongoing Initiative</div>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/government-schemes"
              className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
            >
              View All Government Schemes
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center">
          <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <p className="text-sm text-gray-600 mb-2">
              <strong>Security Notice:</strong> This is an official Government of India portal. 
              All access is monitored and logged for security purposes.
            </p>
            <p className="text-xs text-gray-500">
              For technical support, call: 1800-XXX-XXXX | Email: support@sevapath.gov.in
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortalSelectionPage;