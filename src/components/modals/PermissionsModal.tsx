import React, { useState } from 'react';
import { XIcon, ShieldIcon } from 'lucide-react';
import UserManagement from '../permissions/UserManagement';
import PermissionMatrix from '../permissions/PermissionMatrix';
import { usePermission } from '../../context/PermissionContext';
type PermissionsModalProps = {
  onClose: () => void;
  onSave: (data: any) => void;
};
const PermissionsModal: React.FC<PermissionsModalProps> = ({
  onClose,
  onSave
}) => {
  const {
    isButtonVisible
  } = usePermission();
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');
  // If user doesn't have permission to see this form, don't render it
  if (!isButtonVisible('form_permissions')) {
    return null;
  }
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-5/6 flex flex-col">
        <div className="bg-purple-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center">
            <ShieldIcon className="h-6 w-6 mr-2" />
            Quản lý phân quyền
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="flex border-b border-gray-200">
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'users' ? 'border-b-2 border-purple-600 text-purple-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('users')}>
            Người dùng
          </button>
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'roles' ? 'border-b-2 border-purple-600 text-purple-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('roles')}>
            Phân quyền chi tiết
          </button>
        </div>
        <div className="flex-1 overflow-auto">
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'roles' && <PermissionMatrix />}
        </div>
        <div className="p-4 border-t border-gray-200 flex justify-end">
          {isButtonVisible('btn_permissions_cancel') && <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 mr-2">
              Đóng
            </button>}
          {isButtonVisible('btn_permissions_save') && <button onClick={() => {
          onSave({
            success: true
          });
          onClose();
        }} className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700">
              Lưu thay đổi
            </button>}
        </div>
      </div>
    </div>;
};
export default PermissionsModal;