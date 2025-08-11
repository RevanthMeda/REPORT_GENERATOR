import React from 'react';
import { useAuth } from '@/store/authStore';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="section-header">
        <h1 className="section-title">Profile Settings</h1>
        <p className="section-subtitle">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <label className="form-label">First Name</label>
            <input
              type="text"
              className="form-input"
              value={user?.firstName || ''}
              readOnly
            />
          </div>
          <div>
            <label className="form-label">Last Name</label>
            <input
              type="text"
              className="form-input"
              value={user?.lastName || ''}
              readOnly
            />
          </div>
          <div>
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={user?.email || ''}
              readOnly
            />
          </div>
          <div>
            <label className="form-label">Role</label>
            <input
              type="text"
              className="form-input"
              value={user?.role || ''}
              readOnly
            />
          </div>
        </div>
        
        <div className="mt-6">
          <p className="text-gray-500">Profile editing functionality is under development.</p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
