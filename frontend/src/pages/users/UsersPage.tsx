import React, { useState, useEffect } from 'react';
import { CheckIcon, XMarkIcon, UserIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import Button from '@/components/common/Button';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status?: string;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
}

const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/users');
      const result = await response.json();
      if (result.success) {
        setUsers(result.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const approveUser = async (userId: number) => {
    try {
      const response = await fetch(`http://localhost:5000/api/v1/users/${userId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ approvedBy: 'Admin User' }),
      });

      const result = await response.json();
      if (result.success) {
        fetchUsers(); // Refresh the list
      } else {
        alert('Failed to approve user: ' + result.error);
      }
    } catch (error) {
      console.error('Error approving user:', error);
      alert('Error approving user');
    }
  };

  const rejectUser = async (userId: number) => {
    if (!confirm('Are you sure you want to reject this user? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/v1/users/${userId}/reject`, {
        method: 'POST',
      });

      const result = await response.json();
      if (result.success) {
        fetchUsers(); // Refresh the list
      } else {
        alert('Failed to reject user: ' + result.error);
      }
    } catch (error) {
      console.error('Error rejecting user:', error);
      alert('Error rejecting user');
    }
  };

  const updateUserRole = async (userId: number, newRole: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/v1/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });

      const result = await response.json();
      if (result.success) {
        fetchUsers(); // Refresh the list
      } else {
        alert('Failed to update user role: ' + result.error);
      }
    } catch (error) {
      console.error('Error updating user role:', error);
      alert('Error updating user role');
    }
  };

  const getStatusBadge = (status?: string) => {
    if (!status || status === 'APPROVED') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          Approved
        </span>
      );
    }

    if (status === 'PENDING_APPROVAL') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
          Pending Approval
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
        {status}
      </span>
    );
  };

  const getRoleBadge = (role: string) => {
    const roleColors = {
      'ADMIN': 'bg-purple-100 text-purple-800',
      'TECHNICAL_MANAGER': 'bg-blue-100 text-blue-800',
      'PROJECT_MANAGER': 'bg-indigo-100 text-indigo-800',
      'ENGINEER': 'bg-green-100 text-green-800',
      'CREATOR': 'bg-gray-100 text-gray-800',
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleColors[role as keyof typeof roleColors] || roleColors.ENGINEER}`}>
        {role.replace('_', ' ')}
      </span>
    );
  };

  const filteredUsers = users.filter(user => {
    if (filter === 'pending') return user.status === 'PENDING_APPROVAL';
    if (filter === 'approved') return !user.status || user.status === 'APPROVED';
    return true;
  });

  const pendingCount = users.filter(u => u.status === 'PENDING_APPROVAL').length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="section-header">
          <h1 className="section-title">User Management</h1>
          <p className="section-subtitle">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="section-header">
        <h1 className="section-title">User Management</h1>
        <p className="section-subtitle">
          Manage system users and their roles
        </p>
      </div>

      {/* Pending Approvals Alert */}
      {pendingCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400 mr-2" />
            <p className="text-sm text-yellow-800">
              <strong>{pendingCount}</strong> user{pendingCount !== 1 ? 's' : ''} pending approval
            </p>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {[
              { key: 'all', label: 'All Users', count: users.length },
              { key: 'pending', label: 'Pending Approval', count: pendingCount },
              { key: 'approved', label: 'Approved', count: users.length - pendingCount },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  filter === tab.key
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </nav>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                          <UserIcon className="h-6 w-6 text-gray-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user.status === 'APPROVED' || !user.status ? (
                      <select
                        value={user.role}
                        onChange={(e) => updateUserRole(user.id, e.target.value)}
                        className="text-sm border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="ENGINEER">Engineer</option>
                        <option value="PROJECT_MANAGER">Project Manager</option>
                        <option value="TECHNICAL_MANAGER">Technical Manager</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    ) : (
                      getRoleBadge(user.role)
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(user.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {user.status === 'PENDING_APPROVAL' ? (
                      <div className="flex space-x-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => approveUser(user.id)}
                        >
                          <CheckIcon className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => rejectUser(user.id)}
                        >
                          <XMarkIcon className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-gray-400">No actions</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No users found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {filter === 'pending'
                  ? 'No users are currently pending approval.'
                  : 'No users match the current filter.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
