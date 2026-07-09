import React, { useState, useEffect } from 'react';
import {
  SpeakerWaveIcon,
  XMarkIcon,
  ArrowRightIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

interface Notification {
  id: string;
  type: 'urgent' | 'info' | 'success' | 'warning';
  title: string;
  message: string;
  link?: string;
  linkText?: string;
  date: string;
  ministry?: string;
}

const NotificationBanner: React.FC = () => {
  const [currentNotification, setCurrentNotification] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const notifications: Notification[] = [
    {
      id: '1',
      type: 'urgent',
      title: 'PM-KISAN Scheme Registration',
      message: 'Last date for PM-KISAN 16th installment registration is 31st March 2026. Apply now for ₹2000 benefit.',
      link: 'https://pmkisan.gov.in',
      linkText: 'Apply Now',
      date: '2026-01-04',
      ministry: 'Ministry of Agriculture'
    },
    {
      id: '2',
      type: 'info',
      title: 'Ayushman Bharat Health Cards',
      message: 'Free health insurance up to ₹5 lakh per family. Get your Ayushman Bharat card today.',
      link: 'https://pmjay.gov.in',
      linkText: 'Get Card',
      date: '2026-01-03',
      ministry: 'Ministry of Health'
    },
    {
      id: '3',
      type: 'success',
      title: 'Digital Ration Card Update',
      message: 'Digital ration cards now available in all states. Link your Aadhaar for seamless access.',
      link: 'https://nfsa.gov.in',
      linkText: 'Update Now',
      date: '2026-01-02',
      ministry: 'Ministry of Consumer Affairs'
    },
    {
      id: '4',
      type: 'warning',
      title: 'Pradhan Mantri Awas Yojana',
      message: 'Housing subsidy applications closing soon. Apply for affordable housing loans before deadline.',
      link: 'https://pmaymis.gov.in',
      linkText: 'Apply',
      date: '2026-01-01',
      ministry: 'Ministry of Housing'
    },
    {
      id: '5',
      type: 'info',
      title: 'Skill India Mission',
      message: 'Free skill development courses available. Enhance your skills with government certification.',
      link: 'https://skillindia.gov.in',
      linkText: 'Enroll',
      date: '2025-12-31',
      ministry: 'Ministry of Skill Development'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentNotification((prev) => (prev + 1) % notifications.length);
    }, 5000); // Change notification every 5 seconds

    return () => clearInterval(interval);
  }, [notifications.length]);

  if (!isVisible) return null;

  const notification = notifications[currentNotification];

  const getIcon = (type: string) => {
    switch (type) {
      case 'urgent':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600" />;
      case 'success':
        return <CheckCircleIcon className="h-5 w-5 text-green-600" />;
      default:
        return <InformationCircleIcon className="h-5 w-5 text-blue-600" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'urgent':
        return 'bg-gradient-to-r from-red-500 to-red-600';
      case 'warning':
        return 'bg-gradient-to-r from-yellow-500 to-orange-500';
      case 'success':
        return 'bg-gradient-to-r from-green-500 to-green-600';
      default:
        return 'bg-gradient-to-r from-blue-500 to-blue-600';
    }
  };

  return (
    <div className={`${getBgColor(notification.type)} text-white relative overflow-hidden`}>
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-repeat" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            {/* Animated speaker icon */}
            <div className="flex-shrink-0">
              <SpeakerWaveIcon className="h-6 w-6 animate-pulse" />
            </div>

            {/* Notification content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-3">
                {getIcon(notification.type)}
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-semibold text-sm">{notification.title}</span>
                    {notification.ministry && (
                      <span className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
                        {notification.ministry}
                      </span>
                    )}
                  </div>
                  <p className="text-sm opacity-90">{notification.message}</p>
                </div>
              </div>
            </div>

            {/* Action button */}
            {notification.link && (
              <div className="flex-shrink-0">
                <a
                  href={notification.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105"
                >
                  {notification.linkText || 'Learn More'}
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </a>
              </div>
            )}
          </div>

          {/* Close button */}
          <button
            onClick={() => setIsVisible(false)}
            className="flex-shrink-0 ml-4 p-1 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Progress indicator */}
        <div className="mt-2 flex space-x-1">
          {notifications.map((_, index) => (
            <div
              key={index}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                index === currentNotification ? 'bg-white' : 'bg-white bg-opacity-30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Floating elements for visual appeal */}
      <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4">
        <div className="w-24 h-24 bg-white bg-opacity-5 rounded-full"></div>
      </div>
      <div className="absolute bottom-0 left-0 transform -translate-x-8 translate-y-8">
        <div className="w-32 h-32 bg-white bg-opacity-5 rounded-full"></div>
      </div>
    </div>
  );
};

export default NotificationBanner;