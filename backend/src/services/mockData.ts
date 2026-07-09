import bcrypt from 'bcryptjs';

// Pre-computed password hash for 'password123'
const PASSWORD_HASH = '$2a$12$8jHm9.LDfjOe1LsT39g92u5d7GddmeSBRzbQPSIKi8Qf8uI3VNFhK';

// Mock users for development
const mockUsers = [
  {
    id: '1',
    email: 'citizen@example.com',
    password_hash: PASSWORD_HASH,
    full_name: 'John Citizen',
    phone: '9876543210',
    role: 'citizen',
    is_verified: true,
    is_active: true,
    created_at: new Date(),
    last_login: null,
  },
  {
    id: '2',
    email: 'officer@karnataka.gov.in',
    password_hash: PASSWORD_HASH,
    full_name: 'Officer Kumar',
    phone: '9876543211',
    role: 'officer',
    is_verified: true,
    is_active: true,
    created_at: new Date(),
    last_login: null,
  },
  {
    id: '3',
    email: 'officer@maharashtra.gov.in',
    password_hash: PASSWORD_HASH,
    full_name: 'Officer Sharma',
    phone: '9876543212',
    role: 'officer',
    is_verified: true,
    is_active: true,
    created_at: new Date(),
    last_login: null,
  },
  {
    id: '4',
    email: 'officer@delhi.gov.in',
    password_hash: PASSWORD_HASH,
    full_name: 'Officer Singh',
    phone: '9876543213',
    role: 'officer',
    is_verified: true,
    is_active: true,
    created_at: new Date(),
    last_login: null,
  },
  {
    id: '5',
    email: 'officer@tamilnadu.gov.in',
    password_hash: PASSWORD_HASH,
    full_name: 'Officer Raman',
    phone: '9876543214',
    role: 'officer',
    is_verified: true,
    is_active: true,
    created_at: new Date(),
    last_login: null,
  },
  {
    id: '6',
    email: 'admin@sevapath.gov.in',
    password_hash: PASSWORD_HASH,
    full_name: 'Admin Singh',
    phone: '9876543215',
    role: 'admin',
    is_verified: true,
    is_active: true,
    created_at: new Date(),
    last_login: null,
  },
];

export const getMockUsers = () => mockUsers;

export const findUserByEmail = (email: string) => {
  return mockUsers.find(user => user.email === email);
};

export const findUserById = (id: string) => {
  return mockUsers.find(user => user.id === id);
};

export const createMockUser = (userData: any) => {
  const newUser = {
    id: String(mockUsers.length + 1),
    ...userData,
    created_at: new Date(),
    last_login: null,
  };
  mockUsers.push(newUser);
  return newUser;
};

export const updateMockUser = (id: string, updates: any) => {
  const userIndex = mockUsers.findIndex(user => user.id === id);
  if (userIndex !== -1) {
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...updates };
    return mockUsers[userIndex];
  }
  return null;
};