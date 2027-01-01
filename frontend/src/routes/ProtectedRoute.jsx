import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ROLES } from '@/utils/formatters';
import { PageLoader } from '@/components/common/Loader';

export function getHomeRouteForRole(role) {
  return role === ROLES.ADMIN ? '/admin/dashboard' : '/employee/dashboard';
}

export function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoader label="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  }

  return children;
}

export function PublicOnlyRoute({ children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <PageLoader label="Loading application..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={getHomeRouteForRole(user.role)} replace />;
  }

  return children;
}
