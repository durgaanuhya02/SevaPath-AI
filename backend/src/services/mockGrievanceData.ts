import { v4 as uuidv4 } from 'uuid';

// All 29 Indian States and 8 Union Territories
export const INDIAN_STATES = [
  // States
  'Andhra Pradesh',
  'Arunachal Pradesh', 
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  
  // Union Territories
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry'
];

// Mock departments for each state
const mockDepartments = [
  {
    id: '1',
    name: 'Public Works Department',
    code: 'PWD',
    description: 'Responsible for roads, bridges, and infrastructure',
    contact_email: 'pwd@karnataka.gov.in',
    contact_phone: '9876543210',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    head_officer_id: '2',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: '2',
    name: 'Bangalore Water Supply and Sewerage Board',
    code: 'BWSSB',
    description: 'Water supply and sewerage management',
    contact_email: 'bwssb@bangalore.gov.in',
    contact_phone: '9876543211',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    head_officer_id: '2',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: '3',
    name: 'Bangalore Electricity Supply Company',
    code: 'BESCOM',
    description: 'Electricity supply and distribution',
    contact_email: 'bescom@karnataka.gov.in',
    contact_phone: '9876543212',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    head_officer_id: '2',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: '4',
    name: 'Bruhat Bengaluru Mahanagara Palike',
    code: 'BBMP',
    description: 'Municipal corporation services',
    contact_email: 'bbmp@bangalore.gov.in',
    contact_phone: '9876543213',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    head_officer_id: '2',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: '5',
    name: 'Health Department',
    code: 'HEALTH',
    description: 'Public health services and hospitals',
    contact_email: 'health@karnataka.gov.in',
    contact_phone: '9876543214',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    head_officer_id: '2',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  }
];

// Mock grievances
const mockGrievances: any[] = [];

// Add some sample grievances for analytics
const sampleGrievances = [
  {
    id: uuidv4(),
    complaint_number: 'SEV2024000001',
    citizen_id: '1',
    title: 'Pothole on Main Street',
    description: 'Large pothole causing vehicle damage',
    category: 'roads_transport',
    ai_predicted_category: 'roads_transport',
    ai_confidence_score: 0.95,
    priority: 'high',
    ai_predicted_priority: 'high',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    city: 'Bangalore',
    ward_number: '123',
    pincode: '560001',
    address: 'Main Street, Near City Center',
    assigned_department_id: '1',
    status: 'resolved',
    sla_deadline: new Date(Date.now() + 72 * 60 * 60 * 1000),
    source: 'web_portal',
    language: 'en',
    is_anonymous: false,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    resolved_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    closed_at: null
  },
  {
    id: uuidv4(),
    complaint_number: 'SEV2024000002',
    citizen_id: '1',
    title: 'Water supply disruption',
    description: 'No water supply for 3 days in our area',
    category: 'water_supply',
    ai_predicted_category: 'water_supply',
    ai_confidence_score: 0.88,
    priority: 'critical',
    ai_predicted_priority: 'critical',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    city: 'Bangalore',
    ward_number: '124',
    pincode: '560002',
    address: 'Second Street, Residential Area',
    assigned_department_id: '2',
    status: 'in_progress',
    sla_deadline: new Date(Date.now() + 48 * 60 * 60 * 1000),
    source: 'web_portal',
    language: 'en',
    is_anonymous: false,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    resolved_at: null,
    closed_at: null
  },
  {
    id: uuidv4(),
    complaint_number: 'SEV2024000003',
    citizen_id: '1',
    title: 'Power outage in residential area',
    description: 'Frequent power cuts affecting daily life',
    category: 'electricity',
    ai_predicted_category: 'electricity',
    ai_confidence_score: 0.92,
    priority: 'medium',
    ai_predicted_priority: 'medium',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    city: 'Bangalore',
    ward_number: '125',
    pincode: '560003',
    address: 'Third Street, Commercial Area',
    assigned_department_id: '3',
    status: 'submitted',
    sla_deadline: new Date(Date.now() + 72 * 60 * 60 * 1000),
    source: 'web_portal',
    language: 'en',
    is_anonymous: false,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    resolved_at: null,
    closed_at: null
  },
  {
    id: uuidv4(),
    complaint_number: 'SEV2024000004',
    citizen_id: '1',
    title: 'Garbage collection not happening',
    description: 'Waste accumulating on streets for weeks',
    category: 'sanitation_waste',
    ai_predicted_category: 'sanitation_waste',
    ai_confidence_score: 0.89,
    priority: 'high',
    ai_predicted_priority: 'high',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    city: 'Bangalore',
    ward_number: '126',
    pincode: '560004',
    address: 'Fourth Street, Market Area',
    assigned_department_id: '4',
    status: 'under_review',
    sla_deadline: new Date(Date.now() + 48 * 60 * 60 * 1000),
    source: 'web_portal',
    language: 'en',
    is_anonymous: false,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
    updated_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
    resolved_at: null,
    closed_at: null
  },
  {
    id: uuidv4(),
    complaint_number: 'SEV2024000005',
    citizen_id: '1',
    title: 'Hospital lacks basic facilities',
    description: 'Government hospital needs better equipment and staff',
    category: 'public_health',
    ai_predicted_category: 'public_health',
    ai_confidence_score: 0.91,
    priority: 'critical',
    ai_predicted_priority: 'critical',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    city: 'Bangalore',
    ward_number: '127',
    pincode: '560005',
    address: 'Fifth Street, Hospital Road',
    assigned_department_id: '5',
    status: 'resolved',
    sla_deadline: new Date(Date.now() + 24 * 60 * 60 * 1000),
    source: 'web_portal',
    language: 'en',
    is_anonymous: false,
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
    updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    resolved_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    closed_at: null
  },
  {
    id: uuidv4(),
    complaint_number: 'SEV2024000006',
    citizen_id: '1',
    title: 'Street lights not working',
    description: 'Multiple street lights are broken, causing safety issues',
    category: 'municipal_services',
    ai_predicted_category: 'municipal_services',
    ai_confidence_score: 0.87,
    priority: 'medium',
    ai_predicted_priority: 'medium',
    state: 'Karnataka',
    district: 'Bangalore Urban',
    city: 'Bangalore',
    ward_number: '128',
    pincode: '560006',
    address: 'Sixth Street, Residential Colony',
    assigned_department_id: '4',
    status: 'in_progress',
    sla_deadline: new Date(Date.now() + 72 * 60 * 60 * 1000),
    source: 'web_portal',
    language: 'en',
    is_anonymous: false,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    resolved_at: null,
    closed_at: null
  }
];

// Initialize with sample data
mockGrievances.push(...sampleGrievances);

// Mock complaint counter
let complaintCounter = 1;

export const generateComplaintNumber = (): string => {
  const year = new Date().getFullYear();
  const sequence = complaintCounter.toString().padStart(6, '0');
  complaintCounter++;
  return `SEV${year}${sequence}`;
};

export const getMockDepartments = () => mockDepartments;

export const findDepartmentByState = (state: string) => {
  return mockDepartments.filter(dept => dept.state === state);
};

export const findDepartmentById = (id: string) => {
  return mockDepartments.find(dept => dept.id === id);
};

export const createMockGrievance = (grievanceData: any) => {
  const newGrievance = {
    id: uuidv4(),
    complaint_number: generateComplaintNumber(),
    citizen_id: grievanceData.citizen_id,
    title: grievanceData.title,
    description: grievanceData.description,
    category: grievanceData.category,
    ai_predicted_category: grievanceData.ai_predicted_category || grievanceData.category,
    ai_confidence_score: grievanceData.ai_confidence_score || 0.8,
    priority: grievanceData.priority || 'medium',
    ai_predicted_priority: grievanceData.ai_predicted_priority || grievanceData.priority || 'medium',
    state: grievanceData.state,
    district: grievanceData.district,
    city: grievanceData.city,
    ward_number: grievanceData.ward_number,
    pincode: grievanceData.pincode,
    address: grievanceData.address,
    latitude: grievanceData.latitude,
    longitude: grievanceData.longitude,
    assigned_department_id: grievanceData.assigned_department_id,
    assigned_officer_id: null,
    assigned_at: null,
    status: 'submitted',
    sla_deadline: new Date(Date.now() + 72 * 60 * 60 * 1000), // 72 hours from now
    source: 'web_portal',
    language: grievanceData.language || 'en',
    is_anonymous: grievanceData.is_anonymous || false,
    created_at: new Date(),
    updated_at: new Date(),
    resolved_at: null,
    closed_at: null
  };

  mockGrievances.push(newGrievance);
  return newGrievance;
};

export const getMockGrievances = () => mockGrievances;

export const findGrievanceById = (id: string) => {
  return mockGrievances.find(grievance => grievance.id === id);
};

export const findGrievancesByUserId = (userId: string) => {
  return mockGrievances.filter(grievance => grievance.citizen_id === userId);
};

export const findGrievanceByComplaintNumber = (complaintNumber: string) => {
  return mockGrievances.find(grievance => grievance.complaint_number === complaintNumber);
};

export const updateMockGrievance = (id: string, updates: any) => {
  const grievanceIndex = mockGrievances.findIndex(grievance => grievance.id === id);
  if (grievanceIndex !== -1) {
    mockGrievances[grievanceIndex] = { ...mockGrievances[grievanceIndex], ...updates, updated_at: new Date() };
    return mockGrievances[grievanceIndex];
  }
  return null;
};

export const getGrievanceStats = () => {
  const total = mockGrievances.length;
  const submitted = mockGrievances.filter(g => g.status === 'submitted').length;
  const under_review = mockGrievances.filter(g => g.status === 'under_review').length;
  const in_progress = mockGrievances.filter(g => g.status === 'in_progress').length;
  const resolved = mockGrievances.filter(g => g.status === 'resolved').length;
  const closed = mockGrievances.filter(g => g.status === 'closed').length;
  const high_priority = mockGrievances.filter(g => g.priority === 'high' || g.priority === 'critical').length;

  return {
    total_grievances: total,
    submitted,
    under_review,
    in_progress,
    resolved,
    closed,
    high_priority,
    avg_resolution_hours: 48 // Mock average
  };
};

// Category to department mapping
export const getCategoryDepartmentMapping = (category: string, state: string) => {
  const departmentMap: Record<string, string> = {
    'roads_transport': 'PWD',
    'water_supply': 'BWSSB',
    'electricity': 'BESCOM',
    'sanitation_waste': 'BBMP',
    'public_health': 'HEALTH',
    'municipal_services': 'BBMP'
  };

  const deptCode = departmentMap[category] || 'BBMP';
  return mockDepartments.find(dept => dept.code === deptCode && dept.state === state) || mockDepartments[0];
};