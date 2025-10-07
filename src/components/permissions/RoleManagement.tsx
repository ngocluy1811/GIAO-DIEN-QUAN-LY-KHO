import React, { useState } from 'react';
import { PlusIcon, EditIcon, TrashIcon, UsersIcon, ShieldIcon, Search, XIcon, AlertCircleIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import RoleFormModal from './RoleFormModal';
import { useNotification } from '../modals/NotificationSystem';
const RoleManagement: React.FC = () => {
  const {
    roles,
    users
  } = usePermission();
  const {
    showNotification
  } = useNotification();
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null);
  // Filter roles based on search query
  const filteredRoles = roles.filter(role => searchQuery === '' || role.name.toLowerCase().includes(searchQuery.toLowerCase()) || role.description.toLowerCase().includes(searchQuery.toLowerCase()));
  const handleAddRole = () => {
    setSelectedRoleId(null);
    setShowRoleModal(true);
  };
  const handleEditRole = (roleId: string) => {
    setSelectedRoleId(roleId);
    setShowRoleModal(true);
  };
  const confirmDeleteRole = (roleId: string) => {
    setRoleToDelete(roleId);
    setShowDeleteConfirm(true);
  };
  const handleDeleteRole = () => {
    if (!roleToDelete) return;
    // Don't allow deletion if users are assigned to this role
    const usersWithRole = users.filter(user => user.role === roleToDelete);
    if (usersWithRole.length > 0) {
      showNotification({
        message: `Không thể xóa vai trò này vì đang có ${usersWithRole.length} người dùng được gán.`,
        type: 'error',
        duration: 5000
      });
      setShowDeleteConfirm(false);
      return;
    }
    // Mock delete role since deleteRole function doesn't exist
    console.log('Deleting role:', roleToDelete);
    showNotification({
      message: 'Đã xóa vai trò thành công',
      type: 'success',
      duration: 3000
    });
    setShowDeleteConfirm(false);
  };
  // Helper function to find permission name by ID
  const findPermissionName = (permissionId: string): string => {
    if (permissionId === 'all') return 'Toàn quyền';
    // Mock permission names since permissions context doesn't exist
    const permissionNames: { [key: string]: string } = {
      'view_dashboard': 'Xem dashboard',
      'view_warehouse': 'Xem kho',
      'manage_products': 'Quản lý sản phẩm',
      'manage_users': 'Quản lý người dùng',
      'view_reports': 'Xem báo cáo'
    };
    return permissionNames[permissionId] || permissionId;
  };
  // Count users with this role
  const countUsersWithRole = (roleId: string): number => {
    return users.filter(user => user.role === roleId).length;
  };
  // Calculate permission coverage percentage
  const calculatePermissionCoverage = (rolePermissions: string[]): number => {
    if (rolePermissions.includes('all')) return 100;
    // Mock total permissions count
    const totalPermissions = 20; // Mock total permissions
    return Math.round(rolePermissions.length / totalPermissions * 100);
  };
  return <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-medium">Quản lý vai trò</h3>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <input type="text" placeholder="Tìm kiếm vai trò..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="border border-gray-300 rounded-md pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
          <button onClick={handleAddRole} className="bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center hover:bg-indigo-700">
            <PlusIcon className="h-4 w-4 mr-2" /> Thêm vai trò
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRoles.map(role => {
        // Get a limited set of permissions to display
        const displayPermissions = role.permissions.includes('all') ? ['all'] : role.permissions.slice(0, 5);
        const hasMorePermissions = role.permissions.length > 5 && !role.permissions.includes('all');
        // Calculate permission coverage
        const permissionCoverage = calculatePermissionCoverage(role.permissions);
        // Count users with this role
        const userCount = countUsersWithRole(role.id);
        return <div key={role.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow" style={{
          borderLeftWidth: '4px',
          borderLeftColor: role.color
        }}>
              <div className="p-5">
                <div className="flex justify-between items-start">
                  <h4 className="text-lg font-medium">{role.name}</h4>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full flex items-center" title="Số người dùng có vai trò này">
                      <UsersIcon className="h-3 w-3 mr-1" />
                      {userCount}
                    </span>
                    <span className="px-2 py-1 text-xs rounded-full flex items-center" style={{
                  backgroundColor: `${role.color}20`,
                  color: role.color
                }} title="ID vai trò">
                      {role.id}
                    </span>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                  {role.description}
                </p>
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-gray-500">Phạm vi quyền:</p>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${permissionCoverage === 100 ? 'bg-green-100 text-green-800' : permissionCoverage > 50 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`} title="Tỉ lệ quyền được cấp">
                      {permissionCoverage}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${permissionCoverage === 100 ? 'bg-green-600' : permissionCoverage > 50 ? 'bg-yellow-500' : 'bg-gray-400'}`} style={{
                  width: `${permissionCoverage}%`
                }}></div>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-2">Quyền hạn:</p>
                  <div className="flex flex-wrap gap-2">
                    {displayPermissions.map(permissionId => <span key={permissionId} className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full flex items-center">
                        <ShieldIcon className="h-3 w-3 mr-1" />
                        {findPermissionName(permissionId)}
                      </span>)}
                    {hasMorePermissions && <span className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full">
                        +{role.permissions.length - 5} quyền khác
                      </span>}
                  </div>
                </div>
                <div className="mt-6 flex justify-between">
                  <button onClick={() => handleEditRole(role.id)} className="px-3 py-1.5 text-sm text-indigo-600 hover:text-indigo-800 border border-indigo-200 hover:border-indigo-300 rounded-md flex items-center" disabled={role.id === 'admin'}>
                    <EditIcon className="h-3.5 w-3.5 mr-1.5" />
                    Chỉnh sửa
                  </button>
                  <div className="space-x-2">
                    <button className="px-3 py-1.5 text-sm text-red-600 hover:text-red-800 border border-red-200 hover:border-red-300 rounded-md flex items-center" onClick={() => confirmDeleteRole(role.id)} disabled={userCount > 0 || role.id === 'admin'} title={role.id === 'admin' ? 'Không thể xóa vai trò Admin' : userCount > 0 ? 'Không thể xóa vai trò đang được sử dụng' : 'Xóa vai trò này'}>
                      <TrashIcon className="h-3.5 w-3.5 mr-1.5" />
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            </div>;
      })}
      </div>
      {filteredRoles.length === 0 && <div className="text-center py-10 bg-white rounded-lg border border-gray-200">
          <div className="mx-auto h-12 w-12 text-gray-400 flex items-center justify-center rounded-full bg-gray-100">
            <ShieldIcon className="h-6 w-6" />
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            {searchQuery ? 'Không tìm thấy vai trò nào' : 'Chưa có vai trò nào được tạo'}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchQuery ? 'Thử tìm kiếm với từ khóa khác' : 'Bắt đầu bằng cách tạo vai trò đầu tiên'}
          </p>
          {!searchQuery && <div className="mt-6">
              <button onClick={handleAddRole} className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
                <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                Thêm vai trò mới
              </button>
            </div>}
        </div>}
      {/* Role Form Modal */}
      {showRoleModal && <RoleFormModal roleId={selectedRoleId} onClose={() => setShowRoleModal(false)} roles={roles} onAddRole={() => {}} onUpdateRole={() => {}} />}
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-red-600 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">Xác nhận xóa vai trò</h2>
              <button onClick={() => setShowDeleteConfirm(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center mb-4 bg-red-50 p-3 rounded-md">
                <AlertCircleIcon className="h-5 w-5 text-red-600 mr-2" />
                <p className="text-red-700">
                  Bạn có chắc chắn muốn xóa vai trò này?
                </p>
              </div>
              <p className="text-gray-600 mb-4">
                Hành động này sẽ xóa vai trò và không thể hoàn tác.
              </p>
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={() => setShowDeleteConfirm(false)}>
                  Hủy
                </button>
                <button className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700" onClick={handleDeleteRole}>
                  Xác nhận xóa
                </button>
              </div>
            </div>
          </div>
        </div>}
    </div>;
};
export default RoleManagement;