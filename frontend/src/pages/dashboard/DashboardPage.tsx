import React from 'react';
import { useAuth } from '@/store/authStore';
import EngineerDashboard from './EngineerDashboard';
import TMDashboard from './TMDashboard';
import PMDashboard from './PMDashboard';
import AdminDashboard from './AdminDashboard';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  // Route to appropriate dashboard based on user role
  const renderRoleBasedDashboard = () => {
    if (!user) return null;

    switch (user.role) {
      case 'ENGINEER':
      case 'CREATOR':
        return <EngineerDashboard user={user} />;
      case 'TECHNICAL_MANAGER':
        return <TMDashboard user={user} />;
      case 'PROJECT_MANAGER':
        return <PMDashboard user={user} />;
      case 'ADMIN':
        return <AdminDashboard user={user} />;
      default:
        return <EngineerDashboard user={user} />;
    }
  };

  return (
    <div className="space-y-6">
      {renderRoleBasedDashboard()}
    </div>
  );
};

export default DashboardPage;
