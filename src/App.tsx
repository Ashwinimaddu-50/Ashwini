import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { StudentsPage } from './pages/StudentsPage';
import { StudentRegistrationPage } from './pages/StudentRegistrationPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { ApaarVerificationPage } from './pages/ApaarVerificationPage';
import { InstitutionsPage } from './pages/InstitutionsPage';
import { AcademicRecordsPage } from './pages/AcademicRecordsPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { VerificationRequestsPage } from './pages/VerificationRequestsPage';
import { ReportsPage } from './pages/ReportsPage';
import { UsersPage } from './pages/UsersPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';

const ProtectedRoute: React.FC<{ routePath: string; children: React.ReactNode }> = ({
  routePath,
  children,
}) => {
  const { currentUser, canAccessRoute } = useApp();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (!canAccessRoute(routePath)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Layout>{children}</Layout>;
};

const AppRoutes: React.FC = () => {
  const { currentUser } = useApp();

  return (
    <Routes>
      <Route
        path="/login"
        element={currentUser ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route
        path="/"
        element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />}
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute routePath="/dashboard">
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/students"
        element={
          <ProtectedRoute routePath="/students">
            <StudentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/students/:id"
        element={
          <ProtectedRoute routePath="/students">
            <StudentProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/register-student"
        element={
          <ProtectedRoute routePath="/register-student">
            <StudentRegistrationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/apaar-verification"
        element={
          <ProtectedRoute routePath="/apaar-verification">
            <ApaarVerificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institutions"
        element={
          <ProtectedRoute routePath="/institutions">
            <InstitutionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/academic-records"
        element={
          <ProtectedRoute routePath="/academic-records">
            <AcademicRecordsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/documents"
        element={
          <ProtectedRoute routePath="/documents">
            <DocumentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/verification-requests"
        element={
          <ProtectedRoute routePath="/verification-requests">
            <VerificationRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute routePath="/reports">
            <ReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute routePath="/users">
            <UsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/audit-logs"
        element={
          <ProtectedRoute routePath="/audit-logs">
            <AuditLogsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute routePath="/settings">
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="*"
        element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />}
      />
    </Routes>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
        <ToastContainer />
      </AppProvider>
    </BrowserRouter>
  );
}
