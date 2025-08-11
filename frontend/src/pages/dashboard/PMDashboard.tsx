import React from 'react';
import { Link } from 'react-router-dom';
import {
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { User } from '@/types';

interface PMDashboardProps {
  user: User;
}

const PMDashboard: React.FC<PMDashboardProps> = ({ user }) => {
  const stats = [
    { name: 'Awaiting PM Approval', value: '1', icon: ClockIcon, color: 'bg-orange-500' },
    { name: 'Final Approved', value: '8', icon: CheckCircleIcon, color: 'bg-green-500' },
    { name: 'Total Projects', value: '15', icon: ChartBarIcon, color: 'bg-blue-500' },
  ];

  const pendingApprovals = [
    { 
      id: 3, 
      title: 'Waterford Regional Water Supply - SAT Report', 
      tmApprovedBy: 'Michael Director',
      tmApprovedAt: '2 hours ago',
      submittedBy: 'John Engineer'
    },
  ];

  const recentApprovals = [
    { 
      id: 1,
      title: 'Galway Bay Water Intake - SAT Report', 
      approvedAt: '2 days ago',
      status: 'APPROVED'
    },
    { 
      id: 2,
      title: 'Dublin Port Water System - SAT Report', 
      approvedAt: '1 week ago',
      status: 'APPROVED'
    },
  ];

  const projectOverview = [
    { project: 'Cork Water Treatment', reports: 3, completed: 2, pending: 1 },
    { project: 'Galway Bay Intake', reports: 2, completed: 2, pending: 0 },
    { project: 'Limerick Wastewater', reports: 4, completed: 3, pending: 1 },
  ];

  return (
    <>
      <div className="section-header">
        <h1 className="section-title">
          Project Manager Dashboard
        </h1>
        <p className="section-subtitle">
          Final approval and project oversight for all SAT reports.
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
            Final Approvals
          </Link>
          <Link
            to="/reports"
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <DocumentTextIcon className="h-4 w-4 mr-2" />
            All Reports
          </Link>
          <Link
            to="/reports?status=approved"
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <ChartBarIcon className="h-4 w-4 mr-2" />
            Project Overview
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

      {/* Pending Final Approvals */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">Reports Awaiting Final Approval</h2>
          {pendingApprovals.length > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
              {pendingApprovals.length} Pending
            </span>
          )}
        </div>
        <div className="divide-y divide-gray-200">
          {pendingApprovals.length > 0 ? (
            pendingApprovals.map((report) => (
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
                      TM approved by {report.tmApprovedBy} • {report.tmApprovedAt}
                    </p>
                    <p className="text-xs text-gray-400">
                      Originally submitted by {report.submittedBy}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      TM APPROVED
                    </span>
                    <Link
                      to={`/reports/${report.id}`}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-white bg-primary-600 hover:bg-primary-700"
                    >
                      Final Review
                    </Link>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-8 text-center">
              <CheckCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No pending approvals</h3>
              <p className="mt-1 text-sm text-gray-500">All reports have been processed.</p>
            </div>
          )}
        </div>
      </div>

      {/* Project Overview */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Project Overview</h2>
        </div>
        <div className="overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Reports
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Completed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pending
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Progress
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {projectOverview.map((project, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {project.project}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {project.reports}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {project.completed}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {project.pending}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${(project.completed / project.reports) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-500">
                        {Math.round((project.completed / project.reports) * 100)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PM Guidelines */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-purple-900 mb-2">🎯 Final Approval Guidelines</h3>
        <ul className="text-sm text-purple-800 space-y-1">
          <li>• Ensure TM has thoroughly reviewed and approved the report</li>
          <li>• Verify project deliverables meet client requirements</li>
          <li>• Check that all stakeholder signatures are present</li>
          <li>• Confirm report is ready for client delivery</li>
        </ul>
      </div>
    </>
  );
};

export default PMDashboard;
