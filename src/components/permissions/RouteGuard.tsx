import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { usePermission } from '../../context/PermissionContext';
type RouteGuardProps = {
  children: React.ReactNode;
};
/**
 * A component that guards routes based on user permissions.
 * If the user doesn't have permission to access the current route, they are redirected.
 */
const RouteGuard: React.FC<RouteGuardProps> = ({
  children
}) => {
  const {
    canUserAccessRoute
  } = usePermission();
  const location = useLocation();
  // Check if user has permission to access this route
  const hasAccess = canUserAccessRoute(location.pathname);
  if (!hasAccess) {
    // Redirect to dashboard or another safe route
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};
export default RouteGuard;