import React from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentTextIcon,
  PlusIcon,
  ClockIcon,
  PaperAirplaneIcon,
} from '@heroicons/react/24/outline';
import { User } from '@/types';

interface EngineerDashboardProps {
  user: User;
}

const EngineerDashboard: React.FC<EngineerDashboardProps> = ({ user }) => {
  const stats = [
    { name: 'My Draft Reports', value: '3', icon: ClockIcon, color: 'bg-yellow-500' },
    { name: 'Submitted Reports', value: '2', icon: PaperAirplaneIcon, color: 'bg-blue-500' },
    { name: 'Total Reports', value: '8', icon: DocumentTextIcon, color: 'bg-gray-500' },
  ];

  const recentReports = [
    { id: 1, title: 'Midleton NW Pumping Station - SAT Report', status: 'DRAFT', updatedAt: '2 hours ago' },
    { id: 2, title: 'Cork City Water Treatment Plant - SAT Report', status: 'SUBMITTED', updatedAt: '1 day ago' },
    { id: 3, title: 'Galway Bay Water Intake - SAT Report', status: 'APPROVED', updatedAt: '3 days ago' },
  ];

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      DRAFT: 'bg-yellow-100 text-yellow-800',
      SUBMITTED: 'bg-blue-100 text-blue-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses] || statusClasses.DRAFT}`}>
        {status}
      </span>
    );
  };

  return (
    <>
      <div className="section-header">
        <h1 className="section-title">
          Welcome back, {user.firstName}!
        </h1>
        <p className="section-subtitle">
          Manage your SAT reports and track their progress.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex space-x-4">
          <Link
            to="/reports/select-type"
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Create New Report
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <DocumentTextIcon className="h-4 w-4 mr-2" />
            View All Reports
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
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

      {/* My Recent Reports */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">My Recent Reports</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {recentReports.map((report) => (
            <div key={report.id} className="px-6 py-4 flex items-center justify-between">
              <div className="flex-1">
                <Link
                  to={`/reports/${report.id}`}
                  className="text-sm font-medium text-gray-900 hover:text-primary-600"
                >
                  {report.title}
                </Link>
                <p className="text-sm text-gray-500 mt-1">
                  Updated {report.updatedAt}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                {getStatusBadge(report.status)}
                {report.status === 'DRAFT' && (
                  <Link
                    to={`/reports/${report.id}/edit`}
                    className="text-sm text-primary-600 hover:text-primary-900"
                  >
                    Continue Editing
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-3 bg-gray-50">
          <Link
            to="/reports"
            className="text-sm text-primary-600 hover:text-primary-900"
          >
            View all reports →
          </Link>
        </div>
      </div>

      {/* Tips for Engineers */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-900 mb-2">💡 Tips for Engineers</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Save your work frequently - reports auto-save every 30 seconds</li>
          <li>• Upload all test screenshots and documentation before submitting</li>
          <li>• Review all sections carefully before submitting for approval</li>
          <li>• Use the signature pad to digitally sign your completed reports</li>
        </ul>
      </div>
    </>
  );
};

export default EngineerDashboard;
