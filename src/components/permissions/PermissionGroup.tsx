import React from 'react';
import { ChevronDownIcon, ChevronRightIcon, CheckIcon, XIcon, InfoIcon } from 'lucide-react';
import PermissionItem from './PermissionItem';
type Permission = {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
};
type PermissionGroup = {
  id: string;
  name: string;
  permissions: Permission[];
};
type Role = {
  id: string;
  name: string;
  description: string;
  color: string;
  users: number;
  permissions: string[];
};
type PermissionGroupProps = {
  group: PermissionGroup;
  selectedRoleIds: string[];
  roleHasPermission: (permissionId: string, roleId: string) => boolean;
  togglePermission: (permissionId: string, roleId: string) => void;
  togglePermissionGroup: (groupId: string, roleId: string) => void;
  getGroupPermissionStatus: (groupId: string, roleId: string) => {
    hasAll: boolean;
    hasPartial: boolean;
    count: number;
  };
  expanded: boolean;
  toggleExpansion: () => void;
  roles: Role[];
};
const PermissionGroup: React.FC<PermissionGroupProps> = ({
  group,
  selectedRoleIds,
  roleHasPermission,
  togglePermission,
  togglePermissionGroup,
  getGroupPermissionStatus,
  expanded,
  toggleExpansion,
  roles
}) => {
  return <div className="bg-white">
      {/* Group header */}
      <div className="grid grid-cols-[1fr,auto] md:grid-cols-[1fr,repeat(auto-fit,minmax(80px,1fr))] border-b border-gray-200 hover:bg-gray-50 cursor-pointer" onClick={toggleExpansion}>
        <div className="p-3 font-medium text-gray-800 flex items-center">
          {expanded ? <ChevronDownIcon className="h-4 w-4 mr-2 text-gray-500" /> : <ChevronRightIcon className="h-4 w-4 mr-2 text-gray-500" />}
          {group.name}
          <span className="ml-2 text-xs text-gray-500 font-normal">
            ({group.permissions.length})
          </span>
        </div>
        {selectedRoleIds.map(roleId => {
        const status = getGroupPermissionStatus(group.id, roleId);
        const role = roles.find(r => r.id === roleId);
        return <div key={roleId} className="p-3 text-center border-r border-gray-200 last:border-r-0" onClick={e => {
          e.stopPropagation();
          togglePermissionGroup(group.id, roleId);
        }}>
              {status.hasAll ? <div className="flex justify-center">
                  <div className="w-6 h-6 rounded-md bg-green-100 flex items-center justify-center" style={{
              backgroundColor: `${role?.color}20` || undefined
            }}>
                    <CheckIcon className="h-4 w-4" style={{
                color: role?.color || '#16a34a'
              }} />
                  </div>
                </div> : status.hasPartial ? <div className="flex justify-center">
                  <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{
              backgroundColor: `${role?.color}15` || '#e5e7eb'
            }}>
                    <span className="text-xs font-medium" style={{
                color: role?.color || '#4b5563'
              }}>
                      {status.count}
                    </span>
                  </div>
                </div> : <div className="flex justify-center">
                  <div className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center">
                    <XIcon className="h-4 w-4 text-gray-400" />
                  </div>
                </div>}
            </div>;
      })}
      </div>
      {/* Group permissions */}
      {expanded && <div className="divide-y divide-gray-100">
          {group.permissions.map(permission => <PermissionItem key={permission.id} permission={permission} selectedRoleIds={selectedRoleIds} roleHasPermission={roleHasPermission} togglePermission={togglePermission} roles={roles} />)}
        </div>}
    </div>;
};
export default PermissionGroup;