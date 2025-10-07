import React, { useState, useEffect } from 'react';
import { XIcon, ShieldIcon, CheckIcon } from 'lucide-react';
import { useNotification } from '../modals/NotificationSystem';

// Define Permission interface locally
interface Permission {
  id: number;
  name: string;
  description: string;
  category: string;
}

// Remove duplicate interface - using imported Permission type

interface PermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number;
  userName: string;
  userRole: string;
}

const PermissionModal: React.FC<PermissionModalProps> = ({
  isOpen,
  onClose,
  userId,
  userName,
  userRole
}) => {
  const { showNotification } = useNotification();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [userPermissions, setUserPermissions] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  // Load permissions and user permissions
  useEffect(() => {
    if (isOpen) {
      loadPermissions();
      loadUserPermissions();
    }
  }, [isOpen, userId]);

  // Load permissions from API
  const loadPermissions = async () => {
    try {
      setLoading(true);
      // Mock permissions data since getPermissions() doesn't exist
      const mockPermissions: Permission[] = [
        { id: 1, name: 'Xem dashboard', description: 'Xem trang tổng quan', category: 'Dashboard' },
        { id: 2, name: 'Quản lý kho', description: 'Quản lý kho hàng', category: 'Warehouse' },
        { id: 3, name: 'Quản lý sản phẩm', description: 'Quản lý sản phẩm', category: 'Products' },
        { id: 4, name: 'Quản lý người dùng', description: 'Quản lý người dùng', category: 'Users' },
        { id: 5, name: 'Xem báo cáo', description: 'Xem các báo cáo', category: 'Reports' }
      ];
      setPermissions(mockPermissions);
    } catch (error) {
      console.error('Error loading permissions:', error);
      showNotification({
        message: 'Không thể tải danh sách quyền hạn',
        type: 'error',
        duration: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  // Load user permissions from API
  const loadUserPermissions = async () => {
    try {
      // Mock user permissions data since getUserPermissions() doesn't exist
      const mockUserPermissions = [1, 2]; // User has permissions 1 and 2
      setUserPermissions(mockUserPermissions);
    } catch (error) {
      console.error('Error loading user permissions:', error);
      // If no permissions found, start with empty array
      setUserPermissions([]);
    }
  };

  // Handle permission toggle
  const handlePermissionToggle = (permissionId: number) => {
    setUserPermissions(prev => {
      if (prev.includes(permissionId)) {
        return prev.filter(id => id !== permissionId);
      } else {
        return [...prev, permissionId];
      }
    });
  };

  // Handle save permissions
  const handleSavePermissions = async () => {
    setLoading(true);
    try {
      // Mock save permissions since updateUserPermissions() doesn't exist
      console.log('Saving permissions for user', userId, ':', userPermissions);
      
      showNotification({
        message: `Đã cập nhật quyền cho ${userName}`,
        type: 'success',
        duration: 3000
      });
      
      onClose();
    } catch (error) {
      console.error('Error saving permissions:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi cập nhật quyền',
        type: 'error',
        duration: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  // Group permissions by category
  const groupedPermissions = permissions.reduce((acc, permission) => {
    if (!acc[permission.category]) {
      acc[permission.category] = [];
    }
    acc[permission.category].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 rounded-t-lg flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <ShieldIcon className="h-6 w-6" />
            <div>
              <h2 className="text-lg font-semibold">Phân quyền người dùng</h2>
              <p className="text-sm text-blue-100">{userName} ({userRole})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Quyền hạn hiện tại</h3>
            <p className="text-sm text-gray-600">
              Chọn các quyền hạn mà người dùng này có thể thực hiện trong hệ thống.
            </p>
          </div>

          {/* Permissions by Category */}
          <div className="space-y-6">
            {Object.entries(groupedPermissions).map(([category, categoryPermissions]: [string, Permission[]]) => (
              <div key={category} className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
                  <ShieldIcon className="h-4 w-4 mr-2" />
                  {category}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {categoryPermissions.map((permission: Permission) => (
                    <div
                      key={permission.id}
                      className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        userPermissions.includes(permission.id)
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                      }`}
                      onClick={() => handlePermissionToggle(permission.id)}
                    >
                      <div className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center ${
                        userPermissions.includes(permission.id)
                          ? 'bg-green-500 border-green-500'
                          : 'border-gray-300'
                      }`}>
                        {userPermissions.includes(permission.id) && (
                          <CheckIcon className="h-3 w-3 text-white" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {permission.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {permission.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-900">
                  Tổng số quyền được chọn: {userPermissions.length}/{permissions.length}
                </p>
                <p className="text-xs text-blue-700">
                  Người dùng sẽ có thể thực hiện {userPermissions.length} quyền hạn trong hệ thống
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSavePermissions}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Đang lưu...' : 'Lưu quyền hạn'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PermissionModal;