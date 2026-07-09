import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowLeftIcon,
  ArrowTopRightOnSquareIcon,
  CalendarDaysIcon,
  CurrencyRupeeIcon,
  UserGroupIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface Scheme {
  id: string;
  title: string;
  titleHindi: string;
  description: string;
  ministry: string;
  category: string;
  eligibility: string[];
  benefits: string;
  applicationDeadline?: string;
  status: 'active' | 'upcoming' | 'closed';
  officialLink: string;
  budget?: string;
  beneficiaries?: string;
}

const GovernmentSchemesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'agriculture', label: 'Agriculture & Farmers' },
    { value: 'health', label: 'Health & Wellness' },
    { value: 'education', label: 'Education & Skill' },
    { value: 'housing', label: 'Housing & Urban' },
    { value: 'employment', label: 'Employment & Labor' },
    { value: 'social', label: 'Social Welfare' },
    { value: 'finance', label: 'Financial Services' },
    { value: 'rural', label: 'Rural Development' },
    { value: 'women', label: 'Women & Child' }
  ];

  const schemes: Scheme[] = [
    {
      id: '1',
      title: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
      titleHindi: 'प्रधानमंत्री किसान सम्मान निधि',
      description: 'Direct income support of ₹6000 per year to small and marginal farmers',
      ministry: 'Ministry of Agriculture & Farmers Welfare',
      category: 'agriculture',
      eligibility: ['Small and marginal farmers', 'Land holding up to 2 hectares', 'Valid Aadhaar card'],
      benefits: '₹2000 per installment, 3 times a year',
      applicationDeadline: '2026-03-31',
      status: 'active',
      officialLink: 'https://pmkisan.gov.in',
      budget: '₹75,000 Crores',
      beneficiaries: '12+ Crore Farmers'
    },
    {
      id: '2',
      title: 'Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana',
      titleHindi: 'आयुष्मान भारत - प्रधानमंत्री जन आरोग्य योजना',
      description: 'World\'s largest health insurance scheme providing coverage up to ₹5 lakh per family',
      ministry: 'Ministry of Health & Family Welfare',
      category: 'health',
      eligibility: ['Socio-Economic Caste Census (SECC) beneficiaries', 'Rural and urban poor families', 'Valid Aadhaar card'],
      benefits: 'Free treatment up to ₹5 lakh per family per year',
      status: 'active',
      officialLink: 'https://pmjay.gov.in',
      budget: '₹6,400 Crores',
      beneficiaries: '50+ Crore People'
    },
    {
      id: '3',
      title: 'Pradhan Mantri Awas Yojana (Urban)',
      titleHindi: 'प्रधानमंत्री आवास योजना (शहरी)',
      description: 'Affordable housing for urban poor with interest subsidy and direct assistance',
      ministry: 'Ministry of Housing & Urban Affairs',
      category: 'housing',
      eligibility: ['EWS/LIG/MIG categories', 'First-time home buyers', 'Annual income criteria'],
      benefits: 'Interest subsidy up to ₹2.67 lakh, Direct assistance up to ₹1.5 lakh',
      applicationDeadline: '2026-12-31',
      status: 'active',
      officialLink: 'https://pmaymis.gov.in',
      budget: '₹48,000 Crores',
      beneficiaries: '1+ Crore Families'
    },
    {
      id: '4',
      title: 'Pradhan Mantri Mudra Yojana',
      titleHindi: 'प्रधानमंत्री मुद्रा योजना',
      description: 'Collateral-free loans up to ₹10 lakh for micro and small enterprises',
      ministry: 'Ministry of Finance',
      category: 'finance',
      eligibility: ['Non-corporate, non-farm enterprises', 'Manufacturing, trading, services', 'Individual entrepreneurs'],
      benefits: 'Loans: Shishu (up to ₹50K), Kishore (₹50K-₹5L), Tarun (₹5L-₹10L)',
      status: 'active',
      officialLink: 'https://mudra.org.in',
      budget: '₹3,21,000 Crores',
      beneficiaries: '28+ Crore Borrowers'
    },
    {
      id: '5',
      title: 'Mahatma Gandhi National Rural Employment Guarantee Act',
      titleHindi: 'महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी अधिनियम',
      description: 'Guaranteed 100 days of wage employment to rural households',
      ministry: 'Ministry of Rural Development',
      category: 'employment',
      eligibility: ['Rural households', 'Adult members willing to do unskilled work', 'Job card holders'],
      benefits: '100 days guaranteed employment, ₹309 per day (average wage)',
      status: 'active',
      officialLink: 'https://nrega.nic.in',
      budget: '₹73,000 Crores',
      beneficiaries: '13+ Crore Households'
    },
    {
      id: '6',
      title: 'Pradhan Mantri Kaushal Vikas Yojana',
      titleHindi: 'प्रधानमंत्री कौशल विकास योजना',
      description: 'Skill development program for youth with industry-relevant training',
      ministry: 'Ministry of Skill Development & Entrepreneurship',
      category: 'education',
      eligibility: ['Youth aged 15-45 years', 'School/college dropouts', 'Unemployed individuals'],
      benefits: 'Free skill training, ₹8000 monetary reward, Job placement assistance',
      status: 'active',
      officialLink: 'https://skillindia.gov.in',
      budget: '₹12,000 Crores',
      beneficiaries: '1+ Crore Youth'
    },
    {
      id: '7',
      title: 'Pradhan Mantri Matru Vandana Yojana',
      titleHindi: 'प्रधानमंत्री मातृ वंदना योजना',
      description: 'Maternity benefit program providing cash incentives for pregnant and lactating mothers',
      ministry: 'Ministry of Women & Child Development',
      category: 'women',
      eligibility: ['Pregnant and lactating mothers', 'First living child', 'Age 19 years and above'],
      benefits: '₹5000 in three installments during pregnancy and after delivery',
      status: 'active',
      officialLink: 'https://pmmvy.nic.in',
      budget: '₹4,000 Crores',
      beneficiaries: '1.5+ Crore Mothers'
    },
    {
      id: '8',
      title: 'Digital India Land Records Modernization',
      titleHindi: 'डिजिटल इंडिया भूमि रिकॉर्ड आधुनिकीकरण',
      description: 'Digitization of land records and integration with Aadhaar for transparent land administration',
      ministry: 'Ministry of Rural Development',
      category: 'rural',
      eligibility: ['All land owners', 'Revenue officials', 'Citizens requiring land services'],
      benefits: 'Online land records, Reduced corruption, Faster land transactions',
      status: 'active',
      officialLink: 'https://landrecords.gov.in',
      budget: '₹4,280 Crores',
      beneficiaries: 'All Land Owners'
    },
    {
      id: '9',
      title: 'Swachh Bharat Mission (Urban)',
      titleHindi: 'स्वच्छ भारत मिशन (शहरी)',
      description: 'Clean India mission focusing on sanitation, waste management, and behavioral change',
      ministry: 'Ministry of Housing & Urban Affairs',
      category: 'social',
      eligibility: ['Urban local bodies', 'Citizens', 'Community organizations'],
      benefits: 'Improved sanitation, Clean cities, Better health outcomes',
      status: 'active',
      officialLink: 'https://swachhbharatmission.gov.in',
      budget: '₹62,009 Crores',
      beneficiaries: '4,000+ Cities'
    },
    {
      id: '10',
      title: 'Pradhan Mantri Fasal Bima Yojana',
      titleHindi: 'प्रधानमंत्री फसल बीमा योजना',
      description: 'Crop insurance scheme providing financial support to farmers in case of crop failure',
      ministry: 'Ministry of Agriculture & Farmers Welfare',
      category: 'agriculture',
      eligibility: ['All farmers', 'Sharecroppers and tenant farmers', 'Notified crops'],
      benefits: 'Premium: 2% for Kharif, 1.5% for Rabi, 5% for Commercial crops',
      status: 'active',
      officialLink: 'https://pmfby.gov.in',
      budget: '₹15,695 Crores',
      beneficiaries: '5.5+ Crore Farmers'
    }
  ];
  // Filter schemes based on search and filters
  const filteredSchemes = schemes.filter(scheme => {
    const matchesSearch = scheme.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.titleHindi.includes(searchTerm) ||
                         scheme.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.ministry.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || scheme.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || scheme.status === selectedStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircleIcon className="h-4 w-4" />;
      case 'upcoming': return <ClockIcon className="h-4 w-4" />;
      case 'closed': return <ClockIcon className="h-4 w-4" />;
      default: return <ClockIcon className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-orange-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className="flex items-center text-orange-600 hover:text-orange-800 transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Back to Home
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <img 
                src="/emblem-india.svg" 
                alt="Government of India" 
                className="h-12 w-12"
              />
              <div className="text-right">
                <h1 className="text-xl font-bold text-gray-900">Government Schemes</h1>
                <p className="text-sm text-gray-600">सरकारी योजनाएं</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Government of India Schemes & Programs
          </h1>
          <p className="text-lg text-gray-600 mb-1">
            भारत सरकार की योजनाएं और कार्यक्रम
          </p>
          <p className="text-sm text-gray-500">
            Comprehensive list of central government schemes for citizens
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search schemes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none"
              >
                {categories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="upcoming">Upcoming</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
        </div>
        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredSchemes.length} of {schemes.length} schemes
          </p>
        </div>

        {/* Schemes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredSchemes.map((scheme) => (
            <div key={scheme.id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(scheme.status)}`}>
                        {getStatusIcon(scheme.status)}
                        <span className="ml-1 capitalize">{scheme.status}</span>
                      </span>
                      {scheme.applicationDeadline && (
                        <span className="inline-flex items-center text-xs text-red-600">
                          <CalendarDaysIcon className="h-3 w-3 mr-1" />
                          Deadline: {new Date(scheme.applicationDeadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {scheme.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">{scheme.titleHindi}</p>
                    <p className="text-sm text-blue-600 font-medium">{scheme.ministry}</p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-700 mb-4 text-sm leading-relaxed">
                  {scheme.description}
                </p>

                {/* Key Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  {scheme.budget && (
                    <div className="flex items-center text-sm text-gray-600">
                      <CurrencyRupeeIcon className="h-4 w-4 mr-2 text-green-600" />
                      <span><strong>Budget:</strong> {scheme.budget}</span>
                    </div>
                  )}
                  {scheme.beneficiaries && (
                    <div className="flex items-center text-sm text-gray-600">
                      <UserGroupIcon className="h-4 w-4 mr-2 text-blue-600" />
                      <span><strong>Beneficiaries:</strong> {scheme.beneficiaries}</span>
                    </div>
                  )}
                </div>

                {/* Benefits */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Benefits:</h4>
                  <p className="text-sm text-gray-700">{scheme.benefits}</p>
                </div>

                {/* Eligibility */}
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Eligibility:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {scheme.eligibility.slice(0, 2).map((criteria, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircleIcon className="h-3 w-3 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                        {criteria}
                      </li>
                    ))}
                    {scheme.eligibility.length > 2 && (
                      <li className="text-xs text-gray-500">
                        +{scheme.eligibility.length - 2} more criteria
                      </li>
                    )}
                  </ul>
                </div>

                {/* Action Button */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <a
                    href={scheme.officialLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    <DocumentTextIcon className="h-4 w-4 mr-2" />
                    Apply Now
                    <ArrowTopRightOnSquareIcon className="h-3 w-3 ml-2" />
                  </a>
                  <span className="text-xs text-gray-500">Official Government Portal</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredSchemes.length === 0 && (
          <div className="text-center py-12">
            <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No schemes found</h3>
            <p className="text-gray-600">Try adjusting your search criteria or filters.</p>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-12 bg-blue-50 rounded-lg p-6 border border-blue-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Need Help with Applications?
            </h3>
            <p className="text-blue-800 mb-4">
              Visit your nearest Common Service Center (CSC) or contact the respective ministry helpline
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm">
              <a href="https://csc.gov.in" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                Find CSC Centers
              </a>
              <span className="text-blue-400">|</span>
              <a href="https://www.india.gov.in" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                India.gov.in
              </a>
              <span className="text-blue-400">|</span>
              <a href="https://mygov.in" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                MyGov.in
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GovernmentSchemesPage;