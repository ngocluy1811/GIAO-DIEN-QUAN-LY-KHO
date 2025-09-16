import React, { useState } from 'react';
import { BellIcon, User, LogOutIcon, SettingsIcon, CheckIcon, TrashIcon, AlertCircleIcon, CheckCircleIcon, ClockIcon, BoxIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import UserProfileModal from '../modals/UserProfileModal';
import NotificationManagementModal from '../modals/NotificationManagementModal';
import { useTheme } from '../../context/ThemeContext';
type HeaderProps = {
  username: string;
  role: string;
};
const Header: React.FC<HeaderProps> = ({
  username,
  role
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserProfileModal, setShowUserProfileModal] = useState(false);
  const [showNotificationManagementModal, setShowNotificationManagementModal] = useState(false);
  const navigate = useNavigate();
  const {
    setCurrentUser,
    setRole
  } = useUser();
  const {
    theme
  } = useTheme();
  const handleLogout = () => {
    setCurrentUser(null);
    setRole(null);
    navigate('/'); // Navigate to home page instead of login page
  };
  // Get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertCircleIcon className="h-4 w-4 text-amber-500" />;
      case 'success':
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircleIcon className="h-4 w-4 text-red-500" />;
      default:
        return <BellIcon className="h-4 w-4 text-blue-500" />;
    }
  };
  const notifications = [{
    id: 1,
    text: 'Vị trí A12 đã đầy',
    time: '15 phút trước',
    isNew: true,
    type: 'warning'
  }, {
    id: 2,
    text: 'Yêu cầu xuất hàng mới',
    time: '1 giờ trước',
    isNew: true,
    type: 'info'
  }, {
    id: 3,
    text: 'Nhập kho hoàn tất',
    time: '3 giờ trước',
    isNew: false,
    type: 'success'
  }, {
    id: 4,
    text: 'Cảnh báo hết hàng',
    time: '5 giờ trước',
    isNew: true,
    type: 'error'
  }];
  const handleOpenProfile = () => {
    setShowUserMenu(false);
    setShowUserProfileModal(true);
  };
  const handleOpenNotificationManagement = () => {
    setShowNotifications(false);
    setShowNotificationManagementModal(true);
  };
  // Company logo URL - Updated with a reliable URL
  const companyLogoUrl = "/image.png";
  const companyName = 'CÔNG TY CỔ PHẦN HẢI DƯƠNG DẦU TIẾNG';
  return <>
      <header className="bg-white shadow-sm z-10">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-indigo-600 p-3 rounded-lg mr-3 flex items-center justify-center">
              <BoxIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-800">HDDT WMS</h1>
              <p className="text-sm text-gray-600">
                Quản lý hiệu quả - Tối ưu hóa vận hành
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <button className="p-1 rounded-full text-gray-600 hover:bg-gray-100" onClick={() => setShowNotifications(!showNotifications)}>
                <BellIcon className="h-6 w-6" />
                {notifications.some(n => n.isNew) && <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>}
              </button>
              {showNotifications && <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg py-1 z-10 border border-gray-200">
                  <div className="px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                    <p className="font-medium">Thông báo</p>
                    <div className="flex space-x-2">
                      <button className="text-gray-500 hover:text-gray-700" title="Đánh dấu tất cả là đã đọc">
                        <CheckIcon className="h-4 w-4" />
                      </button>
                      <button className="text-gray-500 hover:text-gray-700" title="Xóa tất cả thông báo">
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.map(notification => <div key={notification.id} className={`px-4 py-2 hover:bg-gray-50 border-b border-gray-100 ${notification.isNew ? 'bg-blue-50' : ''}`}>
                        <div className="flex items-start">
                          <div className="mr-3 mt-0.5">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1">
                            <p className={`text-sm ${notification.isNew ? 'font-medium' : ''}`}>
                              {notification.text}
                            </p>
                            <div className="flex items-center mt-1 text-xs text-gray-500">
                              <ClockIcon className="h-3 w-3 mr-1" />
                              <span>{notification.time}</span>
                            </div>
                          </div>
                          {notification.isNew && <span className="bg-blue-100 text-blue-800 text-xs px-1.5 py-0.5 rounded">
                              Mới
                            </span>}
                        </div>
                      </div>)}
                  </div>
                  <div className="px-4 py-2 text-center border-t border-gray-200">
                    <button className="text-sm text-indigo-600 hover:text-indigo-800" onClick={handleOpenNotificationManagement}>
                      Xem tất cả thông báo
                    </button>
                  </div>
                </div>}
            </div>
            <div className="relative border-l pl-4">
              <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setShowUserMenu(!showUserMenu)}>
                <div className="bg-indigo-100 p-2 rounded-full">
                  <User className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">{username}</p>
                  <p className="text-xs text-gray-500">{role}</p>
                </div>
                <button className="p-1 rounded-full text-gray-600 hover:bg-gray-100">
                  <LogOutIcon className="h-5 w-5" />
                </button>
              </div>
              {showUserMenu && <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-10 border border-gray-200">
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center" onClick={handleOpenProfile}>
                    <User className="h-4 w-4 mr-2" /> Hồ sơ
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center">
                    <SettingsIcon className="h-4 w-4 mr-2" /> Cài đặt
                  </button>
                  <hr className="my-1" />
                  <button className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center" onClick={handleLogout}>
                    <LogOutIcon className="h-4 w-4 mr-2" /> Đăng xuất
                  </button>
                </div>}
            </div>
          </div>
        </div>
      </header>
      {/* User Profile Modal */}
      {showUserProfileModal && <UserProfileModal onClose={() => setShowUserProfileModal(false)} />}
      {/* Notification Management Modal */}
      {showNotificationManagementModal && <NotificationManagementModal onClose={() => setShowNotificationManagementModal(false)} />}
    </>;
};
export default Header;