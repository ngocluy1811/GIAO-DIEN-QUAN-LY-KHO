import React, { useEffect, useState } from 'react';
import { XIcon, User, MailIcon, PhoneIcon, CalendarIcon, ClockIcon, ShieldIcon, KeyIcon, BellIcon, LogOutIcon, Settings2Icon, UserCogIcon, CheckIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { toast } from 'sonner';
interface UserProfileModalProps {
  onClose: () => void;
}
const UserProfileModal: React.FC<UserProfileModalProps> = ({
  onClose
}) => {
  const {
    currentUser,
    setCurrentUser,
    setRole
  } = useUser();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
  // Form states
  const [userData, setUserData] = useState({
    fullName: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    joinDate: '',
    lastLogin: '',
    avatar: ''
  });
  // Password form states
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  // Security settings states
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loginNotificationsEnabled, setLoginNotificationsEnabled] = useState(true);
  // Notification settings states
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(true);
  const [systemNotificationsEnabled, setSystemNotificationsEnabled] = useState(true);
  const [inventoryAlertsEnabled, setInventoryAlertsEnabled] = useState(true);
  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  useEffect(() => {
    // Initialize user data with real data from currentUser
    setUserData({
      fullName: currentUser?.fullName || currentUser?.username || '',
      email: currentUser?.email || '',
      phone: '0901234567', // This should come from API
      position: 'Quản trị viên hệ thống', // This should come from API
      department: currentUser?.department || 'IT',
      joinDate: '18/11/2020', // This should come from API
      lastLogin: '10/05/2023 08:30', // This should come from API
      avatar: ''
    });
  }, [currentUser]);
  const handleLogout = () => {
    setCurrentUser(null);
    setRole(null);
    navigate('/'); // Navigate to home page instead of login page
    onClose();
    toast.success('Đã đăng xuất thành công');
  };
  const handleProfileSave = () => {
    // In a real app, this would send data to the server
    toast.success('Thông tin cá nhân đã được cập nhật');
    setIsEditing(false);
  };
  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate passwords
    if (!passwordData.currentPassword) {
      toast.error('Vui lòng nhập mật khẩu hiện tại');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      toast.error('Mật khẩu mới phải có ít nhất 8 ký tự');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Mật khẩu mới không khớp');
      return;
    }
    // In a real app, this would send data to the server
    toast.success('Mật khẩu đã được cập nhật thành công');
    // Reset form
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };
  const handleSecuritySettingsSave = () => {
    // In a real app, this would send data to the server
    toast.success('Cài đặt bảo mật đã được cập nhật');
  };
  const handleNotificationSettingsSave = () => {
    // In a real app, this would send data to the server
    toast.success('Cài đặt thông báo đã được cập nhật');
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="bg-indigo-600 p-4 text-white flex justify-between items-center rounded-t-lg">
          <h2 className="text-lg font-semibold">Hồ sơ người dùng</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'profile' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('profile')}>
            Thông tin cá nhân
          </button>
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'security' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('security')}>
            Bảo mật
          </button>
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'notifications' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('notifications')}>
            Thông báo
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'profile' && <>
              <div className="flex flex-col md:flex-row items-center mb-6">
                <div className="bg-indigo-100 p-6 rounded-full mb-4 md:mb-0 md:mr-6">
                  <User className="h-16 w-16 text-indigo-600" />
                </div>
                <div className="text-center md:text-left md:flex-1">
                  {isEditing ? <input type="text" value={userData.fullName} onChange={e => setUserData({
                ...userData,
                fullName: e.target.value
              })} className="text-xl font-semibold border border-gray-300 rounded px-2 py-1 w-full md:w-auto mb-2" /> : <h3 className="text-xl font-semibold">
                      {userData.fullName}
                    </h3>}
                  {isEditing ? <div className="flex flex-col space-y-2 mb-2">
                      <input type="text" value={userData.position} onChange={e => setUserData({
                  ...userData,
                  position: e.target.value
                })} className="border border-gray-300 rounded px-2 py-1" placeholder="Vị trí" />
                      <input type="text" value={userData.department} onChange={e => setUserData({
                  ...userData,
                  department: e.target.value
                })} className="border border-gray-300 rounded px-2 py-1" placeholder="Phòng ban" />
                    </div> : <p className="text-gray-500 mb-2">
                      {userData.position} - {userData.department}
                    </p>}
                  <p className="text-sm text-gray-500">
                    <span className="inline-flex items-center">
                      <ClockIcon className="h-4 w-4 mr-1" /> Đăng nhập lần cuối:{' '}
                      {userData.lastLogin}
                    </span>
                  </p>
                </div>
                <div className="mt-4 md:mt-0">
                  {isEditing ? <button className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700" onClick={handleProfileSave}>
                      Lưu
                    </button> : <button className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-md text-sm hover:bg-indigo-100" onClick={() => setIsEditing(true)}>
                      Chỉnh sửa
                    </button>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-3">
                    Thông tin liên hệ
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-start">
                      <MailIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                      <div className="flex-1">
                        <div className="text-sm font-medium">Email</div>
                        {isEditing ? <input type="email" value={userData.email} onChange={e => setUserData({
                      ...userData,
                      email: e.target.value
                    })} className="w-full border border-gray-300 rounded px-2 py-1 text-sm" /> : <div className="text-sm text-gray-500">
                            {userData.email}
                          </div>}
                      </div>
                    </div>
                    <div className="flex items-start">
                      <PhoneIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                      <div className="flex-1">
                        <div className="text-sm font-medium">Số điện thoại</div>
                        {isEditing ? <input type="tel" value={userData.phone} onChange={e => setUserData({
                      ...userData,
                      phone: e.target.value
                    })} className="w-full border border-gray-300 rounded px-2 py-1 text-sm" /> : <div className="text-sm text-gray-500">
                            {userData.phone}
                          </div>}
                      </div>
                    </div>
                    <div className="flex items-start">
                      <CalendarIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">Ngày tham gia</div>
                        <div className="text-sm text-gray-500">
                          {userData.joinDate}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-3">
                    Quyền hạn và vai trò
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-start">
                      <ShieldIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">Vai trò</div>
                        <div className="text-sm text-gray-500">
                          {currentUser?.role === 'admin' ? 'Quản trị viên' : currentUser?.role === 'warehouse' ? 'Nhân viên kho' : currentUser?.role === 'team_leader' ? 'Tổ trưởng' : currentUser?.role === 'sales' ? 'Nhân viên kinh doanh' : 'Người dùng'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <UserCogIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">Quyền hạn</div>
                        <div className="text-sm text-gray-500">
                          {currentUser?.role === 'admin' ? 'Quản lý toàn hệ thống' : currentUser?.role === 'warehouse' ? 'Quản lý kho và kiểm kê' : currentUser?.role === 'team_leader' ? 'Quản lý nhân viên và báo cáo' : currentUser?.role === 'sales' ? 'Xem tồn kho và báo cáo' : 'Hạn chế'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={onClose}>
                  Đóng
                </button>
                {isEditing && <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700" onClick={handleProfileSave}>
                    Lưu thay đổi
                  </button>}
              </div>
            </>}

          {activeTab === 'security' && <>
              <form onSubmit={handlePasswordChange} className="bg-gray-50 p-4 rounded-lg mb-6">
                <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                  <KeyIcon className="h-4 w-4 mr-2 text-indigo-600" />
                  Thay đổi mật khẩu
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mật khẩu hiện tại
                    </label>
                    <input type="password" value={passwordData.currentPassword} onChange={e => setPasswordData({
                  ...passwordData,
                  currentPassword: e.target.value
                })} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mật khẩu mới
                    </label>
                    <input type="password" value={passwordData.newPassword} onChange={e => setPasswordData({
                  ...passwordData,
                  newPassword: e.target.value
                })} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Xác nhận mật khẩu mới
                    </label>
                    <input type="password" value={passwordData.confirmPassword} onChange={e => setPasswordData({
                  ...passwordData,
                  confirmPassword: e.target.value
                })} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
                <button type="submit" className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                  Cập nhật mật khẩu
                </button>
              </form>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                  <Settings2Icon className="h-4 w-4 mr-2 text-indigo-600" />
                  Cài đặt bảo mật
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Xác thực hai yếu tố</p>
                      <p className="text-xs text-gray-500">
                        Tăng cường bảo mật cho tài khoản
                      </p>
                    </div>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" id="toggle" className="sr-only" checked={twoFactorEnabled} onChange={() => setTwoFactorEnabled(!twoFactorEnabled)} />
                      <label htmlFor="toggle" className={`block h-6 w-10 rounded-full cursor-pointer ${twoFactorEnabled ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                        <span className={`absolute left-0.5 top-0.5 bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform transform ${twoFactorEnabled ? 'translate-x-4' : ''}`}></span>
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        Thông báo đăng nhập mới
                      </p>
                      <p className="text-xs text-gray-500">
                        Nhận email khi có đăng nhập mới
                      </p>
                    </div>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" id="toggle2" className="sr-only" checked={loginNotificationsEnabled} onChange={() => setLoginNotificationsEnabled(!loginNotificationsEnabled)} />
                      <label htmlFor="toggle2" className={`block h-6 w-10 rounded-full cursor-pointer ${loginNotificationsEnabled ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                        <span className={`absolute left-0.5 top-0.5 bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform transform ${loginNotificationsEnabled ? 'translate-x-4' : ''}`}></span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700" onClick={handleSecuritySettingsSave}>
                  Lưu thay đổi
                </button>
              </div>
            </>}

          {activeTab === 'notifications' && <>
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <h4 className="font-medium text-gray-800 mb-3 flex items-center">
                  <BellIcon className="h-4 w-4 mr-2 text-indigo-600" />
                  Tùy chọn thông báo
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Thông báo email</p>
                      <p className="text-xs text-gray-500">
                        Nhận thông báo qua email
                      </p>
                    </div>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" id="email-toggle" className="sr-only" checked={emailNotificationsEnabled} onChange={() => setEmailNotificationsEnabled(!emailNotificationsEnabled)} />
                      <label htmlFor="email-toggle" className={`block h-6 w-10 rounded-full cursor-pointer ${emailNotificationsEnabled ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                        <span className={`absolute left-0.5 top-0.5 bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform transform ${emailNotificationsEnabled ? 'translate-x-4' : ''}`}></span>
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Thông báo hệ thống</p>
                      <p className="text-xs text-gray-500">
                        Nhận thông báo trong hệ thống
                      </p>
                    </div>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" id="system-toggle" className="sr-only" checked={systemNotificationsEnabled} onChange={() => setSystemNotificationsEnabled(!systemNotificationsEnabled)} />
                      <label htmlFor="system-toggle" className={`block h-6 w-10 rounded-full cursor-pointer ${systemNotificationsEnabled ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                        <span className={`absolute left-0.5 top-0.5 bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform transform ${systemNotificationsEnabled ? 'translate-x-4' : ''}`}></span>
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Cảnh báo kho hàng</p>
                      <p className="text-xs text-gray-500">
                        Thông báo khi kho gần đầy
                      </p>
                    </div>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" id="inventory-toggle" className="sr-only" checked={inventoryAlertsEnabled} onChange={() => setInventoryAlertsEnabled(!inventoryAlertsEnabled)} />
                      <label htmlFor="inventory-toggle" className={`block h-6 w-10 rounded-full cursor-pointer ${inventoryAlertsEnabled ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                        <span className={`absolute left-0.5 top-0.5 bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform transform ${inventoryAlertsEnabled ? 'translate-x-4' : ''}`}></span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-between">
                <button className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center" onClick={handleLogout}>
                  <LogOutIcon className="h-4 w-4 mr-2" />
                  Đăng xuất
                </button>
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700" onClick={handleNotificationSettingsSave}>
                  Lưu thay đổi
                </button>
              </div>
            </>}
        </div>
      </div>
    </div>;
};
export default UserProfileModal;