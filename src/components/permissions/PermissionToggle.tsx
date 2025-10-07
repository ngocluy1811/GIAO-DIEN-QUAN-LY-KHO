import React, { useState } from 'react';
// import { Switch } from '@headlessui/react'; // Package not installed
import { permissionService } from '../../services/PermissionService';

interface PermissionToggleProps {
  role: string;
  permissionKey: string;
  permissionName: string;
  module: string;
  isEnabled: boolean;
  onToggle?: (permissionKey: string, isEnabled: boolean) => void;
}

const PermissionToggle: React.FC<PermissionToggleProps> = ({
  role,
  permissionKey,
  permissionName,
  module,
  isEnabled,
  onToggle
}) => {
  const [loading, setLoading] = useState(false);
  const [enabled, setEnabled] = useState(isEnabled);

  const handleToggle = async (checked: boolean) => {
    setLoading(true);
    try {
      const success = await permissionService.togglePermission(role, permissionKey, checked);
      if (success) {
        setEnabled(checked);
        onToggle?.(permissionKey, checked);
      } else {
        // Revert on failure
        setEnabled(!checked);
      }
    } catch (error) {
      console.error('Error toggling permission:', error);
      // Revert on error
      setEnabled(!checked);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-between py-2 px-4 border-b border-gray-200">
      <div className="flex-1">
        <div className="text-sm font-medium text-gray-900">{permissionName}</div>
        <div className="text-xs text-gray-500">{module}</div>
      </div>
      <div className="flex items-center">
        <button
          onClick={() => handleToggle(!enabled)}
          disabled={loading}
          className={`${
            enabled ? 'bg-blue-600' : 'bg-gray-200'
          } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50`}
        >
          <span
            className={`${
              enabled ? 'translate-x-6' : 'translate-x-1'
            } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
          />
        </button>
        {loading && (
          <div className="ml-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionToggle;
