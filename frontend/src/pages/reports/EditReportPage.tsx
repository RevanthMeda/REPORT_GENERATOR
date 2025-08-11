import React from 'react';
import { useParams } from 'react-router-dom';

const EditReportPage: React.FC = () => {
  const { id } = useParams();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="section-header">
        <h1 className="section-title">Edit SAT Report</h1>
        <p className="section-subtitle">Report ID: {id}</p>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <p className="text-gray-500">Report editing functionality is under development.</p>
      </div>
    </div>
  );
};

export default EditReportPage;
