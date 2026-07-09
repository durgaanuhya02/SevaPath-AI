import React from 'react';
import { Link } from 'react-router-dom';
import { 
  MegaphoneIcon, 
  ShieldCheckIcon, 
  ClockIcon, 
  ChartBarIcon,
  UserGroupIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '../contexts/AuthContext';
import TrackComplaintForm from '../components/Forms/TrackComplaintForm';

const HomePage: React.FC = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: MegaphoneIcon,
      title: 'Easy Complaint Submission',
      description: 'Submit your grievances with a simple, user-friendly form. Upload photos and provide location details.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'AI-Powered Classification',
      description: 'Our AI automatically categorizes and prioritizes your complaint for faster resolution.',
    },
    {
      icon: ClockIcon,
      title: 'Real-time Tracking',
      description: 'Track your complaint status in real-time with detailed timeline and updates.',
    },
    {
      icon: ChartBarIcon,
      title: 'Transparent Analytics',
      description: 'View department performance metrics and resolution statistics.',
    },
    {
      icon: UserGroupIcon,
      title: 'Multi-Department Support',
      description: 'Covers all major government departments - PWD, BWSSB, BESCOM, BBMP, and more.',
    },
    {
      icon: DocumentTextIcon,
      title: 'Digital India Compliant',
      description: 'Built following Digital India principles with multilingual support.',
    },
  ];

  const categories = [
    {
      name: 'Roads & Transport',
      description: 'Potholes, traffic signals, public transport issues',
      icon: '🛣️',
      color: 'bg-blue-100 text-blue-800',
    },
    {
      name: 'Water Supply',
      description: 'Water shortage, quality issues, pipeline problems',
      icon: '💧',
      color: 'bg-cyan-100 text-cyan-800',
    },
    {
      name: 'Electricity',
      description: 'Power outages, billing issues, electrical problems',
      icon: '⚡',
      color: 'bg-yellow-100 text-yellow-800',
    },
    {
      name: 'Sanitation & Waste',
      description: 'Garbage collection, drainage, cleanliness',
      icon: '🗑️',
      color: 'bg-green-100 text-green-800',
    },
    {
      name: 'Public Health',
      description: 'Healthcare facilities, medical services',
      icon: '🏥',
      color: 'bg-red-100 text-red-800',
    },
    {
      name: 'Municipal Services',
      description: 'Building permits, certificates, civic services',
      icon: '🏛️',
      color: 'bg-purple-100 text-purple-800',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <img 
                src="/images/government-logo.png" 
                alt="Government of India" 
                className="h-16 w-auto"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              SevaPath
            </h1>
            <p className="text-xl md:text-2xl mb-4 text-blue-100">
              A Clear Path to Public Service
            </p>
            <p className="text-lg mb-8 text-blue-200 max-w-3xl mx-auto">
              AI-enabled Citizen Grievance Redressal System for transparent, 
              efficient, and accountable governance across India.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link
                  to="/submit-grievance"
                  className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                >
                  Submit New Complaint
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                >
                  Lodge a Complaint
                </Link>
              )}
              
              <Link
                to="#track-complaint"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
              >
                Track Complaint
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Track Complaint Section */}
      <section id="track-complaint" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Track Your Complaint
            </h2>
            <p className="text-lg text-gray-600">
              Enter your complaint number to check the current status
            </p>
          </div>
          
          <div className="max-w-md mx-auto">
            <TrackComplaintForm />
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Grievance Categories
            </h2>
            <p className="text-lg text-gray-600">
              We handle complaints across all major government departments
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category, index) => (
              <div
                key={index}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center mb-4">
                  <span className="text-3xl mr-3">{category.icon}</span>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {category.name}
                  </h3>
                </div>
                <p className="text-gray-600 mb-4">{category.description}</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${category.color}`}>
                  Government Service
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose SevaPath?
            </h2>
            <p className="text-lg text-gray-600">
              Modern technology meets efficient governance
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center mb-4">
                  <feature.icon className="h-8 w-8 text-blue-600 mr-3" />
                  <h3 className="text-xl font-semibold text-gray-900">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              Making a Difference
            </h2>
            <p className="text-lg text-blue-200">
              Real impact through digital governance
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">10,000+</div>
              <div className="text-blue-200">Complaints Resolved</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24hrs</div>
              <div className="text-blue-200">Average Response Time</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">95%</div>
              <div className="text-blue-200">Citizen Satisfaction</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">50+</div>
              <div className="text-blue-200">Government Departments</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Submit Your Complaint?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of citizens who have found their voice through SevaPath
          </p>
          
          {user ? (
            <Link
              to="/submit-grievance"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block"
            >
              Submit Complaint Now
            </Link>
          ) : (
            <div className="space-x-4">
              <Link
                to="/register"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block"
              >
                Register Now
              </Link>
              <Link
                to="/login"
                className="border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-600 hover:text-white transition-colors inline-block"
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;