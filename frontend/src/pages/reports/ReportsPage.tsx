import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusIcon, EyeIcon, PencilIcon, MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';

const ReportsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const reports = [
    {
      id: 1,
      title: 'Midleton NW Pumping Station - SAT Report (Draft)',
      status: 'DRAFT',
      createdAt: '2024-01-15',
      creator: 'John Engineer',
    },
    {
      id: 2,
      title: 'Cork City Water Treatment Plant - SAT Report',
      status: 'SUBMITTED',
      createdAt: '2024-01-14',
      creator: 'John Engineer',
    },
    {
      id: 3,
      title: 'Limerick Wastewater Treatment - SAT Report',
      status: 'UNDER_REVIEW',
      createdAt: '2024-01-13',
      creator: 'Emma Technician',
    },
    {
      id: 4,
      title: 'Galway Bay Water Intake - SAT Report',
      status: 'APPROVED',
      createdAt: '2024-01-08',
      creator: 'John Engineer',
    },
  ];

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      DRAFT: 'status-draft',
      SUBMITTED: 'status-submitted',
      UNDER_REVIEW: 'status-under-review',
      APPROVED: 'status-approved',
      REJECTED: 'status-rejected',
      COMPLETED: 'status-completed',
    };
    
    return (
      <span className={statusClasses[status as keyof typeof statusClasses] || 'badge-secondary'}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  // Filter reports based on search and filters
  const filteredReports = reports.filter(report => {
    const matchesSearch = searchTerm === '' ||
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.creator.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === '' || report.status === statusFilter;

    // Simple date filter - you could make this more sophisticated
    const matchesDate = dateFilter === '' || report.createdAt.includes(dateFilter);

    return matchesSearch && matchesStatus && matchesDate;
  });

  return (
    <div className="space-y-6">
      <div className="section-header">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="section-title">SAT Reports</h1>
            <p className="section-subtitle">
              Manage your Site Acceptance Test reports
            </p>
          </div>
          <Link
            to="/reports/select-type"
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Create New Report
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search reports by title or creator..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            />
          </div>
        </div>

        {(searchTerm || statusFilter || dateFilter) && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Showing {filteredReports.length} of {reports.length} reports
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setDateFilter('');
              }}
              className="text-sm text-primary-600 hover:text-primary-900"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Reports Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {filteredReports.length > 0 ? (
            filteredReports.map((report) => (
            <li key={report.id}>
              <div className="px-4 py-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    {getStatusBadge(report.status)}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">
                      {report.title}
                    </div>
                    <div className="text-sm text-gray-500">
                      Created by {report.creator} on {report.createdAt}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Link
                    to={`/reports/${report.id}`}
                    className="text-primary-600 hover:text-primary-900"
                  >
                    <EyeIcon className="h-5 w-5" />
                  </Link>
                  {report.status === 'DRAFT' && (
                    <Link
                      to={`/reports/${report.id}/edit`}
                      className="text-gray-600 hover:text-gray-900"
                    >
                      <PencilIcon className="h-5 w-5" />
                    </Link>
                  )}
                </div>
              </div>
            </li>
            ))
          ) : (
            <li className="px-4 py-8 text-center">
              <div className="text-gray-500">
                <p className="text-lg font-medium">No reports found</p>
                <p className="text-sm mt-1">
                  {searchTerm || statusFilter || dateFilter
                    ? 'Try adjusting your search criteria or filters.'
                    : 'Create your first report to get started.'}
                </p>
              </div>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default ReportsPage;
