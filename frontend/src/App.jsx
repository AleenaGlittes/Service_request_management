import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { useAuth } from '@/hooks/useAuth';
import {
  ProtectedRoute,
  PublicOnlyRoute,
  getHomeRouteForRole,
} from '@/routes/ProtectedRoute';
import { PageLoader } from '@/components/common/Loader';
import { Toaster } from '@/components/ui/toaster';
import { LoginPage } from '@/pages/LoginPage';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminRequestsPage } from '@/pages/admin/AdminRequestsPage';
import { AdminEmployeesPage } from '@/pages/admin/AdminEmployeesPage';
import { EmployeeDashboard } from '@/pages/employee/EmployeeDashboard';
import { EmployeeRequestsPage } from '@/pages/employee/EmployeeRequestsPage';
import { ROLES } from '@/utils/formatters';

function RootRedirect() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <PageLoader label="Loading application..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getHomeRouteForRole(user.role)} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/requests"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <AdminRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/employees"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <AdminEmployeesPage />
              </ProtectedRoute>
            }
          />

          {/* Employee routes */}
          <Route
            path="/employee/dashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.EMPLOYEE]}>
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employee/requests"
            element={
              <ProtectedRoute allowedRoles={[ROLES.EMPLOYEE]}>
                <EmployeeRequestsPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<RootRedirect />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}
