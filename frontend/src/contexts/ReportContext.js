import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';

const ReportContext = createContext();

export const useReport = () => {
  const context = useContext(ReportContext);
  if (!context) {
    throw new Error('useReport must be used within a ReportProvider');
  }
  return context;
};

export const ReportProvider = ({ children }) => {
  const { getAuthHeaders } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/v1/reports', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
      });

      const data = await response.json();
      if (data.success) {
        setReports(data.data.reports);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const createReport = async (reportData) => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(reportData),
      });

      const data = await response.json();
      if (data.success) {
        await fetchReports(); // Refresh reports list
      }
      return data;
    } catch (error) {
      console.error('Error creating report:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const updateReport = async (reportId, reportData) => {
    try {
      const response = await fetch(`http://localhost:5000/api/v1/reports/${reportId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(reportData),
      });

      const data = await response.json();
      if (data.success) {
        await fetchReports(); // Refresh reports list
      }
      return data;
    } catch (error) {
      console.error('Error updating report:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const submitReport = async (reportId, assignedTo) => {
    try {
      const response = await fetch(`http://localhost:5000/api/v1/reports/${reportId}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ assignedTo }),
      });

      const data = await response.json();
      if (data.success) {
        await fetchReports(); // Refresh reports list
      }
      return data;
    } catch (error) {
      console.error('Error submitting report:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const approveReport = async (reportId, assignedTo = null) => {
    try {
      const response = await fetch(`http://localhost:5000/api/v1/reports/${reportId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ assignedTo }),
      });

      const data = await response.json();
      if (data.success) {
        await fetchReports(); // Refresh reports list
      }
      return data;
    } catch (error) {
      console.error('Error approving report:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const exportReport = async (reportId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/v1/reports/${reportId}/export`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        // Get filename from response headers or use default
        const contentDisposition = response.headers.get('content-disposition');
        let filename = 'SAT_Report.docx';
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="(.+)"/);
          if (filenameMatch) {
            filename = filenameMatch[1];
          }
        }
        
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        return { success: true };
      } else {
        const data = await response.json();
        return { success: false, error: data.error || 'Export failed' };
      }
    } catch (error) {
      console.error('Error exporting report:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const value = {
    reports,
    loading,
    fetchReports,
    createReport,
    updateReport,
    submitReport,
    approveReport,
    exportReport,
  };

  return (
    <ReportContext.Provider value={value}>
      {children}
    </ReportContext.Provider>
  );
};
