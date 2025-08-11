import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ChevronLeftIcon, ChevronRightIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import Button from '@/components/common/Button';
import SignalTestTable from '@/components/forms/SignalTestTable';
import MultiFileUpload from '@/components/common/MultiFileUpload';
import { DocumentService } from '@/services/documentService';

interface CreateReportData {
  title: string;
  projectReference: string;
  documentReference: string;
  date: string;
  client: string;
  revision: string;
  preparedBy: string;
  technicalLead: string;
  projectManager: string;
  clientPM: string;
  purpose: string;
  scope: string;
}

const CreateReportPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reportType = searchParams.get('type');
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 9;

  // State for table data
  const [signalTestData, setSignalTestData] = useState([]);
  const [modbusDigitalData, setModbusDigitalData] = useState([]);
  const [modbusAnalogueData, setModbusAnalogueData] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  // Redirect to report type selection if no type specified
  React.useEffect(() => {
    if (!reportType) {
      navigate('/reports/select-type');
    }
  }, [reportType, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<CreateReportData>();

  const onSubmit = async (data: CreateReportData) => {
    try {
      // TODO: Implement API call to create report
      console.log('Creating report:', data);
      navigate('/reports');
    } catch (error) {
      console.error('Error creating report:', error);
    }
  };

  const handleExportDocument = async () => {
    try {
      const formData = {
        title: 'System Acceptance Test – Sample Project',
        projectReference: 'Sample Project Reference',
        documentReference: 'PROJ.544.SAT.01',
        date: new Date().toLocaleDateString(),
        client: 'IRISH WATER',
        revision: 'R0',
        preparedBy: 'Engineer Name',
        technicalLead: 'Technical Lead Name',
        projectManager: 'Project Manager Name',
        clientPM: 'Client PM Name',
        purpose: 'Define the SAT procedures for validating the installation, integration, and performance of the system.',
        scope: 'The project involves the supply, installation, and commissioning of telemetry equipment.',
        signalTestData,
        modbusDigitalData,
        modbusAnalogueData
      };

      const blob = await DocumentService.generateSATReport(formData);
      const filename = `${formData.documentReference}_${formData.revision}_${new Date().toISOString().split('T')[0]}.docx`;
      DocumentService.downloadDocument(blob, filename);
    } catch (error) {
      console.error('Error generating document:', error);
      alert('Error generating document. Please try again.');
    }
  };

  const steps = [
    'Project Information',
    'Device Details',
    'Test Categories',
    'Test Cases',
    'Test Execution',
    'File Attachments',
    'Observations',
    'Review',
    'Submit',
  ];

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">📋 Document Information & Project Details</h3>

            {/* Document Information Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-blue-50 border-b border-gray-200">
                <h4 className="text-md font-medium text-gray-900">Document Information</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-blue-50 w-1/3">Document Title *</td>
                      <td className="px-4 py-3">
                        <input
                          {...register('title', { required: 'Document title is required' })}
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          placeholder="System Acceptance Test – [Project Name]"
                        />
                        {errors.title && (
                          <p className="text-red-600 text-sm mt-1">{errors.title.message}</p>
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-blue-50">Project Reference *</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., Midleton NW Pumping Station"
                          required
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-blue-50">Document Reference *</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., PROJ.544.SAT.01"
                          required
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-blue-50">Date *</td>
                      <td className="px-4 py-3">
                        <input
                          type="date"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-blue-50">Prepared For (Client) *</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., IRISH WATER"
                          required
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-blue-50">Revision</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          placeholder="R0"
                          defaultValue="R0"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Document Approvals Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-green-50 border-b border-gray-200">
                <h4 className="text-md font-medium text-gray-900">Document Approvals</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-green-50 w-1/3">Prepared By (Automation Engineer)</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Engineer Name"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-green-50">Technical Lead</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Technical Lead Name"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-green-50">Project Manager</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Project Manager Name"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 bg-green-50">Client PM</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Client Project Manager"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">📝 Introduction & Scope</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Purpose *</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  placeholder="Define the SAT procedures for validating the installation, integration, and performance..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Scope *</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  rows={4}
                  placeholder="The project involves the supply, installation, and commissioning of..."
                  required
                />
              </div>
            </div>

            {/* Related Documents Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-900">Related Documents</h4>
                <button
                  type="button"
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                  onClick={() => {
                    // Add related document functionality
                  }}
                >
                  Add Document
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document Reference</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document Title</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Document Reference"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Document Title"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          className="text-red-600 hover:text-red-900 text-sm"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">🔧 Pre-Test Requirements</h3>
            <p className="text-gray-600">Define all pre-test requirements and acceptance criteria</p>

            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-yellow-50 border-b border-gray-200 flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-900">Pre-Test Requirements</h4>
                <button
                  type="button"
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                  onClick={() => {
                    // Add pre-test requirement functionality
                  }}
                >
                  Add Requirement
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-yellow-50">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">Item</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Test</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method/Test Steps</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acceptance Criteria</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-3 py-2 text-center">1</td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="Inspect telemetry panel installation"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="Visual inspection of telemetry panel installation"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="Panel properly mounted with no damages"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          className="text-red-600 hover:text-red-900 text-sm"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">📊 Asset Register & Signal Configuration</h3>

            {/* Key Components Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-purple-50 border-b border-gray-200 flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-900">Key Components</h4>
                <button
                  type="button"
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Add Component
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-purple-50">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">S. No.</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Model</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Remarks</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-3 py-2 text-center">1</td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="Component Model"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="Component Description"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="Remarks"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          className="text-red-600 hover:text-red-900 text-sm"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* IP Configuration Table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-indigo-50 border-b border-gray-200 flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-900">IP Configuration</h4>
                <button
                  type="button"
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Add IP Config
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-indigo-50">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Device</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP Address</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subnet Mask</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gateway</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Port</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="Device Name"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="192.168.1.100"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="255.255.255.0"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="192.168.1.1"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          className="w-full px-2 py-1 border-0 focus:ring-2 focus:ring-blue-500 rounded"
                          placeholder="502"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          className="text-red-600 hover:text-red-900 text-sm"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">🔌 Signal Tests</h3>
            <SignalTestTable
              title="5.1 Digital Module Signals"
              data={signalTestData}
              onDataChange={setSignalTestData}
              type="digital"
            />
            <SignalTestTable
              title="5.2 Modbus Digital (TCP)"
              data={modbusDigitalData}
              onDataChange={setModbusDigitalData}
              type="modbus-digital"
            />
            <SignalTestTable
              title="5.3 Modbus Analog"
              data={modbusAnalogueData}
              onDataChange={setModbusAnalogueData}
              type="modbus-analog"
            />
          </div>
        );
      case 6:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">🔧 Combined Testing</h3>
            <div className="bg-white shadow rounded-lg p-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">Process Test</h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="form-label">Test Description</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Describe the process test performed"
                  />
                </div>
                <div>
                  <label className="form-label">Test Result</label>
                  <select className="form-select">
                    <option value="">Select result</option>
                    <option value="PASS">PASS</option>
                    <option value="FAIL">FAIL</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">SCADA Verification</h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="form-label">SCADA System</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="SCADA system name"
                  />
                </div>
                <div>
                  <label className="form-label">Verification Status</label>
                  <select className="form-select">
                    <option value="">Select status</option>
                    <option value="VERIFIED">VERIFIED</option>
                    <option value="FAILED">FAILED</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">Trends Testing</h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="form-label">Trend Analysis</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Describe trend analysis results"
                  />
                </div>
                <div>
                  <label className="form-label">Test Result</label>
                  <select className="form-select">
                    <option value="">Select result</option>
                    <option value="PASS">PASS</option>
                    <option value="FAIL">FAIL</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">SMS Alarms</h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="form-label">Alarm Configuration</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Describe SMS alarm configuration"
                  />
                </div>
                <div>
                  <label className="form-label">Test Result</label>
                  <select className="form-select">
                    <option value="">Select result</option>
                    <option value="PASS">PASS</option>
                    <option value="FAIL">FAIL</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );
      case 6:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">File Attachments</h3>
            <MultiFileUpload
              onFilesChange={setUploadedFiles}
              maxFiles={20}
              maxFileSize={10}
            />
          </div>
        );
      default:
        return (
          <div className="text-center py-8">
            <h3 className="text-lg font-medium text-gray-900">
              Step {currentStep}: {steps[currentStep - 1]}
            </h3>
            <p className="text-gray-500 mt-2">
              This step is under development. Use the navigation buttons to move between steps.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="section-header">
        <h1 className="section-title">Create New SAT Report</h1>
        <p className="section-subtitle">
          Follow the 9-step process to create a comprehensive Site Acceptance Test report
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <nav aria-label="Progress">
          <ol className="flex items-center">
            {steps.map((step, index) => (
              <li key={step} className={`relative ${index !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''}`}>
                <div className="flex items-center">
                  <div
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full ${
                      index + 1 <= currentStep
                        ? 'bg-primary-600 text-white'
                        : 'border-2 border-gray-300 bg-white text-gray-500'
                    }`}
                  >
                    <span className="text-sm font-medium">{index + 1}</span>
                  </div>
                  <span className="ml-4 text-sm font-medium text-gray-900 hidden sm:block">
                    {step}
                  </span>
                </div>
                {index !== steps.length - 1 && (
                  <div
                    className={`absolute top-4 left-4 -ml-px h-0.5 w-full ${
                      index + 1 < currentStep ? 'bg-primary-600' : 'bg-gray-300'
                    }`}
                  />
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          {renderStepContent()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
          >
            Previous
          </Button>
          
          <div className="flex space-x-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/reports')}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={handleExportDocument}
              className="inline-flex items-center"
            >
              <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
              Export DOCX
            </Button>

            {currentStep < totalSteps ? (
              <Button
                type="button"
                onClick={() => setCurrentStep(Math.min(totalSteps, currentStep + 1))}
              >
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                loading={isSubmitting}
              >
                Submit Report
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateReportPage;
