import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const governmentLinks = [
    { name: 'MyGov.in', href: 'https://www.mygov.in', external: true },
    { name: 'India.gov.in', href: 'https://www.india.gov.in', external: true },
    { name: 'Digital India', href: 'https://digitalindia.gov.in', external: true },
    { name: 'CPGRAMS', href: 'https://pgportal.gov.in', external: true },
  ];

  const quickLinks = [
    { name: 'About Portal', href: '/about' },
    { name: 'Government Schemes', href: '/government-schemes' },
    { name: 'How it Works', href: '/how-it-works' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Contact Us', href: '/contact' },
    { name: 'Feedback', href: '/feedback' },
  ];

  const legalLinks = [
    { name: 'Privacy Policy', href: '/privacy-policy' },
    { name: 'Terms of Service', href: '/terms-of-service' },
    { name: 'Accessibility', href: '/accessibility' },
    { name: 'RTI', href: '/rti' },
    { name: 'Sitemap', href: '/sitemap' },
  ];

  const supportInfo = [
    { label: 'Helpline', value: '1800-XXX-XXXX', type: 'phone' },
    { label: 'Email', value: 'support@sevapath.gov.in', type: 'email' },
    { label: 'SMS', value: 'Send SMS to 56767', type: 'text' },
    { label: 'Office Hours', value: 'Mon-Fri: 9:00 AM - 6:00 PM', type: 'text' },
  ];

  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About Section */}
          <div className="col-span-1 lg:col-span-1">
            <div className="flex items-center mb-4">
              <img 
                src="/emblem-india.svg" 
                alt="Government of India" 
                className="h-10 w-10 mr-3"
              />
              <div>
                <h3 className="text-lg font-bold">SevaPath</h3>
                <p className="text-sm text-gray-400">सेवापथ - नागरिक शिकायत पोर्टल</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              An AI-powered grievance redressal system designed to serve citizens efficiently 
              and transparently under the Digital India initiative.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white">
                <span className="sr-only">Facebook</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M20 10C20 4.477 15.523 0 10 0S0 4.477 0 10c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V10h2.54V7.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V10h2.773l-.443 2.89h-2.33v6.988C16.343 19.128 20 14.991 20 10z" clipRule="evenodd" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <span className="sr-only">Twitter</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M6.29 18.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0020 3.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.073 4.073 0 01.8 7.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 010 16.407a11.616 11.616 0 006.29 1.84" />
                </svg>
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <span className="sr-only">YouTube</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2 10C2 5.58172 5.58172 2 10 2C14.4183 2 18 5.58172 18 10C18 14.4183 14.4183 18 10 18C5.58172 18 2 14.4183 2 10ZM10 4C6.68629 4 4 6.68629 4 10C4 13.3137 6.68629 16 10 16C13.3137 16 16 13.3137 16 10C16 6.68629 13.3137 4 10 4Z" clipRule="evenodd" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-gray-400 hover:text-white text-sm transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Government Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              Government Portals
            </h3>
            <ul className="space-y-2">
              {governmentLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    target={link.external ? '_blank' : '_self'}
                    rel={link.external ? 'noopener noreferrer' : ''}
                    className="text-gray-400 hover:text-white text-sm transition-colors flex items-center"
                  >
                    {link.name}
                    {link.external && (
                      <svg className="h-3 w-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Information */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              Support & Contact
            </h3>
            <ul className="space-y-2">
              {supportInfo.map((info) => (
                <li key={info.label} className="text-sm">
                  <span className="text-gray-400">{info.label}:</span>
                  <div className="text-white">
                    {info.type === 'phone' ? (
                      <a href={`tel:${info.value}`} className="hover:text-orange-400">
                        {info.value}
                      </a>
                    ) : info.type === 'email' ? (
                      <a href={`mailto:${info.value}`} className="hover:text-orange-400">
                        {info.value}
                      </a>
                    ) : (
                      info.value
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Statistics Section */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-orange-400">50,000+</div>
              <div className="text-sm text-gray-400">Grievances Resolved</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-400">95%</div>
              <div className="text-sm text-gray-400">Satisfaction Rate</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-400">24/7</div>
              <div className="text-sm text-gray-400">Support Available</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-400">100+</div>
              <div className="text-sm text-gray-400">Departments Connected</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex flex-wrap justify-center md:justify-start space-x-6 text-sm text-gray-400">
              {legalLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className="hover:text-white transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
            <div className="mt-4 md:mt-0 text-center md:text-right">
              <p className="text-sm text-gray-400">
                © {currentYear} SevaPath. All rights reserved. | Government of India
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Powered by Digital India Initiative | Version 1.0.0
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Accessibility Statement */}
      <div className="bg-gray-800 border-t border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-center text-xs text-gray-400">
            <span className="mr-2">♿</span>
            <span>This website is designed to be accessible to all users and complies with WCAG 2.1 AA standards.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;