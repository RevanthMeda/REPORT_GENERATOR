import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ReportProvider } from './contexts/ReportContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ReportsPage from './pages/ReportsPage';
import ReportTypeSelectionPage from './pages/ReportTypeSelectionPage';
import CreateSATReportPage from './pages/CreateSATReportPage';
import ViewReportPage from './pages/ViewReportPage';
import UserManagementPage from './pages/UserManagementPage';
import Layout from './components/Layout';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <ReportProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout>
                    <Navigate to="/dashboard" replace />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <DashboardPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/reports" element={
                <ProtectedRoute>
                  <Layout>
                    <ReportsPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/reports/select-type" element={
                <ProtectedRoute>
                  <Layout>
                    <ReportTypeSelectionPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/reports/create/sat" element={
                <ProtectedRoute>
                  <Layout>
                    <CreateSATReportPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/reports/:id/view" element={
                <ProtectedRoute>
                  <Layout>
                    <ViewReportPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/reports/:id/edit" element={
                <ProtectedRoute>
                  <Layout>
                    <CreateSATReportPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/users" element={
                <ProtectedRoute requiredRole="ADMIN">
                  <Layout>
                    <UserManagementPage />
                  </Layout>
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </Router>
      </ReportProvider>
    </AuthProvider>
  );
}

export default App;
