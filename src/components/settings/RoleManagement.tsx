import React from 'react';
import { usePermission } from '../../context/PermissionContext';
import { PlusIcon, EditIcon, TrashIcon, UsersIcon, ShieldIcon } from 'lucide-react';
const RoleManagement = () => {
  const {
    roles,
    getPermissionGroups
  } = usePermission();
  const permissionGroups = getPermissionGroups();
  return <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">
          Quản lý phân quyền
        </h2>
        <button className="px-3 py-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center">
          <PlusIcon className="h-4 w-4 mr-1" />
          Thêm vai trò
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {roles.map(role => <div key={role.id} className="border rounded-lg shadow-sm bg-white overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center" style={{
          backgroundColor: `${role.color}15`
        }}>
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3" style={{
              backgroundColor: `${role.color}30`
            }}>
                  <ShieldIcon className="h-5 w-5" style={{
                color: role.color
              }} />
                </div>
                <div>
                  <h3 className="font-medium text-lg">{role.name}</h3>
                  <p className="text-sm text-gray-500">{role.description}</p>
                </div>
              </div>
              <div className="flex items-center">
                <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full flex items-center mr-2">
                  <UsersIcon className="h-3 w-3 mr-1" />
                  {role.users}
                </span>
                <div className="flex space-x-1">
                  <button className="p-1 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded">
                    <EditIcon className="h-4 w-4" />
                  </button>
                  {role.id !== 'admin' && <button className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded">
                      <TrashIcon className="h-4 w-4" />
                    </button>}
                </div>
              </div>
            </div>
            <div className="p-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Quyền:</h4>
              <div className="flex flex-wrap gap-1">
                {role.permissions.includes('all') ? <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded">
                    Tất cả quyền
                  </span> : permissionGroups.flatMap(group => group.permissions.filter(permission => role.permissions.includes(permission.id)).map(permission => <span key={permission.id} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                          {permission.name}
                        </span>))}
              </div>
            </div>
          </div>)}
      </div>
    </div>;
};
export default RoleManagement;