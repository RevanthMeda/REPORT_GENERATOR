import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ReportTypeSelectionPage = () => {
  const navigate = useNavigate();
  const [showComingSoonModal, setShowComingSoonModal] = useState(false);
  const [selectedType, setSelectedType] = useState('');

  const reportTypes = [
    {
      id: 'sat',
      name: 'Signal Acceptance Test (SAT)',
      description: 'Comprehensive testing and validation of signal systems',
      icon: '🔌',
      available: true,
      color: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
      textColor: 'text-blue-900',
    },
    {
      id: 'fds',
      name: 'Functional Design Specification (FDS)',
      description: 'Detailed functional requirements and design specifications',
      icon: '📐',
      available: false,
      color: 'bg-gray-50 border-gray-200',
      textColor: 'text-gray-500',
    },
    {
      id: 'hds',
      name: 'Hardware Design Specification (HDS)',
      description: 'Hardware architecture and component specifications',
      icon: '🔧',
      available: false,
      color: 'bg-gray-50 border-gray-200',
      textColor: 'text-gray-500',
    },
    {
      id: 'site-survey',
      name: 'Site Survey',
      description: 'Comprehensive site assessment and evaluation',
      icon: '📍',
      available: false,
      color: 'bg-gray-50 border-gray-200',
      textColor: 'text-gray-500',
    },
    {
      id: 'sds',
      name: 'Software Design Specification (SDS)',
      description: 'Software architecture and implementation specifications',
      icon: '💻',
      available: false,
      color: 'bg-gray-50 border-gray-200',
      textColor: 'text-gray-500',
    },
    {
      id: 'fat',
      name: 'Factory Acceptance Test (FAT)',
      description: 'Pre-delivery testing and validation procedures',
      icon: '🏭',
      available: false,
      color: 'bg-gray-50 border-gray-200',
      textColor: 'text-gray-500',
    },
  ];

  const handleTypeSelect = (type) => {
    if (type.available) {
      if (type.id === 'sat') {
        navigate('/reports/create/sat');
      }
    } else {
      setSelectedType(type.name);
      setShowComingSoonModal(true);
    }
  };

  const ComingSoonModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
            <span className="text-2xl">🚧</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Coming Soon</h3>
          <p className="text-sm text-gray-600 mb-6">
            <strong>{selectedType}</strong> functionality is currently under development and will be available in a future release.
          </p>
          <button
            onClick={() => setShowComingSoonModal(false)}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create New Report</h1>
        <p className="mt-2 text-gray-600">
          Select the type of report you want to create. Each report type has specific templates and workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportTypes.map((type) => (
          <div
            key={type.id}
            onClick={() => handleTypeSelect(type)}
            className={`relative p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 ${type.color} ${
              type.available ? 'hover:shadow-lg' : 'cursor-not-allowed'
            }`}
          >
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="text-3xl">{type.icon}</span>
              </div>
              <div className="ml-4 flex-1">
                <h3 className={`text-lg font-medium ${type.textColor}`}>
                  {type.name}
                </h3>
                <p className={`mt-2 text-sm ${type.textColor}`}>
                  {type.description}
                </p>
                
                {type.available ? (
                  <div className="mt-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Available
                    </span>
                  </div>
                ) : (
                  <div className="mt-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Coming Soon
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            {type.available && (
              <div className="absolute top-4 right-4">
                <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-between">
        <button
          onClick={() => navigate('/reports')}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Cancel
        </button>
      </div>

      {showComingSoonModal && <ComingSoonModal />}
    </div>
  );
};

export default ReportTypeSelectionPage;
