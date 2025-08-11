import React from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { User } from '@/types';

interface TMDashboardProps {
  user: User;
}

const TMDashboard: React.FC<TMDashboardProps> = ({ user }) => {
  const stats = [
    { name: 'Pending TM Review', value: '2', icon: ClockIcon, color: 'bg-orange-500' },
    { name: 'Approved by Me', value: '5', icon: CheckCircleIcon, color: 'bg-green-500' },
    { name: 'Total Reports', value: '12', icon: DocumentTextIcon, color: 'bg-gray-500' },
  ];

  const pendingReports = [
    { 
      id: 2, 
      title: 'Cork City Water Treatment Plant - SAT Report', 
      submittedBy: 'John Engineer',
      submittedAt: '1 day ago',
      priority: 'high'
    },
    { 
      id: 4, 
      title: 'Limerick Wastewater Treatment - SAT Report', 
      submittedBy: 'Emma Smith',
      submittedAt: '3 hours ago',
      priority: 'normal'
    },
  ];

  const recentActivity = [
    { 
      action: 'Approved', 
      report: 'Galway Bay Water Intake - SAT Report', 
      time: '2 days ago',
      type: 'approval'
    },
    { 
      action: 'Reviewed', 
      report: 'Dublin Port Water System - SAT Report', 
      time: '1 week ago',
      type: 'review'
    },
  ];

  const getPriorityBadge = (priority: string) => {
    const priorityClasses = {
      high: 'bg-red-100 text-red-800',
      normal: 'bg-blue-100 text-blue-800',
      low: 'bg-gray-100 text-gray-800',
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityClasses[priority as keyof typeof priorityClasses] || priorityClasses.normal}`}>
        {priority.toUpperCase()}
      </span>
    );
  };

  return (
    <>
      <div className="section-header">
        <h1 className="section-title">
          Technical Manager Dashboard
        </h1>
        <p className="section-subtitle">
          Review and approve reports submitted by engineers.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex space-x-4">
          <Link
            to="/approvals"
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            <CheckCircleIcon className="h-4 w-4 mr-2" />
            Review Pending Reports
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

      {/* Pending Reviews */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">Reports Pending Your Review</h2>
          {pendingReports.length > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
              {pendingReports.length} Pending
            </span>
          )}
        </div>
        <div className="divide-y divide-gray-200">
          {pendingReports.length > 0 ? (
            pendingReports.map((report) => (
              <div key={report.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <Link
                      to={`/reports/${report.id}`}
                      className="text-sm font-medium text-gray-900 hover:text-primary-600"
                    >
                      {report.title}
                    </Link>
                    <p className="text-sm text-gray-500 mt-1">
                      Submitted by {report.submittedBy} • {report.submittedAt}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    {getPriorityBadge(report.priority)}
                    <Link
                      to={`/reports/${report.id}`}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-white bg-primary-600 hover:bg-primary-700"
                    >
                      Review Now
                    </Link>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-8 text-center">
              <CheckCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No pending reviews</h3>
              <p className="mt-1 text-sm text-gray-500">All reports have been reviewed.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Recent Activity</h2>
        </div>
        <div className="p-6">
          <div className="flow-root">
            <ul className="-mb-8">
              {recentActivity.map((activity, index) => (
                <li key={index}>
                  <div className="relative pb-8">
                    {index !== recentActivity.length - 1 && (
                      <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" />
                    )}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                          activity.type === 'approval' ? 'bg-green-500' : 'bg-blue-500'
                        }`}>
                          <CheckCircleIcon className="h-5 w-5 text-white" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                        <div>
                          <p className="text-sm text-gray-500">
                            {activity.action} <span className="font-medium text-gray-900">{activity.report}</span>
                          </p>
                        </div>
                        <div className="text-right text-sm whitespace-nowrap text-gray-500">
                          {activity.time}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* TM Guidelines */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-green-900 mb-2">📋 Review Guidelines</h3>
        <ul className="text-sm text-green-800 space-y-1">
          <li>• Verify all test results are complete and accurate</li>
          <li>• Check that all required signatures are present</li>
          <li>• Ensure all attachments and documentation are included</li>
          <li>• Review compliance with project specifications</li>
        </ul>
      </div>
    </>
  );
};

export default TMDashboard;
