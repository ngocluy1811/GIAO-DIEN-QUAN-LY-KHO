import React, { useState, useEffect } from 'react';
import { permissionService } from '../../services/PermissionService';
import { useUser } from '../../context/UserContext';

const DashboardPermissionToggle: React.FC = () => {
  const { currentUser } = useUser();
  const [isDashboardVisible, setIsDashboardVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>('admin');
  const [availableUsers, setAvailableUsers] = useState<Array<{id: string, name: string, role: string, email?: string}>>([]);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [selectAllUsers, setSelectAllUsers] = useState(false);

  // Load current permission status
  useEffect(() => {
    if (currentUser) {
      setSelectedRole(currentUser.role || 'admin');
    }
  }, [currentUser]);

  // Load permissions when selectedRole changes
  useEffect(() => {
    if (selectedRole) {
      loadUsersForRole(selectedRole);
      loadDashboardPermission();
    }
  }, [selectedRole]);

  // Load users for selected role
  const loadUsersForRole = async (role: string) => {
    try {
      setLoading(true);
      const { apiService } = await import('../../services/ApiService');
      const response = await apiService.get(`/permissions/users-by-role/${role}`) as any;
      
      if (response.success && response.data) {
        setAvailableUsers(response.data);
        console.log(`📋 Loaded ${response.data.length} users for role ${role}:`, response.data);
        
        // Reset selected users when role changes
        setSelectedUsers(new Set());
        setSelectAllUsers(false);
      } else {
        console.warn(`No users found for role ${role}`);
        setAvailableUsers([]);
      }
    } catch (error) {
      console.error(`Error loading users for role ${role}:`, error);
      setAvailableUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardPermission = async () => {
    try {
      setLoading(true);
      const role = selectedRole || 'admin';
      
      // Get specific permission for this role from database
      const rolePermissions = await permissionService.getRolePermissions(role);
      const hasPermission = rolePermissions.includes('view_dashboard');
      setIsDashboardVisible(hasPermission);
    } catch (error) {
      console.error('Error loading dashboard permission:', error);
      setError('Không thể tải trạng thái quyền');
    } finally {
      setLoading(false);
    }
  };

  // Handle user selection
  const handleUserSelect = (userId: string) => {
    const newSelectedUsers = new Set(selectedUsers);
    if (newSelectedUsers.has(userId)) {
      newSelectedUsers.delete(userId);
    } else {
      newSelectedUsers.add(userId);
    }
    setSelectedUsers(newSelectedUsers);
    
    // Update select all state
    setSelectAllUsers(newSelectedUsers.size === availableUsers.length);
  };

  // Handle select all users
  const handleSelectAllUsers = () => {
    if (selectAllUsers) {
      setSelectedUsers(new Set());
      setSelectAllUsers(false);
    } else {
      const allUserIds = new Set(availableUsers.map(user => user.id));
      setSelectedUsers(allUserIds);
      setSelectAllUsers(true);
    }
  };

  const toggleDashboardPermission = async () => {
    try {
      setLoading(true);
      setError(null);

      const newStatus = !isDashboardVisible;
      const role = selectedRole || 'admin';
      
      // Update UI immediately for better UX
      setIsDashboardVisible(newStatus);
      
      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Toggle permission via API for specific role
      const success = await permissionService.togglePermission(role, 'view_dashboard', newStatus);
      
      if (success) {
        console.log(`Dashboard ${newStatus ? 'enabled' : 'disabled'} for role ${role}`);
        
        // Show immediate feedback
        if (newStatus) {
          setError(null);
          console.log('Form Tổng quan đã được hiển thị!');
        } else {
          setError('Form Tổng quan đã bị ẩn! Trang sẽ reload để áp dụng thay đổi.');
        }
        
        // Reload permissions to ensure consistency
        await permissionService.reloadPermissions();
        
        // Only reload page if disabling, not when enabling
        if (!newStatus) {
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        }
      } else {
        // Revert UI change if API failed
        setIsDashboardVisible(!newStatus);
        setError('Không thể cập nhật quyền');
      }
    } catch (error) {
      console.error('Error toggling dashboard permission:', error);
      // Revert UI change if error occurred
      setIsDashboardVisible(!isDashboardVisible);
      setError('Có lỗi xảy ra khi cập nhật quyền');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Form Tổng quan</h3>
        
        {/* Role Selection */}
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">Chọn Vai trò:</label>
          <select 
            value={selectedRole} 
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="admin">admin</option>
            <option value="warehouse">warehouse</option>
            <option value="teamleader">teamleader</option>
            <option value="sales">sales</option>
          </select>
        </div>
        
        {/* User Selection */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">Chọn Người dùng:</label>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="selectAllUsers"
                checked={selectAllUsers}
                onChange={handleSelectAllUsers}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="selectAllUsers" className="ml-2 text-sm text-gray-700">
                Chọn tất cả ({availableUsers.length})
              </label>
            </div>
          </div>
          
          {availableUsers.length > 0 ? (
            <div className="max-h-32 overflow-y-auto border border-gray-300 rounded-md p-2 bg-gray-50">
              {availableUsers.map(user => (
                <div key={user.id} className="flex items-center py-1">
                  <input
                    type="checkbox"
                    id={`user-${user.id}`}
                    checked={selectedUsers.has(user.id)}
                    onChange={() => handleUserSelect(user.id)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor={`user-${user.id}`} className="ml-2 text-sm text-gray-700 cursor-pointer">
                    {user.name} {user.email && `(${user.email})`}
                  </label>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-500 mt-1">Không có user nào cho role này</p>
          )}
          
          <p className="text-xs text-blue-600 mt-1">
            Đã chọn {selectedUsers.size}/{availableUsers.length} user cho role {selectedRole}
          </p>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">
            {isDashboardVisible ? 'Form đang hiển thị' : 'Form đang bị ẩn'}
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Vai trò: <span className="font-medium">{selectedRole}</span> | 
            Đã chọn: <span className="font-medium">{selectedUsers.size} user</span>
          </p>
          {selectedUsers.size > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              Users: {Array.from(selectedUsers).map(userId => {
                const user = availableUsers.find(u => u.id === userId);
                return user ? user.name : userId;
              }).join(', ')}
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={loadDashboardPermission}
            disabled={loading}
            className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            Tải lại
          </button>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Ẩn</span>
            <button
              onClick={toggleDashboardPermission}
              disabled={loading}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isDashboardVisible ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isDashboardVisible ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm text-gray-600">Hiện</span>
          </div>
        </div>
      </div>
      
      {error && (
        <div className={`mt-4 p-3 border rounded-md ${
          error.includes('đã bị ẩn') ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'
        }`}>
          <p className={`text-sm ${
            error.includes('đã bị ẩn') ? 'text-yellow-600' : 'text-red-600'
          }`}>{error}</p>
        </div>
      )}
      
      <div className="mt-4 text-xs text-gray-500">
        Trạng thái hiện tại: <span className={`font-medium ${isDashboardVisible ? 'text-green-600' : 'text-red-600'}`}>
          {isDashboardVisible ? 'HIỂN THỊ' : 'ẨN'}
        </span>
      </div>
    </div>
  );
};

export default DashboardPermissionToggle;
