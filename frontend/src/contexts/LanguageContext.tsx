import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Types
interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
  availableLanguages: Language[];
}

interface Language {
  code: string;
  name: string;
  nativeName: string;
}

// Available languages
const availableLanguages: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া' },
];

// Translation strings
const translations: Record<string, Record<string, string>> = {
  en: {
    // Common
    'common.submit': 'Submit',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.search': 'Search',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.warning': 'Warning',
    'common.info': 'Information',
    
    // Navigation
    'nav.home': 'Home',
    'nav.dashboard': 'Dashboard',
    'nav.submit_grievance': 'Submit Grievance',
    'nav.track_complaint': 'Track Complaint',
    'nav.login': 'Login',
    'nav.register': 'Register',
    'nav.logout': 'Logout',
    
    // Home page
    'home.title': 'SevaPath',
    'home.subtitle': 'A Clear Path to Public Service',
    'home.description': 'AI-enabled Citizen Grievance Redressal System for transparent, efficient, and accountable governance across India.',
    'home.lodge_complaint': 'Lodge a Complaint',
    'home.track_complaint': 'Track Complaint',
    
    // Categories
    'category.roads_transport': 'Roads & Transport',
    'category.water_supply': 'Water Supply',
    'category.electricity': 'Electricity',
    'category.sanitation_waste': 'Sanitation & Waste',
    'category.public_health': 'Public Health',
    'category.municipal_services': 'Municipal Services',
    
    // Status
    'status.submitted': 'Submitted',
    'status.under_review': 'Under Review',
    'status.in_progress': 'In Progress',
    'status.resolved': 'Resolved',
    'status.closed': 'Closed',
    'status.rejected': 'Rejected',
    
    // Priority
    'priority.low': 'Low',
    'priority.medium': 'Medium',
    'priority.high': 'High',
    'priority.critical': 'Critical',
    
    // Forms
    'form.title': 'Title',
    'form.description': 'Description',
    'form.category': 'Category',
    'form.state': 'State',
    'form.district': 'District',
    'form.city': 'City',
    'form.address': 'Address',
    'form.pincode': 'Pincode',
    'form.phone': 'Phone Number',
    'form.email': 'Email',
    'form.password': 'Password',
    'form.full_name': 'Full Name',
    
    // Messages
    'message.login_success': 'Login successful!',
    'message.logout_success': 'Logged out successfully',
    'message.registration_success': 'Registration successful! Please login to continue.',
    'message.grievance_submitted': 'Grievance submitted successfully',
    'message.status_updated': 'Status updated successfully',
  },
  hi: {
    // Common
    'common.submit': 'जमा करें',
    'common.cancel': 'रद्द करें',
    'common.save': 'सेव करें',
    'common.edit': 'संपादित करें',
    'common.delete': 'हटाएं',
    'common.search': 'खोजें',
    'common.loading': 'लोड हो रहा है...',
    'common.error': 'त्रुटि',
    'common.success': 'सफलता',
    'common.warning': 'चेतावनी',
    'common.info': 'जानकारी',
    
    // Navigation
    'nav.home': 'होम',
    'nav.dashboard': 'डैशबोर्ड',
    'nav.submit_grievance': 'शिकायत दर्ज करें',
    'nav.track_complaint': 'शिकायत ट्रैक करें',
    'nav.login': 'लॉगिन',
    'nav.register': 'पंजीकरण',
    'nav.logout': 'लॉगआउट',
    
    // Home page
    'home.title': 'सेवापथ',
    'home.subtitle': 'सार्वजनिक सेवा का स्पष्ट मार्ग',
    'home.description': 'भारत भर में पारदर्शी, कुशल और जवाबदेह शासन के लिए AI-सक्षम नागरिक शिकायत निवारण प्रणाली।',
    'home.lodge_complaint': 'शिकायत दर्ज करें',
    'home.track_complaint': 'शिकायत ट्रैक करें',
    
    // Categories
    'category.roads_transport': 'सड़क और परिवहन',
    'category.water_supply': 'जल आपूर्ति',
    'category.electricity': 'बिजली',
    'category.sanitation_waste': 'स्वच्छता और कचरा',
    'category.public_health': 'सार्वजनिक स्वास्थ्य',
    'category.municipal_services': 'नगरपालिका सेवाएं',
    
    // Status
    'status.submitted': 'जमा किया गया',
    'status.under_review': 'समीक्षाधीन',
    'status.in_progress': 'प्रगति में',
    'status.resolved': 'हल किया गया',
    'status.closed': 'बंद',
    'status.rejected': 'अस्वीकृत',
    
    // Priority
    'priority.low': 'कम',
    'priority.medium': 'मध्यम',
    'priority.high': 'उच्च',
    'priority.critical': 'गंभीर',
    
    // Forms
    'form.title': 'शीर्षक',
    'form.description': 'विवरण',
    'form.category': 'श्रेणी',
    'form.state': 'राज्य',
    'form.district': 'जिला',
    'form.city': 'शहर',
    'form.address': 'पता',
    'form.pincode': 'पिनकोड',
    'form.phone': 'फोन नंबर',
    'form.email': 'ईमेल',
    'form.password': 'पासवर्ड',
    'form.full_name': 'पूरा नाम',
    
    // Messages
    'message.login_success': 'लॉगिन सफल!',
    'message.logout_success': 'सफलतापूर्वक लॉगआउट',
    'message.registration_success': 'पंजीकरण सफल! कृपया जारी रखने के लिए लॉगिन करें।',
    'message.grievance_submitted': 'शिकायत सफलतापूर्वक जमा की गई',
    'message.status_updated': 'स्थिति सफलतापूर्वक अपडेट की गई',
  }
};

// Create context
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Language Provider Component
export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>('en');

  // Initialize language from localStorage or browser
  useEffect(() => {
    const savedLanguage = localStorage.getItem('sevapath_language');
    if (savedLanguage && availableLanguages.some(lang => lang.code === savedLanguage)) {
      setLanguageState(savedLanguage);
    } else {
      // Detect browser language
      const browserLang = navigator.language.split('-')[0];
      if (availableLanguages.some(lang => lang.code === browserLang)) {
        setLanguageState(browserLang);
      }
    }
  }, []);

  const setLanguage = (lang: string): void => {
    if (availableLanguages.some(l => l.code === lang)) {
      setLanguageState(lang);
      localStorage.setItem('sevapath_language', lang);
      
      // Update document language
      document.documentElement.lang = lang;
      
      // Update document direction for RTL languages if needed
      // document.documentElement.dir = ['ar', 'ur'].includes(lang) ? 'rtl' : 'ltr';
    }
  };

  const t = (key: string): string => {
    const langTranslations = translations[language] || translations.en;
    return langTranslations[key] || translations.en[key] || key;
  };

  const value: LanguageContextType = {
    language,
    setLanguage,
    t,
    availableLanguages,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use language context
export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};