import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

const AuthDebug: React.FC = () => {
  const { user, loading } = useAuth();

  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-black bg-opacity-75 text-white p-4 rounded-lg text-xs max-w-sm">
      <h4 className="font-bold mb-2">Auth Debug</h4>
      <div>
        <strong>Loading:</strong> {loading ? 'true' : 'false'}
      </div>
      <div>
        <strong>User:</strong> {user ? 'authenticated' : 'not authenticated'}
      </div>
      {user && (
        <div>
          <div><strong>ID:</strong> {user.id}</div>
          <div><strong>Email:</strong> {user.email}</div>
          <div><strong>Role:</strong> {user.role}</div>
          <div><strong>Name:</strong> {user.fullName}</div>
        </div>
      )}
      <div>
        <strong>Token:</strong> {localStorage.getItem('authToken') ? 'exists' : 'missing'}
      </div>
      <div>
        <strong>Saved User:</strong> {localStorage.getItem('user') ? 'exists' : 'missing'}
      </div>
    </div>
  );
};

export default AuthDebug;