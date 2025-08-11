import React from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentTextIcon,
  UsersIcon,
  ChartBarIcon,
  CogIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { User } from '@/types';

interface AdminDashboardProps {
  user: User;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user }) => {
  const stats = [
    { name: 'Total Reports', value: '24', icon: DocumentTextIcon, color: 'bg-blue-500' },
    { name: 'Active Users', value: '12', icon: UsersIcon, color: 'bg-green-500' },
    { name: 'Pending Approvals', value: '3', icon: ExclamationTriangleIcon, color: 'bg-orange-500' },
    { name: 'System Health', value: '98%', icon: CheckCircleIcon, color: 'bg-purple-500' },
  ];

  const systemAlerts = [
    { 
      type: 'warning',
      message: '2 users pending approval',
      action: 'Review user registrations',
      link: '/users'
    },
    { 
      type: 'info',
      message: 'System backup completed successfully',
      action: 'View backup logs',
      link: '#'
    },
  ];

  const recentActivity = [
    { 
      user: 'John Engineer',
      action: 'submitted report',
      target: 'Cork City Water Treatment - SAT',
      time: '2 hours ago'
    },
    { 
      user: 'Sarah Manager',
      action: 'approved report',
      target: 'Galway Bay Water Intake - SAT',
      time: '1 day ago'
    },
    { 
      user: 'Emma Smith',
      action: 'registered account',
      target: 'Engineer role',
      time: '2 days ago'
    },
  ];

  const reportsByStatus = [
    { status: 'Draft', count: 5, color: 'bg-gray-500' },
    { status: 'Submitted', count: 3, color: 'bg-blue-500' },
    { status: 'TM Approved', count: 2, color: 'bg-yellow-500' },
    { status: 'PM Approved', count: 14, color: 'bg-green-500' },
  ];

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <ExclamationTriangleIcon className="h-5 w-5 text-orange-500" />;
      case 'error':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <CheckCircleIcon className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <>
      <div className="section-header">
        <h1 className="section-title">
          System Administration
        </h1>
        <p className="section-subtitle">
          Manage users, monitor system health, and oversee all reports.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Admin Actions</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Link
            to="/users"
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            <UsersIcon className="h-4 w-4 mr-2" />
            Manage Users
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <DocumentTextIcon className="h-4 w-4 mr-2" />
            All Reports
          </Link>
          <Link
            to="/approvals"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <CheckCircleIcon className="h-4 w-4 mr-2" />
            Approvals
          </Link>
          <button
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            onClick={() => alert('System settings coming soon')}
          >
            <CogIcon className="h-4 w-4 mr-2" />
            Settings
          </button>
        </div>
      </div>

      {/* System Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`p-3 rounded-md ${stat.color}`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stat.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* System Alerts */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">System Alerts</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {systemAlerts.map((alert, index) => (
            <div key={index} className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {getAlertIcon(alert.type)}
                <div>
                  <p className="text-sm font-medium text-gray-900">{alert.message}</p>
                  <p className="text-sm text-gray-500">{alert.action}</p>
                </div>
              </div>
              <Link
                to={alert.link}
                className="text-sm text-primary-600 hover:text-primary-900"
              >
                View →
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Reports by Status */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Reports by Status</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {reportsByStatus.map((item) => (
              <div key={item.status} className="text-center">
                <div className={`mx-auto w-16 h-16 rounded-full ${item.color} flex items-center justify-center mb-2`}>
                  <span className="text-2xl font-bold text-white">{item.count}</span>
                </div>
                <p className="text-sm font-medium text-gray-900">{item.status}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent System Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Recent System Activity</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {recentActivity.map((activity, index) => (
            <div key={index} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{activity.user}</span> {activity.action}{' '}
                    <span className="font-medium">{activity.target}</span>
                  </p>
                </div>
                <div className="text-sm text-gray-500">
                  {activity.time}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-3 bg-gray-50">
          <button className="text-sm text-primary-600 hover:text-primary-900">
            View full activity log →
          </button>
        </div>
      </div>

      {/* Admin Guidelines */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-red-900 mb-2">⚠️ Admin Responsibilities</h3>
        <ul className="text-sm text-red-800 space-y-1">
          <li>• Monitor system performance and user activity</li>
          <li>• Approve new user registrations and role changes</li>
          <li>• Manage system backups and security settings</li>
          <li>• Provide technical support to users when needed</li>
        </ul>
      </div>
    </>
  );
};

export default AdminDashboard;
