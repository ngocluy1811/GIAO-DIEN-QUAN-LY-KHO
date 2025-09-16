import React from 'react';
import { usePermission } from '../../context/PermissionContext';
type PermissionGuardProps = {
  permissionId: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
};
/**
 * A component that conditionally renders its children based on whether
 * the current user has the specified permission.
 */
const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permissionId,
  children,
  fallback = null
}) => {
  const {
    hasPermission
  } = usePermission();
  if (hasPermission(permissionId)) {
    return <>{children}</>;
  }
  return <>{fallback}</>;
};
export default PermissionGuard;