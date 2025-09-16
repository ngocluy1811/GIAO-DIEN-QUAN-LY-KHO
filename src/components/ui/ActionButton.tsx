import React from 'react';
import { usePermission } from '../../context/PermissionContext';
type ActionButtonProps = {
  permissionId: string;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
};
/**
 * A button component that is only rendered if the user has the specified permission
 */
const ActionButton: React.FC<ActionButtonProps> = ({
  permissionId,
  children,
  onClick,
  className = '',
  disabled = false
}) => {
  const {
    hasPermission
  } = usePermission();
  if (!hasPermission(permissionId)) {
    return null;
  }
  return <button onClick={onClick} className={className} disabled={disabled}>
      {children}
    </button>;
};
export default ActionButton;