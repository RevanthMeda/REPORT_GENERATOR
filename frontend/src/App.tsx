import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

// Components
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LoadingSpinner from '@/components/common/LoadingSpinner';

// Pages
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import ReportsPage from '@/pages/reports/ReportsPage';
import ReportTypeSelectionPage from '@/pages/reports/ReportTypeSelectionPage';
import CreateReportPage from '@/pages/reports/CreateReportPage';
import EditReportPage from '@/pages/reports/EditReportPage';
import ViewReportPage from '@/pages/reports/ViewReportPage';
import ApprovalsPage from '@/pages/approvals/ApprovalsPage';
import UsersPage from '@/pages/users/UsersPage';
import ProfilePage from '@/pages/profile/ProfilePage';
import NotFoundPage from '@/pages/NotFoundPage';

// Hooks and Store
import { useAuth, useAuthActions } from '@/store/authStore';
import { UserRole } from '@/types';

// Styles
import './index.css';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { refreshToken } = useAuthActions();

  // Initialize auth state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token && !isAuthenticated) {
        try {
          await refreshToken();
        } catch (error) {
          console.error('Failed to refresh token on app init:', error);
        }
      }
    };

    initializeAuth();
  }, [isAuthenticated, refreshToken]);

  // Show loading spinner during initial auth check
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="App">
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
              }
            />
            <Route
              path="/register"
              element={
                isAuthenticated ? <Navigate to="/dashboard" replace /> : <RegisterPage />
              }
            />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* Dashboard */}
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />

              {/* Reports */}
              <Route path="reports" element={<ReportsPage />} />
              <Route path="reports/select-type" element={<ReportTypeSelectionPage />} />
              <Route path="reports/create" element={<CreateReportPage />} />
              <Route path="reports/:id" element={<ViewReportPage />} />
              <Route path="reports/:id/edit" element={<EditReportPage />} />

              {/* Approvals - Only for managers */}
              <Route
                path="approvals"
                element={
                  <ProtectedRoute roles={[UserRole.PROJECT_MANAGER, UserRole.TECHNICAL_MANAGER]}>
                    <ApprovalsPage />
                  </ProtectedRoute>
                }
              />

              {/* Users - Only for technical managers */}
              <Route
                path="users"
                element={
                  <ProtectedRoute roles={[UserRole.TECHNICAL_MANAGER]}>
                    <UsersPage />
                  </ProtectedRoute>
                }
              />

              {/* Profile */}
              <Route path="profile" element={<ProfilePage />} />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Catch all - redirect to login if not authenticated */}
            <Route
              path="*"
              element={
                isAuthenticated ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
          </Routes>

          {/* Toast notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#22c55e',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </Router>
    </QueryClientProvider>
  );
};

export default App;
