import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PencilIcon, DocumentArrowDownIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import Button from '@/components/common/Button';

interface Report {
  id: number;
  title: string;
  status: string;
  createdAt: string;
  creator: string;
  projectName: string;
  clientName: string;
  location: string;
  reportType: string;
}

const ViewReportPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data - in real app, fetch from API
    const mockReport: Report = {
      id: parseInt(id || '1'),
      title: 'Cork City Water Treatment Plant - SAT Report',
      status: 'SUBMITTED',
      createdAt: '2024-01-15',
      creator: 'John Engineer',
      projectName: 'Cork City Water Treatment Plant',
      clientName: 'Cork City Council',
      location: 'Cork, Ireland',
      reportType: 'SAT'
    };

    setTimeout(() => {
      setReport(mockReport);
      setLoading(false);
    }, 500);
  }, [id]);

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      DRAFT: 'bg-gray-100 text-gray-800',
      SUBMITTED: 'bg-blue-100 text-blue-800',
      UNDER_REVIEW: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      COMPLETED: 'bg-purple-100 text-purple-800',
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses] || statusClasses.DRAFT}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="bg-white shadow rounded-lg p-6">
            <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Report Not Found</h2>
          <p className="text-gray-600 mb-8">The report you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/reports')}>
            Back to Reports
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          to="/reports"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Reports
        </Link>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{report.title}</h1>
            <div className="flex items-center space-x-4 mt-2">
              {getStatusBadge(report.status)}
              <span className="text-sm text-gray-500">
                Created by {report.creator} on {new Date(report.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {report.status === 'DRAFT' && (
              <Link
                to={`/reports/${report.id}/edit`}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit
              </Link>
            )}

            <Button
              variant="primary"
              size="sm"
              onClick={async () => {
                try {
                  const response = await fetch(`http://localhost:5000/api/v1/reports/${report.id}/generate-document`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ type: 'docx' }),
                  });

                  if (response.ok) {
                    const result = await response.json();
                    if (result.success) {
                      // Download the generated document
                      const downloadUrl = `http://localhost:5000${result.data.document.downloadUrl}`;
                      const link = document.createElement('a');
                      link.href = downloadUrl;
                      link.download = result.data.document.filename;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    } else {
                      alert('Failed to generate document: ' + result.error);
                    }
                  } else {
                    alert('Failed to generate document');
                  }
                } catch (error) {
                  console.error('Error generating document:', error);
                  alert('Error generating document');
                }
              }}
            >
              <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
              Export to Word
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Report Details</h3>
        </div>

        <div className="px-6 py-4">
          <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Project Name</dt>
              <dd className="mt-1 text-sm text-gray-900">{report.projectName}</dd>
            </div>

            <div>
              <dt className="text-sm font-medium text-gray-500">Client</dt>
              <dd className="mt-1 text-sm text-gray-900">{report.clientName}</dd>
            </div>

            <div>
              <dt className="text-sm font-medium text-gray-500">Location</dt>
              <dd className="mt-1 text-sm text-gray-900">{report.location}</dd>
            </div>

            <div>
              <dt className="text-sm font-medium text-gray-500">Report Type</dt>
              <dd className="mt-1 text-sm text-gray-900">{report.reportType}</dd>
            </div>

            <div>
              <dt className="text-sm font-medium text-gray-500">Status</dt>
              <dd className="mt-1">{getStatusBadge(report.status)}</dd>
            </div>

            <div>
              <dt className="text-sm font-medium text-gray-500">Created Date</dt>
              <dd className="mt-1 text-sm text-gray-900">{new Date(report.createdAt).toLocaleDateString()}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-6 bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Report Content</h3>
        </div>

        <div className="px-6 py-4">
          <p className="text-gray-600 mb-4">
            This section will display the full report content including:
          </p>
          <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
            <li>Project Information</li>
            <li>Pre-Test Requirements</li>
            <li>Asset Register</li>
            <li>Signal Tests</li>
            <li>Modbus Digital/Analogue Tests</li>
            <li>Process Tests</li>
            <li>SCADA Verification</li>
            <li>Trends Testing</li>
            <li>SMS Alarms</li>
            <li>File Attachments</li>
          </ul>
          <p className="text-sm text-gray-500 mt-4">
            Full report content display is under development and will show all form data and attachments.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ViewReportPage;
