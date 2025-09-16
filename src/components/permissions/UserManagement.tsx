import React, { useEffect, useState } from 'react';
import { PlusIcon, EditIcon, TrashIcon, CheckCircleIcon, XCircleIcon, Search, User, XIcon, AlertCircleIcon, ClockIcon, SaveIcon, ShieldIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import UserFormModal from './UserFormModal';
import { useNotification } from '../modals/NotificationSystem';
import { toast } from 'sonner';
type User = {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: string;
  department: string;
  lastActive: string;
  status: 'active' | 'inactive' | 'pending';
  isActive?: boolean;
  phone?: string;
  permissions?: Record<string, boolean>;
};
const UserManagement: React.FC = () => {
  const {
    users: contextUsers,
    roles,
    addUser,
    updateUser,
    deleteUser
  } = usePermission();
  const {
    showNotification
  } = useNotification();
  const [users, setUsers] = useState<User[]>([...contextUsers]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showDeleteUserModal, setShowDeleteUserModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [pendingChanges, setPendingChanges] = useState<boolean>(false);
  const [originalUsers, setOriginalUsers] = useState<User[]>([...contextUsers]);
  // Cập nhật state local khi context thay đổi
  useEffect(() => {
    setUsers([...contextUsers]);
    setOriginalUsers([...contextUsers]);
  }, [contextUsers]);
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
  const handleDeleteUser = () => {
    if (userToDelete !== null) {
      try {
        // Xóa từ context
        deleteUser(userToDelete);
        // Xóa từ state local
        setUsers(users.filter(user => user.id !== userToDelete));
        setOriginalUsers(originalUsers.filter(user => user.id !== userToDelete));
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
  // Xử lý thay đổi vai trò cho người dùng
  const handleRoleChange = (userId: number, newRole: string) => {
    setUsers(prevUsers => prevUsers.map(user => user.id === userId ? {
      ...user,
      role: newRole
    } : user));
    setPendingChanges(true);
  };
  // Xử lý thay đổi trạng thái cho người dùng
  const handleStatusChange = (userId: number, newStatus: string) => {
    setUsers(prevUsers => prevUsers.map(user => user.id === userId ? {
      ...user,
      status: newStatus as 'active' | 'inactive' | 'pending',
      isActive: newStatus === 'active'
    } : user));
    setPendingChanges(true);
  };
  // Lưu tất cả thay đổi đang chờ xử lý
  const handleSaveChanges = () => {
    try {
      let updatedCount = 0;
      // Cập nhật tất cả người dùng đã sửa đổi trong context
      users.forEach(user => {
        const originalUser = originalUsers.find(u => u.id === user.id);
        if (originalUser && (originalUser.role !== user.role || originalUser.status !== user.status || originalUser.isActive !== user.isActive)) {
          // Gọi hàm cập nhật trong context
          updateUser({
            ...user
          });
          updatedCount++;
        }
      });
      // Cập nhật tham chiếu người dùng gốc
      setOriginalUsers([...users]);
      // Hiển thị thông báo
      if (updatedCount > 0) {
        toast.success(`Đã lưu thay đổi cho ${updatedCount} người dùng thành công`);
        showNotification({
          message: `Đã lưu thay đổi cho ${updatedCount} người dùng thành công`,
          type: 'success',
          duration: 3000
        });
      } else {
        toast.info('Không có thay đổi nào để lưu');
        showNotification({
          message: 'Không có thay đổi nào để lưu',
          type: 'info',
          duration: 3000
        });
      }
      // Xóa cờ thay đổi đang chờ xử lý
      setPendingChanges(false);
    } catch (error) {
      console.error('Lỗi khi lưu thay đổi:', error);
      toast.error(`Có lỗi xảy ra khi lưu thay đổi: ${error}`);
      showNotification({
        message: `Có lỗi xảy ra: ${error}`,
        type: 'error',
        duration: 5000
      });
    }
  };
  // Hủy thay đổi
  const handleDiscardChanges = () => {
    setUsers([...originalUsers]);
    setPendingChanges(false);
    toast.info('Đã hủy các thay đổi');
    showNotification({
      message: 'Đã hủy các thay đổi',
      type: 'info',
      duration: 3000
    });
  };
  // Lấy tên vai trò từ ID vai trò
  const getRoleName = (roleId: string): string => {
    const role = roles.find(r => r.id === roleId);
    return role ? role.name : roleId;
  };
  // Xử lý gửi form từ UserFormModal
  const handleUserFormSubmit = (userData: User) => {
    try {
      if (selectedUserId === null) {
        // Thêm người dùng mới với ID được tạo
        const newId = Math.max(...users.map(u => u.id), 0) + 1;
        const newUser = {
          ...userData,
          id: newId,
          lastActive: 'Chưa đăng nhập',
          status: userData.isActive ? 'active' : 'inactive'
        };
        // Thêm vào context
        addUser(newUser);
        // Thêm vào state local
        setUsers(prevUsers => [...prevUsers, newUser]);
        setOriginalUsers(prevUsers => [...prevUsers, newUser]);
        toast.success(`Đã thêm người dùng ${userData.fullName} thành công`);
        showNotification({
          message: `Đã thêm người dùng ${userData.fullName} thành công`,
          type: 'success',
          duration: 3000
        });
      } else {
        // Cập nhật người dùng hiện có
        const updatedUser = {
          ...userData,
          id: selectedUserId,
          status: userData.isActive ? 'active' : 'inactive'
        };
        // Cập nhật trong context
        updateUser(updatedUser);
        // Cập nhật trong state local
        setUsers(prevUsers => prevUsers.map(user => user.id === selectedUserId ? updatedUser : user));
        setOriginalUsers(prevUsers => prevUsers.map(user => user.id === selectedUserId ? updatedUser : user));
        toast.success(`Đã cập nhật thông tin người dùng ${userData.fullName} thành công`);
        showNotification({
          message: `Đã cập nhật thông tin người dùng ${userData.fullName} thành công`,
          type: 'success',
          duration: 3000
        });
      }
      setShowUserModal(false);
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
  return <div className="p-6">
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
                      <User className="h-5 w-5 text-gray-500" />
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
                    {roles.map(role => <option key={role.id} value={role.id}>
                        {role.name}
                      </option>)}
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.department || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select className={`text-sm rounded-full px-3 py-1 ${user.status === 'active' ? 'bg-green-100 text-green-800 border border-green-200' : user.status === 'inactive' ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-yellow-100 text-yellow-800 border border-yellow-200'}`} value={user.status} onChange={e => {
                handleStatusChange(user.id, e.target.value);
              }}>
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Không hoạt động</option>
                    <option value="pending">Chờ xác nhận</option>
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.lastActive}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end space-x-2">
                    <button className="text-indigo-600 hover:text-indigo-900 px-2 py-1 rounded hover:bg-indigo-50" onClick={() => handleEditUser(user.id)}>
                      <EditIcon className="h-4 w-4" />
                    </button>
                    <button className="text-blue-600 hover:text-blue-900 px-2 py-1 rounded hover:bg-blue-50" title="Phân quyền">
                      <ShieldIcon className="h-4 w-4" />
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

      {/* Phân trang và Lưu thay đổi */}
      <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-gray-700">
          Hiển thị <span className="font-medium">{filteredUsers.length}</span>{' '}
          trong số <span className="font-medium">{users.length}</span> người
          dùng
        </div>
        <div className="flex justify-end">
          {pendingChanges && <div className="flex space-x-2">
              <button className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-md flex items-center" onClick={handleSaveChanges}>
                <SaveIcon className="h-4 w-4 mr-2" />
                Lưu thay đổi
              </button>
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50" onClick={handleDiscardChanges}>
                Hủy
              </button>
            </div>}
        </div>
      </div>

      {/* Form Modal người dùng */}
      {showUserModal && <UserFormModal userId={selectedUserId} onClose={() => setShowUserModal(false)} onSubmit={handleUserFormSubmit} />}

      {/* Modal xác nhận xóa người dùng */}
      {showDeleteUserModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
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
        </div>}
    </div>;
};
export default UserManagement;