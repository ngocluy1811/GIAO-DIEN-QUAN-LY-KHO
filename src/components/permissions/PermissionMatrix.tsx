import React, { useEffect, useState } from 'react';
import { ShieldIcon, CheckIcon, XIcon, InfoIcon, AlertCircleIcon, Search, SaveIcon, RefreshCwIcon, CheckCircleIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { toast } from 'sonner';
import { useNotification } from '../modals/NotificationSystem';
import PermissionGroup from './PermissionGroup';
const PermissionMatrix = () => {
  const {
    roles,
    updateRole,
    getPermissionGroups,
    hasPermission,
    currentUserRole
  } = usePermission();
  const {
    showNotification
  } = useNotification();
  const [permissionGroups, setPermissionGroups] = useState(getPermissionGroups());
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredGroups, setFilteredGroups] = useState(permissionGroups);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [pendingChanges, setPendingChanges] = useState(false);
  const [originalRoles, setOriginalRoles] = useState(roles);
  const [showSuccess, setShowSuccess] = useState(false);
  // Initialize expanded groups
  useEffect(() => {
    const initialExpandedState: Record<string, boolean> = {};
    permissionGroups.forEach(group => {
      initialExpandedState[group.id] = true;
    });
    setExpandedGroups(initialExpandedState);
  }, []);
  // Filter permissions based on search query
  useEffect(() => {
    if (!searchQuery) {
      setFilteredGroups(permissionGroups);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = permissionGroups.map(group => {
      // Check if group name matches
      if (group.name.toLowerCase().includes(query)) {
        return group;
      }
      // Check if any permission in the group matches
      const filteredPermissions = group.permissions.filter(permission => permission.name.toLowerCase().includes(query) || permission.description.toLowerCase().includes(query) || permission.id.toLowerCase().includes(query));
      if (filteredPermissions.length > 0) {
        return {
          ...group,
          permissions: filteredPermissions
        };
      }
      return null;
    }).filter(Boolean) as typeof permissionGroups;
    setFilteredGroups(filtered);
  }, [searchQuery, permissionGroups]);
  // Select all roles if none selected
  useEffect(() => {
    if (selectedRoleIds.length === 0 && roles.length > 0) {
      setSelectedRoleIds([roles[0].id]);
    }
  }, [roles]);
  // Toggle role selection
  const toggleRoleSelection = (roleId: string) => {
    setSelectedRoleIds(prev => {
      if (prev.includes(roleId)) {
        return prev.filter(id => id !== roleId);
      } else {
        return [...prev, roleId];
      }
    });
  };
  // Toggle permission for a role
  const togglePermission = (permissionId: string, roleId: string) => {
    if (!hasPermission('manage_permissions')) {
      showNotification({
        message: 'Bạn không có quyền thay đổi phân quyền',
        type: 'error',
        duration: 3000
      });
      return;
    }
    // Find the role
    const roleIndex = roles.findIndex(role => role.id === roleId);
    if (roleIndex === -1) return;
    const role = roles[roleIndex];
    // Special case for 'all' permission
    if (permissionId === 'all') {
      const updatedRole = {
        ...role,
        permissions: role.permissions.includes('all') ? role.permissions.filter(p => p !== 'all') : ['all']
      };
      const updatedRoles = [...roles];
      updatedRoles[roleIndex] = updatedRole;
      updateRole(updatedRole);
      setPendingChanges(true);
      return;
    }
    // If role has 'all' permission and we're adding a specific one, remove 'all'
    let updatedPermissions = [...role.permissions];
    if (role.permissions.includes('all')) {
      // If removing from all permissions, we need to add all other permissions except this one
      const allPermissionIds = getAllPermissionIds();
      updatedPermissions = allPermissionIds.filter(id => id !== permissionId && id !== 'all');
    } else {
      // Normal toggle
      if (updatedPermissions.includes(permissionId)) {
        updatedPermissions = updatedPermissions.filter(p => p !== permissionId);
      } else {
        updatedPermissions.push(permissionId);
      }
    }
    const updatedRole = {
      ...role,
      permissions: updatedPermissions
    };
    const updatedRoles = [...roles];
    updatedRoles[roleIndex] = updatedRole;
    updateRole(updatedRole);
    setPendingChanges(true);
  };
  // Get all permission IDs from all groups
  const getAllPermissionIds = () => {
    return permissionGroups.flatMap(group => group.permissions.map(permission => permission.id));
  };
  // Check if a role has a specific permission
  const roleHasPermission = (permissionId: string, roleId: string) => {
    const role = roles.find(role => role.id === roleId);
    if (!role) return false;
    // If role has 'all' permission, it has all permissions
    if (role.permissions.includes('all')) return true;
    return role.permissions.includes(permissionId);
  };
  // Toggle a permission group for a role
  const togglePermissionGroup = (groupId: string, roleId: string) => {
    if (!hasPermission('manage_permissions')) {
      showNotification({
        message: 'Bạn không có quyền thay đổi phân quyền',
        type: 'error',
        duration: 3000
      });
      return;
    }
    const group = permissionGroups.find(g => g.id === groupId);
    if (!group) return;
    const roleIndex = roles.findIndex(role => role.id === roleId);
    if (roleIndex === -1) return;
    const role = roles[roleIndex];
    // Check if all permissions in the group are already assigned to the role
    const permissionIds = group.permissions.map(p => p.id);
    const allAssigned = permissionIds.every(id => role.permissions.includes(id) || role.permissions.includes('all'));
    let updatedPermissions: string[];
    if (allAssigned) {
      // Remove all permissions in the group
      if (role.permissions.includes('all')) {
        // If the role has 'all' permission, we need to add all other permissions except these
        const allPermissionIds = getAllPermissionIds();
        const groupPermissionIds = new Set(permissionIds);
        updatedPermissions = allPermissionIds.filter(id => !groupPermissionIds.has(id) && id !== 'all');
      } else {
        // Normal removal
        updatedPermissions = role.permissions.filter(id => !permissionIds.includes(id));
      }
    } else {
      // Add all permissions in the group
      if (role.permissions.includes('all')) {
        // If the role has 'all' permission, keep it as is
        updatedPermissions = role.permissions;
      } else {
        // Add all permissions from the group that aren't already included
        updatedPermissions = [...new Set([...role.permissions, ...permissionIds])];
      }
    }
    const updatedRole = {
      ...role,
      permissions: updatedPermissions
    };
    const updatedRoles = [...roles];
    updatedRoles[roleIndex] = updatedRole;
    updateRole(updatedRole);
    setPendingChanges(true);
  };
  // Calculate group permission status for a role
  const getGroupPermissionStatus = (groupId: string, roleId: string) => {
    const group = permissionGroups.find(g => g.id === groupId);
    if (!group) return {
      hasAll: false,
      hasPartial: false,
      count: 0
    };
    const role = roles.find(role => role.id === roleId);
    if (!role) return {
      hasAll: false,
      hasPartial: false,
      count: 0
    };
    // If role has 'all' permission, it has all permissions
    if (role.permissions.includes('all')) {
      return {
        hasAll: true,
        hasPartial: false,
        count: group.permissions.length
      };
    }
    const permissionIds = group.permissions.map(p => p.id);
    const assignedCount = permissionIds.filter(id => role.permissions.includes(id)).length;
    return {
      hasAll: assignedCount === permissionIds.length && permissionIds.length > 0,
      hasPartial: assignedCount > 0 && assignedCount < permissionIds.length,
      count: assignedCount
    };
  };
  // Toggle expansion of a permission group
  const toggleGroupExpansion = (groupId: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };
  // Save changes
  const saveChanges = () => {
    try {
      // In a real app, you would save changes to the server here
      // For now, we'll just update the original roles reference
      setOriginalRoles([...roles]);
      setPendingChanges(false);
      // Show success message
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      showNotification({
        message: 'Đã lưu thay đổi phân quyền thành công',
        type: 'success',
        duration: 3000
      });
      toast.success('Đã lưu thay đổi phân quyền thành công');
    } catch (error) {
      console.error('Lỗi khi lưu phân quyền:', error);
      showNotification({
        message: `Có lỗi xảy ra khi lưu phân quyền: ${error}`,
        type: 'error',
        duration: 5000
      });
      toast.error(`Có lỗi xảy ra khi lưu phân quyền: ${error}`);
    }
  };
  // Discard changes
  const discardChanges = () => {
    // Restore original roles
    originalRoles.forEach(originalRole => {
      updateRole(originalRole);
    });
    setPendingChanges(false);
    showNotification({
      message: 'Đã hủy các thay đổi phân quyền',
      type: 'info',
      duration: 3000
    });
    toast.info('Đã hủy các thay đổi phân quyền');
  };
  return <div className="space-y-6">
      {/* Header with search and actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h3 className="text-lg font-medium flex items-center">
          <ShieldIcon className="h-5 w-5 mr-2 text-indigo-600" />
          Ma trận phân quyền chi tiết
        </h3>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <input type="text" placeholder="Tìm kiếm quyền..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
          {pendingChanges && <div className="flex gap-2">
              <button onClick={saveChanges} className="bg-indigo-600 text-white px-3 py-2 rounded-md flex items-center hover:bg-indigo-700">
                <SaveIcon className="h-4 w-4 mr-2" />
                Lưu thay đổi
              </button>
              <button onClick={discardChanges} className="bg-gray-100 text-gray-700 px-3 py-2 rounded-md flex items-center hover:bg-gray-200">
                <RefreshCwIcon className="h-4 w-4 mr-2" />
                Hủy thay đổi
              </button>
            </div>}
        </div>
      </div>

      {/* Success message */}
      {showSuccess && <div className="bg-green-50 text-green-800 p-4 rounded-md flex items-start">
          <CheckCircleIcon className="h-5 w-5 mr-2 text-green-500 mt-0.5" />
          <div>
            <p className="font-medium">Đã lưu thay đổi thành công!</p>
            <p className="text-sm">
              Các phân quyền mới đã được cập nhật và sẽ có hiệu lực ngay lập
              tức.
            </p>
          </div>
        </div>}

      {/* Role selection */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
        <h4 className="text-sm font-medium mb-3 flex items-center">
          <InfoIcon className="h-4 w-4 mr-2 text-gray-500" />
          Chọn vai trò để phân quyền
        </h4>
        <div className="flex flex-wrap gap-2">
          {roles.map(role => <button key={role.id} onClick={() => toggleRoleSelection(role.id)} className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center 
                ${selectedRoleIds.includes(role.id) ? 'bg-indigo-100 text-indigo-800 border-2 border-indigo-300' : 'bg-gray-100 text-gray-800 border border-gray-300 hover:bg-gray-200'}`} style={{
          backgroundColor: selectedRoleIds.includes(role.id) ? `${role.color}20` : undefined,
          borderColor: selectedRoleIds.includes(role.id) ? role.color : undefined,
          color: selectedRoleIds.includes(role.id) ? role.color : undefined
        }}>
              <span className="w-2 h-2 rounded-full mr-2" style={{
            backgroundColor: role.color
          }}></span>
              {role.name}
              <span className="ml-2 bg-white bg-opacity-50 text-xs px-1.5 rounded-full">
                {role.users || 0}
              </span>
            </button>)}
        </div>
        {selectedRoleIds.length === 0 && <div className="mt-3 bg-yellow-50 text-yellow-800 p-3 rounded-md text-sm flex items-center">
            <AlertCircleIcon className="h-4 w-4 mr-2 text-yellow-600" />
            Vui lòng chọn ít nhất một vai trò để phân quyền
          </div>}
      </div>

      {/* Permissions matrix */}
      {selectedRoleIds.length > 0 && <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1fr,auto] md:grid-cols-[1fr,repeat(auto-fit,minmax(80px,1fr))] border-b border-gray-200">
            <div className="p-3 font-medium text-gray-700 bg-gray-50 border-r border-gray-200">
              Quyền
            </div>
            {selectedRoleIds.map(roleId => {
          const role = roles.find(r => r.id === roleId);
          if (!role) return null;
          return <div key={roleId} className="p-3 font-medium text-center border-r border-gray-200 last:border-r-0 bg-gray-50" style={{
            color: role.color
          }}>
                  <div className="flex flex-col items-center">
                    <span className="w-3 h-3 rounded-full mb-1" style={{
                backgroundColor: role.color
              }}></span>
                    {role.name}
                  </div>
                </div>;
        })}
          </div>

          {/* Permission groups */}
          <div className="divide-y divide-gray-200">
            {filteredGroups.length === 0 ? <div className="p-6 text-center text-gray-500">
                <AlertCircleIcon className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                <p>Không tìm thấy quyền nào phù hợp với tìm kiếm</p>
                <button className="mt-2 text-indigo-600 hover:text-indigo-800" onClick={() => setSearchQuery('')}>
                  Xóa tìm kiếm
                </button>
              </div> : filteredGroups.map(group => <PermissionGroup key={group.id} group={group} selectedRoleIds={selectedRoleIds} roleHasPermission={roleHasPermission} togglePermission={togglePermission} togglePermissionGroup={togglePermissionGroup} getGroupPermissionStatus={getGroupPermissionStatus} expanded={expandedGroups[group.id] || false} toggleExpansion={() => toggleGroupExpansion(group.id)} roles={roles} />)}
          </div>
        </div>}

      {/* Legend */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
        <h4 className="text-sm font-medium mb-3">Chú thích</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center">
            <CheckIcon className="h-4 w-4 text-green-600 mr-2" />
            <span className="text-sm text-gray-600">Đã cấp quyền</span>
          </div>
          <div className="flex items-center">
            <XIcon className="h-4 w-4 text-red-600 mr-2" />
            <span className="text-sm text-gray-600">Chưa cấp quyền</span>
          </div>
          <div className="flex items-center">
            <div className="h-4 w-4 bg-indigo-200 rounded-sm mr-2"></div>
            <span className="text-sm text-gray-600">
              Một phần quyền trong nhóm
            </span>
          </div>
        </div>
      </div>
    </div>;
};
export default PermissionMatrix;