import React, { useState } from 'react';
import { CheckIcon, XIcon, InfoIcon } from 'lucide-react';
type Permission = {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
};
type Role = {
  id: string;
  name: string;
  description: string;
  color: string;
  users: number;
  permissions: string[];
};
type PermissionItemProps = {
  permission: Permission;
  selectedRoleIds: string[];
  roleHasPermission: (permissionId: string, roleId: string) => boolean;
  togglePermission: (permissionId: string, roleId: string) => void;
  roles: Role[];
};
const PermissionItem: React.FC<PermissionItemProps> = ({
  permission,
  selectedRoleIds,
  roleHasPermission,
  togglePermission,
  roles
}) => {
  const [showInfo, setShowInfo] = useState(false);
  return <div className="grid grid-cols-[1fr,auto] md:grid-cols-[1fr,repeat(auto-fit,minmax(80px,1fr))] border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
      <div className="p-3 text-sm text-gray-700 pl-10 relative flex items-center">
        <button onClick={() => setShowInfo(!showInfo)} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-indigo-600">
          <InfoIcon className="h-4 w-4" />
        </button>
        <div>
          <div className="font-medium">{permission.name}</div>
          {showInfo && <div className="mt-1 text-xs text-gray-500">
              {permission.description}
              <div className="mt-1 text-gray-400">ID: {permission.id}</div>
            </div>}
        </div>
      </div>
      {selectedRoleIds.map(roleId => {
      const hasPermission = roleHasPermission(permission.id, roleId);
      const role = roles.find(r => r.id === roleId);
      return <div key={roleId} className="p-3 text-center border-r border-gray-100 last:border-r-0" onClick={() => togglePermission(permission.id, roleId)}>
            {hasPermission ? <div className="flex justify-center">
                <div className="w-6 h-6 rounded-md bg-green-100 flex items-center justify-center cursor-pointer" style={{
            backgroundColor: `${role?.color}20` || undefined
          }}>
                  <CheckIcon className="h-4 w-4" style={{
              color: role?.color || '#16a34a'
            }} />
                </div>
              </div> : <div className="flex justify-center">
                <div className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center cursor-pointer hover:bg-gray-200">
                  <XIcon className="h-4 w-4 text-gray-400" />
                </div>
              </div>}
          </div>;
    })}
    </div>;
};
export default PermissionItem;