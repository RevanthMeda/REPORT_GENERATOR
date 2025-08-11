import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';

interface ReportType {
  id: string;
  name: string;
  description: string;
  available: boolean;
  icon: string;
}

const ReportTypeSelectionPage: React.FC = () => {
  const navigate = useNavigate();

  const reportTypes: ReportType[] = [
    {
      id: 'sat',
      name: 'Signal Acceptance Test (SAT)',
      description: 'Comprehensive testing of signal integrity and system acceptance',
      available: true,
      icon: '📊'
    },
    {
      id: 'fds',
      name: 'Functional Design Specification (FDS)',
      description: 'Detailed functional requirements and design specifications',
      available: false,
      icon: '📋'
    },
    {
      id: 'hds',
      name: 'Hardware Design Specification (HDS)',
      description: 'Hardware architecture and component specifications',
      available: false,
      icon: '🔧'
    },
    {
      id: 'site-survey',
      name: 'Site Survey',
      description: 'On-site assessment and environmental analysis',
      available: false,
      icon: '🏗️'
    },
    {
      id: 'sds',
      name: 'Software Design Specification (SDS)',
      description: 'Software architecture and implementation details',
      available: false,
      icon: '💻'
    },
    {
      id: 'fat',
      name: 'Factory Acceptance Test (FAT)',
      description: 'Pre-delivery testing and quality assurance',
      available: false,
      icon: '🏭'
    }
  ];

  const handleReportTypeSelect = (reportType: ReportType) => {
    if (reportType.available) {
      navigate(`/reports/create?type=${reportType.id}`);
    }
  };

  const handleComingSoonClick = (reportType: ReportType) => {
    alert(`${reportType.name} is coming soon! This feature is currently under development.`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Select Report Type
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose the type of report you want to create. Each report type has specific requirements and workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {reportTypes.map((reportType) => (
            <div
              key={reportType.id}
              className={`bg-white rounded-lg shadow-md p-6 border-2 transition-all duration-200 ${
                reportType.available
                  ? 'border-gray-200 hover:border-blue-500 hover:shadow-lg cursor-pointer'
                  : 'border-gray-200 opacity-60'
              }`}
              onClick={() => reportType.available ? handleReportTypeSelect(reportType) : handleComingSoonClick(reportType)}
            >
              <div className="text-center">
                <div className="text-4xl mb-4">{reportType.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {reportType.name}
                </h3>
                <p className="text-gray-600 mb-4 text-sm">
                  {reportType.description}
                </p>
                
                {reportType.available ? (
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReportTypeSelect(reportType);
                    }}
                  >
                    Create Report
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full opacity-50 cursor-not-allowed"
                    disabled
                  >
                    Coming Soon
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => navigate('/reports')}
            className="mr-4"
          >
            ← Back to Reports
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReportTypeSelectionPage;
