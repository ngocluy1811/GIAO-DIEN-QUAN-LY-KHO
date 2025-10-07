import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboardIcon, PackageIcon, UsersIcon, ClipboardListIcon, BoxIcon, BellIcon, SettingsIcon, LogOutIcon, MenuIcon, XIcon, ShieldIcon, ActivityIcon, EyeIcon, EyeOffIcon, LockIcon, User, MailIcon, KeyIcon, CheckCircleIcon, AlertCircleIcon, CalendarIcon, FileTextIcon, BellRingIcon, ClockIcon, TagIcon, TruckIcon } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { toast } from 'sonner';
import UserProfileModal from '../modals/UserProfileModal';
import NotificationManagementModal from '../modals/NotificationManagementModal';
import UserMessagesModal from '../modals/UserMessagesModal';
import UserCalendarModal from '../modals/UserCalendarModal';
import UserSettingsModal from '../modals/UserSettingsModal';
import ChangePasswordModal from '../auth/ChangePasswordModal';
import ProfileModal from '../auth/ProfileModal';
// import Header from './Header'; // Not used
import { useTheme } from '../../context/ThemeContext';
import { usePermission } from '../../context/PermissionContext';
import RouteGuard from '../permissions/RouteGuard';
interface DashboardLayoutProps {
  children: React.ReactNode;
}
const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [securityLogOpen, setSecurityLogOpen] = useState(false);
  const [lastLogin, setLastLogin] = useState<string>('');
  const [showUserProfileModal, setShowUserProfileModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showUserMessagesModal, setShowUserMessagesModal] = useState(false);
  const [showUserCalendarModal, setShowUserCalendarModal] = useState(false);
  const [showUserSettingsModal, setShowUserSettingsModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [activityLogs, setActivityLogs] = useState<{
    time: string;
    action: string;
  }[]>([]);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const notificationDropdownRef = useRef<HTMLDivElement>(null);
  const {
    currentUser,
    setCurrentUser
  } = useUser();
  const {
    compactMode
  } = useTheme();
  const {
    hasPermission
  } = usePermission();
  const location = useLocation();
  const navigate = useNavigate();

  // Define menu items first
  const menuItems = [{
    name: 'Tổng quan',
    icon: <LayoutDashboardIcon className="h-5 w-5" />,
    path: '/dashboard',
    permission: 'view_dashboard'
  }, {
    name: 'Quản lý kho',
    icon: <PackageIcon className="h-5 w-5" />,
    path: '/warehouse',
    permission: 'view_warehouse'
  }, {
    name: 'Quản lý sản xuất',
    icon: <BoxIcon className="h-5 w-5" />,
    path: '/production',
    permission: 'view_production'
  }, {
    name: 'Quản lý nhân viên',
    icon: <UsersIcon className="h-5 w-5" />,
    path: '/employees',
    permission: 'view_employees'
  }, {
    name: 'Báo cáo',
    icon: <ClipboardListIcon className="h-5 w-5" />,
    path: '/reports',
    permission: 'view_reports'
  }, {
    name: 'Sản phẩm',
    icon: <BoxIcon className="h-5 w-5" />,
    path: '/products',
    permission: 'view_products'
  }, {
    name: 'Danh mục',
    icon: <TagIcon className="h-5 w-5" />,
    path: '/categories',
    permission: 'view_products'
  }, {
    name: 'Nhà cung cấp',
    icon: <TruckIcon className="h-5 w-5" />,
    path: '/suppliers',
    permission: 'view_products'
  }, {
    name: 'Lô hàng',
    icon: <BoxIcon className="h-5 w-5" />,
    path: '/product-batches',
    permission: 'view_products'
  }, {
    name: 'Nhập/Xuất hàng',
    icon: <PackageIcon className="h-5 w-5" />,
    path: '/import-export',
    permission: 'view_products'
  }, {
    name: 'Kiểm kê',
    icon: <ActivityIcon className="h-5 w-5" />,
    path: '/inventory',
    permission: 'inventory_check'
  }, {
    name: 'Đơn xin phép',
    icon: <FileTextIcon className="h-5 w-5" />,
    path: '/leave-requests',
    permission: 'view_leave_requests'
  }, {
    name: 'Quản lý thông báo',
    icon: <BellRingIcon className="h-5 w-5" />,
    path: '/notifications',
    permission: 'view_notifications'
  }, {
    name: 'Chấm công',
    icon: <ClockIcon className="h-5 w-5" />,
    path: '/attendance',
    permission: 'view_attendance'
  }, {
    name: 'Cảnh báo',
    icon: <BellIcon className="h-5 w-5" />,
    path: '/alerts',
    permission: 'view_alerts'
  }, {
    name: 'Cài đặt',
    icon: <SettingsIcon className="h-5 w-5" />,
    path: '/settings',
    permission: 'manage_settings'
  }];

  // Auto-redirect to first available page if user doesn't have dashboard permission
  useEffect(() => {
    // Add a small delay to ensure permissions are loaded
    const timer = setTimeout(() => {
      // Only check if we're on dashboard page and user doesn't have permission
      if (location.pathname === '/dashboard' && !hasPermission('view_dashboard')) {
        console.log('🚀 User does not have dashboard permission, redirecting...');
        // Find first menu item that user has permission to access
        const firstAvailableItem = menuItems.find(item => {
          const hasAccess = hasPermission(item.permission);
          console.log(`Checking ${item.name} (${item.permission}): ${hasAccess}`);
          return hasAccess;
        });
        
        if (firstAvailableItem) {
          console.log(`✅ Redirecting to: ${firstAvailableItem.path}`);
          navigate(firstAvailableItem.path);
        } else {
          console.log('❌ No available pages found for user');
        }
      }
    }, 100); // 100ms delay

    return () => clearTimeout(timer);
  }, [location.pathname, hasPermission, navigate, menuItems]);

  // Sample notification data
  const notifications = [{
    id: 1,
    title: 'Cảnh báo tồn kho',
    message: 'Sản phẩm A sắp hết hàng',
    time: '10 phút trước',
    read: false,
    type: 'warning'
  }, {
    id: 2,
    title: 'Đơn hàng mới',
    message: 'Đơn hàng #12345 vừa được tạo',
    time: '30 phút trước',
    read: false,
    type: 'info'
  }, {
    id: 3,
    title: 'Nhập kho hoàn tất',
    message: 'Đơn nhập kho #NH001 đã hoàn tất',
    time: '2 giờ trước',
    read: true,
    type: 'success'
  }, {
    id: 4,
    title: 'Bảo trì hệ thống',
    message: 'Hệ thống sẽ bảo trì lúc 22:00 tối nay',
    time: 'Hôm qua',
    read: true,
    type: 'info'
  }];
  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (notificationDropdownRef.current && !notificationDropdownRef.current.contains(event.target as Node)) {
        setNotificationDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  // Giả lập dữ liệu đăng nhập và hoạt động
  useEffect(() => {
    setLastLogin('10/05/2023 08:15:23');
    setActivityLogs([{
      time: '10/05/2023 08:15:23',
      action: 'Đăng nhập vào hệ thống'
    }, {
      time: '10/05/2023 08:16:05',
      action: 'Truy cập trang Quản lý kho'
    }, {
      time: '10/05/2023 08:30:12',
      action: 'Xuất báo cáo tồn kho'
    }, {
      time: '10/05/2023 09:05:33',
      action: 'Cập nhật thông tin sản phẩm'
    }, {
      time: '10/05/2023 09:20:18',
      action: 'Truy cập trang Quản lý sản xuất'
    }]);
  }, []);
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };
  const handleLogout = () => {
    toast.info('Đang đăng xuất khỏi hệ thống...', {
      duration: 2000
    });
    setTimeout(() => {
      setCurrentUser(null);
      navigate('/'); // Navigate to home page instead of login page
    }, 1000);
  };
  const toggleUserDropdown = () => {
    setUserDropdownOpen(!userDropdownOpen);
    setNotificationDropdownOpen(false);
  };
  const toggleNotificationDropdown = () => {
    setNotificationDropdownOpen(!notificationDropdownOpen);
    setUserDropdownOpen(false);
  };
  const openFullUserProfile = () => {
    setUserDropdownOpen(false);
    setShowProfileModal(true);
  };
  const openFullNotifications = () => {
    setNotificationDropdownOpen(false);
    setShowNotificationModal(true);
  };
  const openUserMessages = () => {
    setUserDropdownOpen(false);
    setShowUserMessagesModal(true);
  };
  const openUserCalendar = () => {
    setUserDropdownOpen(false);
    setShowUserCalendarModal(true);
  };
  const openUserSettings = () => {
    setUserDropdownOpen(false);
    setShowUserSettingsModal(true);
  };
  const openChangePassword = () => {
    setUserDropdownOpen(false);
    setShowChangePasswordModal(true);
  };
  // Company logo URL (not used currently)
  // const companyLogoUrl = "/image.png";
  // const companyName = 'CÔNG TY CỔ PHẦN HẢI DƯƠNG DẦU TIẾNG';
  return <RouteGuard>
      <div className={`flex h-screen ${compactMode ? 'compact-mode' : ''}`}>
        {/* Sidebar cho desktop */}
        <div className={`${sidebarOpen ? 'w-64' : 'w-20'} hidden md:block bg-indigo-800 text-white transition-all duration-300 ease-in-out shadow-lg sidebar-menu`}>
          <div className="h-full flex flex-col">
            <div className={`p-4 flex items-center ${!sidebarOpen && 'justify-center'}`}>
              {sidebarOpen ? <div className="flex flex-col items-center">
                  <div className="bg-white p-3 rounded-lg mb-2">
                    <BoxIcon className="h-8 w-8 text-indigo-600" />
                  </div>
                  <span className="text-center text-sm font-semibold text-white">
                    HDDT WMS
                  </span>
                </div> : <div className="bg-white p-2 rounded-lg">
                  <BoxIcon className="h-6 w-6 text-indigo-600" />
                </div>}
            </div>
            <div className="border-t border-indigo-700 pt-4 flex-grow">
              <ul className="space-y-1">
                {menuItems.map(item => {
                // Check if user has permission to view this menu item
                if (!hasPermission(item.permission)) return null;
                return <li key={item.name}>
                      <Link to={item.path} className={`flex items-center ${sidebarOpen ? 'px-4' : 'justify-center px-2'} py-3 text-indigo-200 hover:bg-indigo-700 hover:text-white ${location.pathname === item.path ? 'bg-indigo-900 text-white border-l-4 border-white' : ''}`}>
                        {item.icon}
                        {sidebarOpen && <span className="ml-3">{item.name}</span>}
                      </Link>
                    </li>;
              })}
              </ul>
            </div>
            <div className="p-4 border-t border-indigo-700">
              <button onClick={toggleSidebar} className="w-full flex items-center justify-center p-2 rounded-md bg-indigo-700 text-white hover:bg-indigo-600">
                {sidebarOpen ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile sidebar */}
        <div className={`fixed inset-0 z-40 md:hidden bg-gray-600 bg-opacity-75 transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={closeMobileMenu}></div>
        <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-indigo-800 text-white transform transition-transform duration-300 ease-in-out md:hidden ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="h-full flex flex-col">
            <div className="p-4 flex items-center justify-between">
              <div className="flex flex-col items-center">
                <div className="bg-white p-3 rounded-lg mb-2">
                  <BoxIcon className="h-8 w-8 text-indigo-600" />
                </div>
                <span className="text-xs font-semibold text-center text-white">
                  HDDT WMS
                </span>
              </div>
              <button onClick={closeMobileMenu}>
                <XIcon className="h-6 w-6 text-indigo-200" />
              </button>
            </div>
            <div className="border-t border-indigo-700 pt-4 flex-grow">
              <ul className="space-y-1">
                {menuItems.map(item => {
                // Check if user has permission to view this menu item
                if (!hasPermission(item.permission)) return null;
                return <li key={item.name}>
                      <Link to={item.path} className={`flex items-center px-4 py-3 text-indigo-200 hover:bg-indigo-700 hover:text-white ${location.pathname === item.path ? 'bg-indigo-900 text-white border-l-4 border-white' : ''}`} onClick={closeMobileMenu}>
                        {item.icon}
                        <span className="ml-3">{item.name}</span>
                      </Link>
                    </li>;
              })}
              </ul>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden content-area">
          {/* Top navbar */}
          <header className="bg-white shadow">
            <div className="px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
              <div className="flex items-center">
                <button onClick={() => setMobileMenuOpen(true)} className="md:hidden text-gray-600 hover:text-gray-900 focus:outline-none">
                  <MenuIcon className="h-6 w-6" />
                </button>
                <h1 className="ml-2 md:ml-0 text-lg font-medium text-gray-800">
                  {menuItems.find(item => item.path === location.pathname)?.name || 'Trang chủ'}
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <button className="text-gray-600 hover:text-gray-900 relative focus:outline-none" onClick={() => setSecurityLogOpen(!securityLogOpen)}>
                  <LockIcon className="h-5 w-5" />
                  <span className="sr-only">Thông tin bảo mật</span>
                </button>

                {/* Notification dropdown */}
                <div className="relative" ref={notificationDropdownRef}>
                  <button className="text-gray-600 hover:text-gray-900 relative focus:outline-none" onClick={toggleNotificationDropdown}>
                    <BellIcon className="h-5 w-5" />
                    <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500"></span>
                    <span className="sr-only">Thông báo</span>
                  </button>
                  {notificationDropdownOpen && <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-50 border border-gray-200">
                      <div className="p-3 bg-indigo-50 border-b border-gray-200 flex justify-between items-center">
                        <h3 className="font-medium text-indigo-800 flex items-center">
                          <BellIcon className="h-4 w-4 mr-2" />
                          Thông báo
                        </h3>
                        <div className="flex items-center">
                          <button className="text-xs text-indigo-700 hover:text-indigo-900" onClick={openFullNotifications}>
                            Xem tất cả
                          </button>
                        </div>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? <div className="p-4 text-center text-gray-500">
                            Không có thông báo mới
                          </div> : notifications.map(notification => <div key={notification.id} className={`p-3 border-b border-gray-100 hover:bg-gray-50 ${!notification.read ? 'bg-blue-50' : ''}`}>
                              <div className="flex items-start">
                                <div className="flex-shrink-0 mr-3">
                                  {notification.type === 'warning' && <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
                                      <AlertCircleIcon className="h-4 w-4 text-yellow-600" />
                                    </div>}
                                  {notification.type === 'success' && <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                                      <CheckCircleIcon className="h-4 w-4 text-green-600" />
                                    </div>}
                                  {notification.type === 'info' && <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                      <BellIcon className="h-4 w-4 text-blue-600" />
                                    </div>}
                                </div>
                                <div className="flex-1">
                                  <div className="flex justify-between">
                                    <p className={`text-sm font-medium ${!notification.read ? 'text-indigo-800' : 'text-gray-800'}`}>
                                      {notification.title}
                                    </p>
                                    <span className="text-xs text-gray-500">
                                      {notification.time}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-600 mt-1">
                                    {notification.message}
                                  </p>
                                </div>
                              </div>
                            </div>)}
                      </div>
                      <div className="p-2 border-t border-gray-200 bg-gray-50">
                        <button className="w-full text-center text-sm text-indigo-600 hover:text-indigo-800 py-1" onClick={() => {
                      toast.success('Đã đánh dấu tất cả là đã đọc');
                      setNotificationDropdownOpen(false);
                    }}>
                          Đánh dấu tất cả là đã đọc
                        </button>
                      </div>
                    </div>}
                </div>

                <div className="border-l border-gray-300 h-6"></div>

                {/* User profile dropdown */}
                <div className="relative" ref={userDropdownRef}>
                  <div className="flex items-center cursor-pointer" onClick={toggleUserDropdown}>
                    <div className="bg-indigo-100 p-2 rounded-full">
                      <UsersIcon className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div className="ml-2 hidden md:block">
                      <p className="text-sm font-medium text-gray-800">
                        {currentUser?.username}
                      </p>
                      <p className="text-xs text-gray-500">
                        {currentUser?.role}
                      </p>
                    </div>
                  </div>
                  {userDropdownOpen && <div className="absolute right-0 mt-2 w-72 bg-white rounded-md shadow-lg z-50 border border-gray-200">
                      <div className="p-3 bg-indigo-50 border-b border-gray-200">
                        <div className="flex items-center">
                          <div className="bg-indigo-100 p-2 rounded-full">
                            <User className="h-6 w-6 text-indigo-600" />
                          </div>
                          <div className="ml-3">
                            <p className="text-sm font-medium text-gray-800">
                              {currentUser?.username}
                            </p>
                            <p className="text-xs text-gray-500">
                              {currentUser?.role}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="py-1">
                        <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center" onClick={openFullUserProfile}>
                          <User className="h-4 w-4 mr-3 text-gray-500" />
                          Thông tin cá nhân
                        </button>
                        <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center" onClick={openUserMessages}>
                          <MailIcon className="h-4 w-4 mr-3 text-gray-500" />
                          Tin nhắn
                        </button>
                        <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center" onClick={openUserCalendar}>
                          <CalendarIcon className="h-4 w-4 mr-3 text-gray-500" />
                          Lịch làm việc
                        </button>
                        <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center" onClick={openUserSettings}>
                          <SettingsIcon className="h-4 w-4 mr-3 text-gray-500" />
                          Cài đặt tài khoản
                        </button>
                        <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center" onClick={openChangePassword}>
                          <KeyIcon className="h-4 w-4 mr-3 text-gray-500" />
                          Đổi mật khẩu
                        </button>
                      </div>
                      <div className="border-t border-gray-200 py-1">
                        <button className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center" onClick={handleLogout}>
                          <LogOutIcon className="h-4 w-4 mr-3 text-red-500" />
                          Đăng xuất
                        </button>
                      </div>
                    </div>}
                </div>

                <button onClick={handleLogout} className="text-gray-600 hover:text-red-600 focus:outline-none" title="Đăng xuất">
                  <LogOutIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </header>

          {/* Security log popup */}
          {securityLogOpen && <div className="absolute top-16 right-4 w-80 bg-white border border-gray-200 shadow-lg rounded-lg z-50">
              <div className="p-3 bg-indigo-50 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-medium text-indigo-800 flex items-center">
                  <LockIcon className="h-4 w-4 mr-2" />
                  Thông tin bảo mật
                </h3>
                <button onClick={() => setSecurityLogOpen(false)} className="text-gray-500 hover:text-gray-700">
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
              <div className="p-3">
                <div className="mb-3">
                  <p className="text-sm text-gray-600">Đăng nhập gần nhất:</p>
                  <p className="text-sm font-medium">{lastLogin}</p>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <p className="text-sm text-gray-600 mb-1">
                    Hoạt động gần đây:
                  </p>
                  <div className="max-h-48 overflow-y-auto">
                    {activityLogs.map((log, index) => <div key={index} className="text-xs py-1 border-b border-gray-100">
                        <span className="text-gray-500">{log.time}</span>
                        <p className="text-gray-800">{log.action}</p>
                      </div>)}
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-center text-gray-500">
                  Mọi hoạt động đều được ghi lại để bảo mật
                </div>
              </div>
            </div>}

          {/* User Profile Modal (full screen) */}
          {showUserProfileModal && <UserProfileModal onClose={() => setShowUserProfileModal(false)} />}

          {/* Profile Modal */}
          {showProfileModal && <ProfileModal isOpen={showProfileModal} onClose={() => setShowProfileModal(false)} />}

          {/* Notification Modal (full screen) */}
          {showNotificationModal && <NotificationManagementModal onClose={() => setShowNotificationModal(false)} />}

          {/* User Messages Modal */}
          {showUserMessagesModal && <UserMessagesModal onClose={() => setShowUserMessagesModal(false)} />}

          {/* User Calendar Modal */}
          {showUserCalendarModal && <UserCalendarModal onClose={() => setShowUserCalendarModal(false)} />}

          {/* User Settings Modal */}
          {showUserSettingsModal && <UserSettingsModal onClose={() => setShowUserSettingsModal(false)} />}

          {/* Change Password Modal */}
          {showChangePasswordModal && <ChangePasswordModal isOpen={showChangePasswordModal} onClose={() => setShowChangePasswordModal(false)} />}

          {/* Main content area */}
          <main className="flex-1 overflow-y-auto bg-gray-100 p-4 sm:p-6 lg:p-8">
            {location.pathname === '/dashboard' && !hasPermission('view_dashboard') ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="bg-white p-8 rounded-lg shadow-lg">
                    <div className="bg-indigo-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                      <LayoutDashboardIcon className="h-8 w-8 text-indigo-600" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Không có quyền truy cập</h2>
                    <p className="text-gray-600 mb-4">Bạn không có quyền xem trang tổng quan này.</p>
                    <p className="text-sm text-gray-500">Đang chuyển hướng đến trang phù hợp...</p>
                  </div>
                </div>
              </div>
            ) : (
              children
            )}
          </main>
        </div>
      </div>
    </RouteGuard>;
};
export default DashboardLayout;