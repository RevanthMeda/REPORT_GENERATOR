import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useReport } from '../contexts/ReportContext';

const DashboardPage = () => {
  const { user, hasRole } = useAuth();
  const { reports, fetchReports, loading } = useReport();
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    if (reports.length > 0) {
      calculateStats();
    }
  }, [reports, user]);

  const calculateStats = () => {
    const userReports = reports.filter(report => {
      if (hasRole('ADMIN')) return true;
      if (hasRole('ENGINEER') || hasRole('CREATOR')) {
        return report.createdBy === user.id;
      }
      if (hasRole('TECHNICAL_MANAGER')) {
        return report.status === 'SUBMITTED' || report.tmApprovedBy === user.id;
      }
      if (hasRole('PROJECT_MANAGER')) {
        return report.status === 'TM_APPROVED' || report.pmApprovedBy === user.id;
      }
      return false;
    });

    const newStats = {
      total: userReports.length,
      draft: userReports.filter(r => r.status === 'DRAFT').length,
      submitted: userReports.filter(r => r.status === 'SUBMITTED').length,
      tmApproved: userReports.filter(r => r.status === 'TM_APPROVED').length,
      approved: userReports.filter(r => r.status === 'APPROVED').length,
      needsMyReview: 0,
      awaitingMyApproval: 0,
    };

    if (hasRole('TECHNICAL_MANAGER')) {
      newStats.needsMyReview = userReports.filter(r => 
        r.status === 'SUBMITTED' && r.assignedTM === user.id
      ).length;
    }

    if (hasRole('PROJECT_MANAGER')) {
      newStats.awaitingMyApproval = userReports.filter(r => 
        r.status === 'TM_APPROVED' && r.assignedPM === user.id
      ).length;
    }

    setStats(newStats);
  };

  const getRecentReports = () => {
    let filteredReports = reports;
    
    if (!hasRole('ADMIN')) {
      filteredReports = reports.filter(report => {
        if (hasRole('ENGINEER') || hasRole('CREATOR')) {
          return report.createdBy === user.id;
        }
        if (hasRole('TECHNICAL_MANAGER')) {
          return report.assignedTM === user.id || report.tmApprovedBy === user.id;
        }
        if (hasRole('PROJECT_MANAGER')) {
          return report.assignedPM === user.id || report.pmApprovedBy === user.id;
        }
        return false;
      });
    }

    return filteredReports
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
      .slice(0, 5);
  };

  const getQuickActions = () => {
    const actions = [];

    if (hasRole('ENGINEER') || hasRole('CREATOR') || hasRole('ADMIN')) {
      actions.push({
        title: 'Create New Report',
        description: 'Start a new SAT report',
        href: '/reports/select-type',
        icon: '📝',
        color: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
      });
    }

    if (hasRole('TECHNICAL_MANAGER') && stats.needsMyReview > 0) {
      actions.push({
        title: 'Review Reports',
        description: `${stats.needsMyReview} reports need your review`,
        href: '/reports?filter=needs-tm-review',
        icon: '👀',
        color: 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
      });
    }

    if (hasRole('PROJECT_MANAGER') && stats.awaitingMyApproval > 0) {
      actions.push({
        title: 'Approve Reports',
        description: `${stats.awaitingMyApproval} reports await your approval`,
        href: '/reports?filter=needs-pm-approval',
        icon: '✅',
        color: 'bg-green-50 text-green-700 hover:bg-green-100',
      });
    }

    actions.push({
      title: 'View All Reports',
      description: 'Browse and manage reports',
      href: '/reports',
      icon: '📋',
      color: 'bg-gray-50 text-gray-700 hover:bg-gray-100',
    });

    return actions;
  };

  const getWelcomeMessage = () => {
    const roleMessages = {
      ADMIN: 'Manage the entire system and oversee all reports.',
      ENGINEER: 'Create and manage your SAT reports.',
      CREATOR: 'Create and manage your SAT reports.',
      TECHNICAL_MANAGER: 'Review and approve technical aspects of reports.',
      PROJECT_MANAGER: 'Provide final approval for completed reports.',
    };

    return roleMessages[user.role] || 'Welcome to the SAT Report Management System.';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user.firstName}!
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {getWelcomeMessage()}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">📊</span>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Reports
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats.total || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {(hasRole('ENGINEER') || hasRole('CREATOR') || hasRole('ADMIN')) && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <span className="text-2xl">📝</span>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Draft Reports
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.draft || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        )}

        {hasRole('TECHNICAL_MANAGER') && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <span className="text-2xl">👀</span>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Needs Review
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.needsMyReview || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        )}

        {hasRole('PROJECT_MANAGER') && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <span className="text-2xl">✅</span>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Awaiting Approval
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.awaitingMyApproval || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className="text-2xl">✅</span>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Approved
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats.approved || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {getQuickActions().map((action, index) => (
              <Link
                key={index}
                to={action.href}
                className={`relative rounded-lg p-6 ${action.color} transition-colors duration-200`}
              >
                <div>
                  <span className="text-2xl">{action.icon}</span>
                  <div className="mt-4">
                    <h3 className="text-sm font-medium">
                      {action.title}
                    </h3>
                    <p className="mt-2 text-sm opacity-75">
                      {action.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Recent Reports
          </h3>
          {getRecentReports().length > 0 ? (
            <div className="flow-root">
              <ul className="-my-5 divide-y divide-gray-200">
                {getRecentReports().map((report) => (
                  <li key={report.id} className="py-4">
                    <div className="flex items-center space-x-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {report.title}
                        </p>
                        <p className="text-sm text-gray-500">
                          Status: {report.status.replace('_', ' ')} • 
                          Updated: {new Date(report.updatedAt || report.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <Link
                          to={`/reports/${report.id}/view`}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 hover:bg-blue-200"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-gray-500">No reports found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
