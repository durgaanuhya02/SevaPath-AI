import React from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentTextIcon,
  ClockIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  UserGroupIcon,
  GlobeAltIcon,
  PhoneIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '../contexts/AuthContext';

const LandingPage: React.FC = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: DocumentTextIcon,
      title: 'Easy Grievance Submission',
      description: 'Submit your complaints online with simple forms, file attachments, and location mapping.',
      color: 'text-blue-600'
    },
    {
      icon: ClockIcon,
      title: 'Real-time Tracking',
      description: 'Track your complaint status 24/7 with SMS and email notifications at every step.',
      color: 'text-green-600'
    },
    {
      icon: ShieldCheckIcon,
      title: 'AI-Powered Processing',
      description: 'Advanced AI automatically categorizes and routes complaints to the right department.',
      color: 'text-purple-600'
    },
    {
      icon: ChartBarIcon,
      title: 'Transparent Analytics',
      description: 'View department performance, resolution rates, and citizen satisfaction metrics.',
      color: 'text-orange-600'
    },
    {
      icon: UserGroupIcon,
      title: 'Multi-Language Support',
      description: 'Available in English and 11 Indian regional languages for better accessibility.',
      color: 'text-red-600'
    },
    {
      icon: GlobeAltIcon,
      title: 'Government Compliance',
      description: 'Fully compliant with Digital India guidelines and e-Governance standards.',
      color: 'text-indigo-600'
    }
  ];

  const stats = [
    { label: 'Grievances Resolved', value: '50,000+', icon: DocumentTextIcon },
    { label: 'Citizen Satisfaction', value: '95%', icon: UserGroupIcon },
    { label: 'Average Resolution Time', value: '72 Hours', icon: ClockIcon },
    { label: 'Government Departments', value: '100+', icon: ShieldCheckIcon }
  ];

  const channels = [
    {
      icon: ComputerDesktopIcon,
      title: 'Web Portal',
      description: 'Access SevaPath through any web browser on desktop or laptop',
      link: '/submit-grievance'
    },
    {
      icon: DevicePhoneMobileIcon,
      title: 'Mobile App',
      description: 'Download our mobile app for Android and iOS devices',
      link: '#mobile-app'
    },
    {
      icon: PhoneIcon,
      title: 'Helpline',
      description: 'Call our toll-free number: 1800-XXX-XXXX',
      link: 'tel:1800XXXXXXX'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="flex items-center space-x-4">
                <img src="/emblem-india.svg" alt="Government of India" className="h-16 w-16" />
                <div className="text-left">
                  <h1 className="text-4xl md:text-6xl font-bold mb-2">SevaPath</h1>
                  <p className="text-xl md:text-2xl text-blue-200">सेवापथ - नागरिक शिकायत पोर्टल</p>
                </div>
              </div>
            </div>
            
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed">
              AI-powered Citizen Grievance Redressal System for transparent, efficient, 
              and accountable public service delivery across India.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link
                  to={user.role === 'citizen' ? '/submit-grievance' : `/${user.role}-dashboard`}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors flex items-center justify-center"
                >
                  {user.role === 'citizen' ? 'Submit Grievance' : 'Go to Dashboard'}
                  <ArrowRightIcon className="ml-2 h-5 w-5" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
                  >
                    Register as Citizen
                  </Link>
                  <Link
                    to="/login"
                    className="bg-transparent border-2 border-white hover:bg-white hover:text-blue-900 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
                  >
                    Officer Login
                  </Link>
                </>
              )}
            </div>
            
            <div className="mt-12 text-sm text-blue-200">
              <p>🇮🇳 A Digital India Initiative | Government of India</p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <stat.icon className="h-8 w-8 text-blue-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose SevaPath?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience the future of citizen-government interaction with our advanced, 
              transparent, and efficient grievance redressal system.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center mb-4">
                  <div className={`p-3 rounded-lg bg-gray-100 ${feature.color}`}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 ml-4">{feature.title}</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How SevaPath Works
            </h2>
            <p className="text-xl text-gray-600">
              Simple, transparent, and efficient - from submission to resolution
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">1</div>
              <h3 className="text-lg font-semibold mb-2">Submit Complaint</h3>
              <p className="text-gray-600">Fill out the online form with your grievance details and supporting documents</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">2</div>
              <h3 className="text-lg font-semibold mb-2">AI Processing</h3>
              <p className="text-gray-600">Our AI system automatically categorizes and routes your complaint to the right department</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">3</div>
              <h3 className="text-lg font-semibold mb-2">Department Action</h3>
              <p className="text-gray-600">Assigned officers review and take necessary action with regular status updates</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">4</div>
              <h3 className="text-lg font-semibold mb-2">Resolution & Feedback</h3>
              <p className="text-gray-600">Get notified when resolved and provide feedback to improve our services</p>
            </div>
          </div>
        </div>
      </section>

      {/* Access Channels Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Multiple Ways to Access SevaPath
            </h2>
            <p className="text-xl text-gray-600">
              Choose the most convenient way to submit and track your grievances
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {channels.map((channel, index) => (
              <div key={index} className="bg-white p-8 rounded-xl shadow-sm text-center hover:shadow-md transition-shadow">
                <div className="flex justify-center mb-6">
                  <div className="p-4 bg-blue-100 rounded-full">
                    <channel.icon className="h-12 w-12 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{channel.title}</h3>
                <p className="text-gray-600 mb-6">{channel.description}</p>
                <a
                  href={channel.link}
                  className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
                >
                  Access Now
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Make Your Voice Heard?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of citizens who have successfully resolved their grievances through SevaPath. 
            Your feedback helps build a better India.
          </p>
          
          {!user && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
              >
                Get Started Today
              </Link>
              <Link
                to="/about"
                className="bg-transparent border-2 border-white hover:bg-white hover:text-blue-900 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-colors"
              >
                Learn More
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;