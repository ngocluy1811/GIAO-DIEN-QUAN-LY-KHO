import React, { useState } from 'react';
import { XIcon } from 'lucide-react';
import UserManagement from './UserManagement';
import RoleManagement from './RoleManagement';
import PermissionMatrix from './PermissionMatrix';
type PermissionModalProps = {
  onClose: () => void;
  onSave?: (permissionsData: any) => void;
};
const PermissionModal: React.FC<PermissionModalProps> = ({
  onClose,
  onSave
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'permissions'>('users');
  // Handle save changes
  const handleSaveChanges = () => {
    if (onSave) {
      onSave({
        timestamp: new Date().toISOString(),
        message: 'Phân quyền đã được cập nhật'
      });
    }
    onClose();
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="bg-indigo-600 p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Quản lý Phân quyền Hệ thống
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex border-b">
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'users' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('users')}>
            Quản lý Nhân viên
          </button>
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'roles' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('roles')}>
            Quản lý Vai trò
          </button>
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'permissions' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('permissions')}>
            Phân quyền Chi tiết
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'roles' && <RoleManagement />}
          {activeTab === 'permissions' && <PermissionMatrix />}
        </div>
        <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-3 rounded-b-lg">
          <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50">
            Đóng
          </button>
          <button onClick={handleSaveChanges} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
            Lưu thay đổi
          </button>
        </div>
      </div>
    </div>;
};
export default PermissionModal;