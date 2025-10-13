import React, { useEffect, useState } from 'react';
import { PlusIcon, EditIcon, TrashIcon, Search, User as UserIcon, XIcon, AlertCircleIcon, ShieldIcon, Building2Icon, SettingsIcon, EyeIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import UserFormModal from './UserFormModal';
import UserDetailModal from './UserDetailModal';
import DepartmentManagement from './DepartmentManagement';
import CompanyManagement from './CompanyManagement';
import PermissionModal from './PermissionModal';
import PermissionManagement from './PermissionManagement';
import { useNotification } from '../modals/NotificationSystem';
import { toast } from 'sonner';
import { userService, User } from '../../services/UserService';
const UserManagement: React.FC = () => {
  const {
    roles
  } = usePermission();
  const {
    showNotification
  } = useNotification();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showUserDetailModal, setShowUserDetailModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showDeleteUserModal, setShowDeleteUserModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'departments' | 'companies' | 'permissions'>('users');
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [selectedUserForPermission, setSelectedUserForPermission] = useState<{id: number, name: string, role: string} | null>(null);

  // Load users from API
  const loadUsers = async () => {
    try {
      setLoading(true);
      const usersData = await userService.getUsers();
      
      // Map API role values to frontend role IDs
      const mappedUsers = usersData.map(user => {
        const roleMapping: { [key: string]: string } = {
          'Admin': 'admin',
          'Warehouse': 'warehouse',
          'TeamLeader': 'team_leader', 
          'Sales': 'sales'
        };
        
        // Use roleName from API instead of role (enum)
        const mappedRole = roleMapping[user.roleName] || user.roleName;
        
        return {
          ...user,
          role: mappedRole
        };
      });
      setUsers(mappedUsers);
    } catch (error) {
      console.error('Error loading users:', error);
      showNotification({
        message: 'Không thể tải danh sách người dùng',
        type: 'error',
        duration: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  // Load users on component mount
  useEffect(() => {
    loadUsers();
  }, []);
  // Lọc người dùng dựa trên tìm kiếm và bộ lọc vai trò
  const filteredUsers = users.filter(user => {
    // Áp dụng bộ lọc tìm kiếm
    const matchesSearch = searchQuery === '' || user.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) || user.username.toLowerCase().includes(searchQuery.toLowerCase()) || user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    // Áp dụng bộ lọc vai trò
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });
  const handleAddUser = () => {
    setSelectedUserId(null);
    setShowUserModal(true);
  };
  const handleEditUser = (userId: number) => {
    setSelectedUserId(userId);
    setShowUserModal(true);
  };

  const handleViewUser = (userId: number) => {
    setSelectedUserId(userId);
    setShowUserDetailModal(true);
  };
  const handleDeleteUser = async () => {
    if (userToDelete !== null) {
      try {
        await userService.deleteUser(userToDelete);
        // Reload users from API
        await loadUsers();
        toast.success('Đã xóa người dùng thành công');
        showNotification({
          message: 'Đã xóa người dùng thành công',
          type: 'success',
          duration: 3000
        });
      } catch (error) {
        console.error('Lỗi khi xóa người dùng:', error);
        toast.error(`Có lỗi xảy ra khi xóa người dùng: ${error}`);
        showNotification({
          message: `Có lỗi xảy ra khi xóa người dùng: ${error}`,
          type: 'error',
          duration: 5000
        });
      }
      setShowDeleteUserModal(false);
      setUserToDelete(null);
    }
  };
  const confirmDeleteUser = (userId: number) => {
    setUserToDelete(userId);
    setShowDeleteUserModal(true);
  };

  // Handle manage permissions
  const handleManagePermissions = (userId: number) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setSelectedUserForPermission({
        id: user.id,
        name: user.fullName,
        role: user.role
      });
      setShowPermissionModal(true);
    }
  };

  // Handle close permission modal
  const handleClosePermissionModal = () => {
    setShowPermissionModal(false);
    setSelectedUserForPermission(null);
  };
  // Xử lý thay đổi vai trò cho người dùng
  const handleRoleChange = async (userId: number, newRole: string) => {
    try {
      // Map frontend role IDs to backend role values
      const roleMapping: { [key: string]: string } = {
        'admin': 'admin',
        'warehouse': 'warehouse', 
        'team_leader': 'team_leader',
        'sales': 'sales'
      };
      
      const backendRole = roleMapping[newRole] || newRole;
      console.log(`Updating user ${userId} role from ${users.find(u => u.id === userId)?.role} to: ${backendRole}`);
      
      await userService.updateUserRole(userId, backendRole);
      
      // Reload users from API
      console.log('Reloading users after role update...');
      await loadUsers();
      
      console.log('Users after reload:', users);
      toast.success('Đã cập nhật vai trò người dùng');
      showNotification({
        message: 'Đã cập nhật vai trò người dùng',
        type: 'success',
        duration: 3000
      });
    } catch (error) {
      console.error('Lỗi khi cập nhật vai trò:', error);
      toast.error(`Có lỗi xảy ra khi cập nhật vai trò: ${error}`);
      showNotification({
        message: `Có lỗi xảy ra khi cập nhật vai trò: ${error}`,
        type: 'error',
        duration: 5000
      });
    }
  };
  
  // Xử lý thay đổi trạng thái cho người dùng
  const handleStatusChange = async (userId: number, newStatus: string) => {
    try {
      const isActive = newStatus === 'active';
      console.log(`Updating user ${userId} status to ${newStatus} (isActive: ${isActive})`);
      
      // Update IsActive based on status
      await userService.updateUserStatus(userId, isActive);
      
      // Reload users from API
      console.log('Reloading users after status update...');
      await loadUsers();
      
      console.log('Users after status update:', users);
      toast.success('Đã cập nhật trạng thái người dùng');
      showNotification({
        message: 'Đã cập nhật trạng thái người dùng',
        type: 'success',
        duration: 3000
      });
    } catch (error) {
      console.error('Lỗi khi cập nhật trạng thái:', error);
      toast.error(`Có lỗi xảy ra khi cập nhật trạng thái: ${error}`);
      showNotification({
        message: `Có lỗi xảy ra khi cập nhật trạng thái: ${error}`,
        type: 'error',
        duration: 5000
      });
    }
  };
  // Xử lý gửi form từ UserFormModal
  const handleUserFormSubmit = async (userData: any) => {
    try {
      // Map frontend role IDs to backend role values
      const roleMapping: { [key: string | number]: string } = {
        'admin': 'admin',
        'warehouse': 'warehouse', 
        'team_leader': 'team_leader',
        'teamleader': 'team_leader',
        'sales': 'sales',
        'employee': 'sales',
        // Numeric role mappings
        1: 'admin',
        2: 'warehouse',
        3: 'team_leader',
        4: 'sales'
      };
      
      const backendRole = roleMapping[userData.role] || userData.role;
      
      // console.log('Frontend role:', userData.role);
      // console.log('Mapped backend role:', backendRole);
      
      if (selectedUserId === null) {
        // Thêm người dùng mới
        const createData = {
          username: userData.username,
          email: userData.email,
          fullName: userData.fullName,
          phone: userData.phone,
          password: userData.password || 'defaultPassword123',
          role: backendRole,
          companyId: userData.companyId || 1,
          departmentId: userData.departmentId || 1,
          level: userData.level || 1,
          mustChangePassword: userData.mustChangePassword ?? true,
          twoFactorEnabled: userData.twoFactorEnabled ?? false
        };
        await userService.createUser(createData);
        toast.success(`Đã thêm người dùng ${userData.fullName} thành công`);
        showNotification({
          message: `Đã thêm người dùng ${userData.fullName} thành công`,
          type: 'success',
          duration: 3000
        });
      } else {
        // Cập nhật người dùng hiện có
        const updateData = {
          username: userData.username,
          email: userData.email,
          fullName: userData.fullName,
          phone: userData.phone,
          role: backendRole,
          companyId: userData.companyId || 1,
          departmentId: userData.departmentId || 1,
          isActive: userData.isActive,
          // Additional fields from Users table
          level: (userData as any).level,
          mustChangePassword: (userData as any).mustChangePassword,
          twoFactorEnabled: (userData as any).twoFactorEnabled,
          lockedUntil: (userData as any).lockedUntil,
          passwordExpiresAt: (userData as any).passwordExpiresAt,
          lastLoginAt: (userData as any).lastLoginAt,
        // Include password if provided (use uppercase P to match DTO property)
        ...(userData.password && userData.password.trim() !== '' && { Password: userData.password }),
        // Also try actualPassword if password is not available
        ...(!userData.password && userData.actualPassword && userData.actualPassword.trim() !== '' && { Password: userData.actualPassword }),
          // Store actual password for display
          ...(userData.actualPassword && { actualPassword: userData.actualPassword })
        };
        
        console.log('🔍 Update data being sent:', updateData);
        console.log('🔍 Selected user ID:', selectedUserId);
        console.log('🔍 Password field:', userData.password);
        console.log('🔍 Password in updateData:', updateData.password);
        console.log('🔍 userData.password exists:', !!userData.password);
        console.log('🔍 userData.password is not empty:', !!(userData.password && userData.password.trim() !== ''));
        console.log('🔍 userData.password value:', JSON.stringify(userData.password));
        console.log('🔍 userData.password type:', typeof userData.password);
        console.log('🔍 userData.actualPassword:', userData.actualPassword);
        console.log('🔍 userData keys:', Object.keys(userData));
        // console.log('twoFactorEnabled in updateData:', updateData.twoFactorEnabled);
        // console.log('mustChangePassword in updateData:', updateData.mustChangePassword);
        
        await userService.updateUser(selectedUserId, updateData);
        
        // Show appropriate success message based on whether password was updated
        const successMessage = userData.password && userData.password.trim() !== ''
          ? `Đã cập nhật thông tin và mật khẩu người dùng ${userData.fullName} thành công`
          : `Đã cập nhật thông tin người dùng ${userData.fullName} thành công`;
        
        toast.success(successMessage);
        showNotification({
          message: successMessage,
          type: 'success',
          duration: 3000
        });
      }
      // Reload users from API
      await loadUsers();
      setShowUserModal(false);
      setSelectedUserId(null);
    } catch (error) {
      console.error('Lỗi khi lưu người dùng:', error);
      toast.error(`Có lỗi xảy ra khi lưu người dùng: ${error}`);
      showNotification({
        message: `Có lỗi xảy ra: ${error}`,
        type: 'error',
        duration: 5000
      });
    }
  };
  return (
    <div className="p-6">
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('users')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'users'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <UserIcon className="h-4 w-4" />
              <span>Người dùng</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('departments')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'departments'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Building2Icon className="h-4 w-4" />
              <span>Phòng ban</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('companies')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'companies'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Building2Icon className="h-4 w-4" />
              <span>Công ty</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'permissions'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <ShieldIcon className="h-4 w-4" />
              <span>Phân quyền</span>
            </div>
          </button>
        </nav>
      </div>

      {/* Admin Panel Button */}
      <div className="mb-6 flex justify-end">
        <button 
          className="flex items-center space-x-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors"
          onClick={() => window.open('/admin', '_blank')}
        >
          <SettingsIcon className="h-5 w-5" />
          <span>Admin Panel</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'users' ? (
        <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-medium">Danh sách người dùng</h3>
        <div className="flex items-center gap-4">
          <div className="relative">
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Tìm kiếm người dùng..." className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
          <select className="border border-gray-300 rounded-md px-3 py-2" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
            <option value="all">Tất cả vai trò</option>
            {roles.map(role => <option key={role.id} value={role.id}>
                {role.name}
              </option>)}
          </select>
          <button onClick={handleAddUser} className="bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center hover:bg-indigo-700">
            <PlusIcon className="h-4 w-4 mr-2" /> Thêm người dùng
          </button>
        </div>
      </div>

      {/* Bảng người dùng */}
      <div className="overflow-x-auto bg-white rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Người dùng
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Vai trò
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Phòng ban
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Trạng thái
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Hoạt động gần nhất
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredUsers.map(user => <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <UserIcon className="h-5 w-5 text-gray-500" />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {user.fullName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {user.username}
                        <br />
                        {user.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select className="text-sm border border-gray-300 rounded-md px-2 py-1" value={user.role} onChange={e => {
                handleRoleChange(user.id, e.target.value);
              }}>
                    {roles.map(role => {
                      return <option key={role.id} value={role.id}>
                        {role.name}
                      </option>;
                    })}
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.departmentName || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select className={`text-sm rounded-full px-3 py-1 ${user.status === 'active' ? 'bg-green-100 text-green-800 border border-green-200' : user.status === 'inactive' ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-yellow-100 text-yellow-800 border border-yellow-200'}`} value={user.status} onChange={e => {
                handleStatusChange(user.id, e.target.value);
              }}>
                    <option value="pending">Chờ xác nhận</option>
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Không hoạt động</option>
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.lastActive}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end space-x-2">
                    <button 
                      className="text-green-600 hover:text-green-900 px-2 py-1 rounded hover:bg-green-50" 
                      title="Xem chi tiết"
                      onClick={() => handleViewUser(user.id)}
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    <button className="text-indigo-600 hover:text-indigo-900 px-2 py-1 rounded hover:bg-indigo-50" onClick={() => handleEditUser(user.id)}>
                      <EditIcon className="h-4 w-4" />
                    </button>
                    <button 
                      className="text-blue-600 hover:text-blue-900 px-2 py-1 rounded hover:bg-blue-50" 
                      title="Phân quyền"
                      onClick={() => handleManagePermissions(user.id)}
                    >
                      <ShieldIcon className="h-4 w-4" />
                    </button>
                    <button 
                      className="text-yellow-600 hover:text-yellow-900 px-2 py-1 rounded hover:bg-yellow-50" 
                      title="Admin Panel"
                      onClick={() => window.open('/admin', '_blank')}
                    >
                      <SettingsIcon className="h-4 w-4" />
                    </button>
                    <button className="text-red-600 hover:text-red-900 px-2 py-1 rounded hover:bg-red-50" onClick={() => confirmDeleteUser(user.id)}>
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>)}
          </tbody>
        </table>
        {filteredUsers.length === 0 && <div className="text-center py-10">
            <p className="text-gray-500">Không tìm thấy người dùng nào</p>
          </div>}
      </div>

      {/* Phân trang */}
      <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-gray-700">
          Hiển thị <span className="font-medium">{filteredUsers.length}</span>{' '}
          trong số <span className="font-medium">{users.length}</span> người
          dùng
        </div>
        {loading && (
          <div className="text-sm text-gray-500">
            Đang tải...
          </div>
        )}
      </div>

          {/* Form Modal người dùng */}
          {showUserModal && <UserFormModal userId={selectedUserId} onClose={() => setShowUserModal(false)} onSubmit={handleUserFormSubmit} />}

          {/* User Detail Modal */}
          {showUserDetailModal && <UserDetailModal userId={selectedUserId} onClose={() => setShowUserDetailModal(false)} />}

          {/* Modal xác nhận xóa người dùng */}
          {showDeleteUserModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="bg-red-600 text-white p-4 rounded-t-lg flex justify-between items-center">
                  <h2 className="text-lg font-semibold">Xác nhận xóa người dùng</h2>
                  <button onClick={() => setShowDeleteUserModal(false)} className="text-white hover:text-gray-200">
                    <XIcon className="h-5 w-5" />
                  </button>
                </div>
                <div className="p-6">
                  <div className="flex items-center mb-4 bg-red-50 p-3 rounded-md">
                    <AlertCircleIcon className="h-5 w-5 text-red-600 mr-2" />
                    <p className="text-red-700">
                      Bạn có chắc chắn muốn xóa người dùng này?
                    </p>
                  </div>
                  <p className="text-gray-600 mb-4">
                    Hành động này sẽ xóa người dùng và tất cả quyền liên quan. Hành
                    động này không thể hoàn tác.
                  </p>
                  <div className="mt-6 flex justify-end space-x-3">
                    <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={() => setShowDeleteUserModal(false)}>
                      Hủy
                    </button>
                    <button className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700" onClick={handleDeleteUser}>
                      Xác nhận xóa
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : activeTab === 'departments' ? (
        <DepartmentManagement />
      ) : activeTab === 'companies' ? (
        <CompanyManagement />
      ) : (
        <PermissionManagement />
      )}

      {/* Permission Modal */}
      {selectedUserForPermission && (
        <PermissionModal
          isOpen={showPermissionModal}
          onClose={handleClosePermissionModal}
          userId={selectedUserForPermission.id}
          userName={selectedUserForPermission.name}
          userRole={selectedUserForPermission.role}
        />
      )}
    </div>
  );
};

export default UserManagement;