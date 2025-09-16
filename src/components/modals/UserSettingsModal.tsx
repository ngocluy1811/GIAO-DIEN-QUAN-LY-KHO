import React, { useEffect, useState, useRef } from 'react';
import { XIcon, User, MailIcon, PhoneIcon, MapPinIcon, BellIcon, EyeIcon, EyeOffIcon, SaveIcon } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { toast } from 'sonner';
import UserProfileService, { UserProfile } from '../../services/UserProfileService';
import SecurityService, { SecuritySettings } from '../../services/SecurityService';
import { useTheme } from '../../context/ThemeContext';
import { useNotificationSettings } from '../../context/NotificationSettingsContext';
interface UserSettingsModalProps {
  onClose: () => void;
}
const UserSettingsModal: React.FC<UserSettingsModalProps> = ({
  onClose
}) => {
  const {
    currentUser
  } = useUser();
  const userId = currentUser?.username || 'admin';
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'appearance' | 'security'>('profile');
  // Services
  const profileService = UserProfileService.getInstance();
  const securityService = SecurityService.getInstance();
  // Context hooks
  const {
    theme,
    fontSize,
    compactMode,
    showHelp,
    setTheme,
    setFontSize,
    setCompactMode,
    setShowHelp,
    applyTheme
  } = useTheme();
  const {
    settings: notificationSettings,
    updateSettings: updateNotificationSettings,
    saveSettings: saveNotificationSettings,
    requestNotificationPermission,
    hasNotificationPermission
  } = useNotificationSettings();
  // User profile state
  const [userProfile, setUserProfile] = useState<UserProfile>({
    username: '',
    fullName: '',
    email: '',
    phone: '',
    address: '',
    department: '',
    position: '',
    bio: '',
    avatar: ''
  });
  // Security settings state
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorAuth: false,
    loginNotifications: true,
    sessionTimeout: '30',
    deviceHistory: []
  });
  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Loading states
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isLoadingSecurity, setIsLoadingSecurity] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEnablingTwoFactor, setIsEnablingTwoFactor] = useState(false);
  // Load user profile and security settings
  useEffect(() => {
    const loadUserProfile = async () => {
      setIsLoadingProfile(true);
      try {
        const profile = profileService.getUserProfile(userId);
        setUserProfile(profile);
      } catch (error) {
        console.error('Error loading user profile:', error);
        toast.error('Không thể tải thông tin người dùng');
      } finally {
        setIsLoadingProfile(false);
      }
    };
    const loadSecuritySettings = async () => {
      setIsLoadingSecurity(true);
      try {
        const settings = securityService.getSecuritySettings(userId);
        setSecuritySettings(settings);
      } catch (error) {
        console.error('Error loading security settings:', error);
        toast.error('Không thể tải cài đặt bảo mật');
      } finally {
        setIsLoadingSecurity(false);
      }
    };
    loadUserProfile();
    loadSecuritySettings();
  }, [userId]);
  // Handle profile update
  const handleProfileUpdate = async () => {
    setIsSaving(true);
    try {
      const success = profileService.updateUserProfile(userId, userProfile);
      if (success) {
        toast.success('Thông tin cá nhân đã được cập nhật');
      } else {
        toast.error('Không thể cập nhật thông tin cá nhân');
      }
    } catch (error) {
      console.error('Error updating user profile:', error);
      toast.error('Không thể cập nhật thông tin cá nhân');
    } finally {
      setIsSaving(false);
    }
  };
  // Handle notification update
  const handleNotificationUpdate = () => {
    saveNotificationSettings();
  };
  // Handle appearance update
  const handleAppearanceUpdate = () => {
    applyTheme();
    toast.success('Cài đặt giao diện đã được cập nhật');
  };
  // Handle security update
  const handleSecurityUpdate = async () => {
    setIsSaving(true);
    try {
      const success = securityService.updateSecuritySettings(userId, securitySettings);
      if (success) {
        toast.success('Cài đặt bảo mật đã được cập nhật');
      } else {
        toast.error('Không thể cập nhật cài đặt bảo mật');
      }
    } catch (error) {
      console.error('Error updating security settings:', error);
      toast.error('Không thể cập nhật cài đặt bảo mật');
    } finally {
      setIsSaving(false);
    }
  };
  // Handle avatar change
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    if (file.size > 2 * 1024 * 1024) {
      // 2MB
      toast.error('Kích thước ảnh không được vượt quá 2MB');
      return;
    }
    try {
      const avatarUrl = await profileService.updateAvatar(userId, file);
      setUserProfile(prev => ({
        ...prev,
        avatar: avatarUrl
      }));
      toast.success('Ảnh đại diện đã được cập nhật');
    } catch (error) {
      console.error('Error updating avatar:', error);
      toast.error('Không thể cập nhật ảnh đại diện');
    }
  };
  // Handle logout all devices
  const handleLogoutAllDevices = async () => {
    try {
      const success = await securityService.logoutAllDevices(userId);
      if (success) {
        // Update local state
        setSecuritySettings(prev => ({
          ...prev,
          deviceHistory: prev.deviceHistory.filter(device => device.current)
        }));
      }
    } catch (error) {
      console.error('Error logging out all devices:', error);
      toast.error('Không thể đăng xuất khỏi tất cả các thiết bị');
    }
  };
  // Handle logout device
  const handleLogoutDevice = async (deviceId: string) => {
    try {
      const success = await securityService.logoutDevice(userId, deviceId);
      if (success) {
        // Update local state
        setSecuritySettings(prev => ({
          ...prev,
          deviceHistory: prev.deviceHistory.filter(device => device.id !== deviceId)
        }));
      }
    } catch (error) {
      console.error('Error logging out device:', error);
      toast.error('Không thể đăng xuất khỏi thiết bị');
    }
  };
  // Handle two-factor toggle
  const handleTwoFactorToggle = async () => {
    setIsEnablingTwoFactor(true);
    try {
      let success: boolean;
      if (securitySettings.twoFactorAuth) {
        success = await securityService.disableTwoFactor(userId);
        if (success) {
          toast.success('Đã tắt xác thực hai yếu tố');
          setSecuritySettings(prev => ({
            ...prev,
            twoFactorAuth: false
          }));
        }
      } else {
        success = await securityService.enableTwoFactor(userId);
        if (success) {
          toast.success('Đã bật xác thực hai yếu tố');
          setSecuritySettings(prev => ({
            ...prev,
            twoFactorAuth: true
          }));
        }
      }
    } catch (error) {
      console.error('Error toggling two-factor auth:', error);
      toast.error('Không thể thay đổi cài đặt xác thực hai yếu tố');
    } finally {
      setIsEnablingTwoFactor(false);
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-indigo-50">
          <h2 className="text-lg font-medium text-indigo-800">
            Cài đặt tài khoản
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-r border-gray-200 bg-gray-50">
            <nav className="p-4 space-y-1">
              <button className={`w-full text-left px-4 py-2 rounded-md ${activeTab === 'profile' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`} onClick={() => setActiveTab('profile')}>
                <div className="flex items-center">
                  <User className="h-5 w-5 mr-3" />
                  <span>Thông tin cá nhân</span>
                </div>
              </button>
              <button className={`w-full text-left px-4 py-2 rounded-md ${activeTab === 'notifications' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`} onClick={() => setActiveTab('notifications')}>
                <div className="flex items-center">
                  <BellIcon className="h-5 w-5 mr-3" />
                  <span>Thông báo</span>
                </div>
              </button>
              <button className={`w-full text-left px-4 py-2 rounded-md ${activeTab === 'appearance' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`} onClick={() => setActiveTab('appearance')}>
                <div className="flex items-center">
                  <EyeIcon className="h-5 w-5 mr-3" />
                  <span>Giao diện</span>
                </div>
              </button>
              <button className={`w-full text-left px-4 py-2 rounded-md ${activeTab === 'security' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`} onClick={() => setActiveTab('security')}>
                <div className="flex items-center">
                  <EyeOffIcon className="h-5 w-5 mr-3" />
                  <span>Bảo mật</span>
                </div>
              </button>
            </nav>
          </div>

          {/* Main content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Profile Settings */}
            {activeTab === 'profile' && <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4">
                  Thông tin cá nhân
                </h3>
                {isLoadingProfile ? <div className="flex justify-center items-center h-40">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
                  </div> : <>
                    <div className="mb-6 flex items-center">
                      <div className="mr-4">
                        <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center overflow-hidden">
                          {userProfile.avatar ? <img src={userProfile.avatar} alt="Avatar" className="w-24 h-24 rounded-full object-cover" /> : <User className="h-12 w-12 text-indigo-600" />}
                        </div>
                      </div>
                      <div>
                        <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={handleAvatarChange} />
                        <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm" onClick={() => fileInputRef.current?.click()}>
                          Thay đổi ảnh
                        </button>
                        <p className="text-xs text-gray-500 mt-1">
                          Định dạng JPG, GIF hoặc PNG. Kích thước tối đa 2MB.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tên đăng nhập
                        </label>
                        <input type="text" value={userProfile.username} onChange={e => setUserProfile({
                    ...userProfile,
                    username: e.target.value
                  })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" disabled />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Họ và tên
                        </label>
                        <input type="text" value={userProfile.fullName} onChange={e => setUserProfile({
                    ...userProfile,
                    fullName: e.target.value
                  })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Email
                        </label>
                        <div className="relative">
                          <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                          <input type="email" value={userProfile.email} onChange={e => setUserProfile({
                      ...userProfile,
                      email: e.target.value
                    })} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Số điện thoại
                        </label>
                        <div className="relative">
                          <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                          <input type="tel" value={userProfile.phone} onChange={e => setUserProfile({
                      ...userProfile,
                      phone: e.target.value
                    })} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Địa chỉ
                        </label>
                        <div className="relative">
                          <MapPinIcon className="absolute left-3 top-3 text-gray-400 h-5 w-5" />
                          <input type="text" value={userProfile.address} onChange={e => setUserProfile({
                      ...userProfile,
                      address: e.target.value
                    })} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Phòng ban
                        </label>
                        <input type="text" value={userProfile.department} onChange={e => setUserProfile({
                    ...userProfile,
                    department: e.target.value
                  })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Chức vụ
                        </label>
                        <input type="text" value={userProfile.position} onChange={e => setUserProfile({
                    ...userProfile,
                    position: e.target.value
                  })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Giới thiệu bản thân
                        </label>
                        <textarea value={userProfile.bio} onChange={e => setUserProfile({
                    ...userProfile,
                    bio: e.target.value
                  })} rows={3} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                      <button onClick={handleProfileUpdate} disabled={isSaving} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center disabled:bg-indigo-400">
                        {isSaving ? <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Đang lưu...
                          </> : <>
                            <SaveIcon className="h-4 w-4 mr-2" />
                            Lưu thay đổi
                          </>}
                      </button>
                    </div>
                  </>}
              </div>}

            {/* Notification Settings */}
            {activeTab === 'notifications' && <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4">
                  Cài đặt thông báo
                </h3>
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      Kênh thông báo
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Thông báo qua email</div>
                          <div className="text-sm text-gray-500">
                            Nhận thông báo qua email
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={notificationSettings.emailNotifications} onChange={() => updateNotificationSettings({
                        emailNotifications: !notificationSettings.emailNotifications
                      })} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">
                            Thông báo trên trình duyệt
                          </div>
                          <div className="text-sm text-gray-500">
                            Hiển thị thông báo trên trình duyệt
                          </div>
                          {notificationSettings.browserNotifications && !hasNotificationPermission && <div className="text-xs text-orange-600 mt-1">
                                Bạn cần cấp quyền thông báo cho trình duyệt
                                <button className="ml-2 text-indigo-600 underline" onClick={requestNotificationPermission}>
                                  Cấp quyền
                                </button>
                              </div>}
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={notificationSettings.browserNotifications} onChange={() => {
                        updateNotificationSettings({
                          browserNotifications: !notificationSettings.browserNotifications
                        });
                        if (!notificationSettings.browserNotifications && !hasNotificationPermission) {
                          requestNotificationPermission();
                        }
                      }} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Thông báo SMS</div>
                          <div className="text-sm text-gray-500">
                            Nhận thông báo qua tin nhắn SMS
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={notificationSettings.smsNotifications} onChange={() => updateNotificationSettings({
                        smsNotifications: !notificationSettings.smsNotifications
                      })} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      Loại thông báo
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">
                            Cảnh báo tồn kho thấp
                          </div>
                          <div className="text-sm text-gray-500">
                            Thông báo khi sản phẩm sắp hết hàng
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={notificationSettings.lowStockAlerts} onChange={() => updateNotificationSettings({
                        lowStockAlerts: !notificationSettings.lowStockAlerts
                      })} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Cập nhật hệ thống</div>
                          <div className="text-sm text-gray-500">
                            Thông báo về các cập nhật hệ thống
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={notificationSettings.systemUpdates} onChange={() => updateNotificationSettings({
                        systemUpdates: !notificationSettings.systemUpdates
                      })} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Phân công công việc</div>
                          <div className="text-sm text-gray-500">
                            Thông báo khi được phân công công việc mới
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={notificationSettings.taskAssignments} onChange={() => updateNotificationSettings({
                        taskAssignments: !notificationSettings.taskAssignments
                      })} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Báo cáo hàng ngày</div>
                          <div className="text-sm text-gray-500">
                            Nhận báo cáo tổng hợp hàng ngày
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={notificationSettings.dailyReports} onChange={() => updateNotificationSettings({
                        dailyReports: !notificationSettings.dailyReports
                      })} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <button onClick={handleNotificationUpdate} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center">
                    <SaveIcon className="h-4 w-4 mr-2" />
                    Lưu thay đổi
                  </button>
                </div>
              </div>}

            {/* Appearance Settings */}
            {activeTab === 'appearance' && <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4">
                  Cài đặt giao diện
                </h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Chủ đề
                    </label>
                    <div className="grid grid-cols-3 gap-4">
                      <div className={`border rounded-md p-4 cursor-pointer ${theme === 'light' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'}`} onClick={() => {
                    setTheme('light');
                    applyTheme('light');
                  }}>
                        <div className="h-20 bg-white border border-gray-200 rounded-md mb-2"></div>
                        <div className="text-center text-sm font-medium">
                          Sáng
                        </div>
                      </div>
                      <div className={`border rounded-md p-4 cursor-pointer ${theme === 'dark' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'}`} onClick={() => {
                    setTheme('dark');
                    applyTheme('dark');
                  }}>
                        <div className="h-20 bg-gray-800 border border-gray-700 rounded-md mb-2"></div>
                        <div className="text-center text-sm font-medium">
                          Tối
                        </div>
                      </div>
                      <div className={`border rounded-md p-4 cursor-pointer ${theme === 'system' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'}`} onClick={() => {
                    setTheme('system');
                    applyTheme('system');
                  }}>
                        <div className="h-20 bg-gradient-to-r from-white to-gray-800 border border-gray-200 rounded-md mb-2"></div>
                        <div className="text-center text-sm font-medium">
                          Hệ thống
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cỡ chữ
                    </label>
                    <div className="flex space-x-4">
                      <div className={`border rounded-md px-4 py-2 cursor-pointer ${fontSize === 'small' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'}`} onClick={() => setFontSize('small')}>
                        <div className="text-sm">Nhỏ</div>
                      </div>
                      <div className={`border rounded-md px-4 py-2 cursor-pointer ${fontSize === 'medium' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'}`} onClick={() => setFontSize('medium')}>
                        <div className="text-base">Vừa</div>
                      </div>
                      <div className={`border rounded-md px-4 py-2 cursor-pointer ${fontSize === 'large' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'}`} onClick={() => setFontSize('large')}>
                        <div className="text-lg">Lớn</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      Tùy chọn khác
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Chế độ thu gọn</div>
                          <div className="text-sm text-gray-500">
                            Thu gọn menu và các phần giao diện
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={compactMode} onChange={() => setCompactMode(!compactMode)} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Hiển thị trợ giúp</div>
                          <div className="text-sm text-gray-500">
                            Hiển thị gợi ý và hướng dẫn sử dụng
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={showHelp} onChange={() => setShowHelp(!showHelp)} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <button onClick={handleAppearanceUpdate} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center">
                    <SaveIcon className="h-4 w-4 mr-2" />
                    Lưu thay đổi
                  </button>
                </div>
              </div>}

            {/* Security Settings */}
            {activeTab === 'security' && <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4">
                  Cài đặt bảo mật
                </h3>
                {isLoadingSecurity ? <div className="flex justify-center items-center h-40">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
                  </div> : <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3">
                        Xác thực
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">Xác thực hai lớp</div>
                            <div className="text-sm text-gray-500">
                              Bảo vệ tài khoản với xác thực hai lớp
                            </div>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" checked={securitySettings.twoFactorAuth} onChange={handleTwoFactorToggle} disabled={isEnablingTwoFactor} className="sr-only peer" />
                            <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 ${isEnablingTwoFactor ? 'opacity-50' : ''}`}></div>
                            {isEnablingTwoFactor && <div className="absolute right-12 animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-500"></div>}
                          </label>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">
                              Thông báo đăng nhập
                            </div>
                            <div className="text-sm text-gray-500">
                              Nhận thông báo khi có đăng nhập mới
                            </div>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" checked={securitySettings.loginNotifications} onChange={() => setSecuritySettings({
                        ...securitySettings,
                        loginNotifications: !securitySettings.loginNotifications
                      })} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                          </label>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Thời gian hết hạn phiên (phút)
                          </label>
                          <select value={securitySettings.sessionTimeout} onChange={e => setSecuritySettings({
                      ...securitySettings,
                      sessionTimeout: e.target.value
                    })} className="w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option value="15">15 phút</option>
                            <option value="30">30 phút</option>
                            <option value="60">60 phút</option>
                            <option value="120">2 giờ</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3">
                        Thiết bị đã đăng nhập
                      </h4>
                      <div className="border border-gray-200 rounded-md divide-y divide-gray-200">
                        {securitySettings.deviceHistory.map(device => <div key={device.id} className="p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-medium">
                                  {device.device}
                                </div>
                                <div className="text-sm text-gray-500">
                                  IP: {device.ip} • Hoạt động gần nhất:{' '}
                                  {device.lastActive}
                                </div>
                              </div>
                              {device.current ? <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                  Thiết bị hiện tại
                                </span> : <button onClick={() => handleLogoutDevice(device.id)} className="text-red-600 hover:text-red-800 text-sm">
                                  Đăng xuất
                                </button>}
                            </div>
                          </div>)}
                      </div>
                      {securitySettings.deviceHistory.length > 1 && <div className="mt-3 flex justify-end">
                          <button onClick={handleLogoutAllDevices} className="text-sm text-red-600 hover:text-red-800">
                            Đăng xuất khỏi tất cả các thiết bị khác
                          </button>
                        </div>}
                    </div>
                    <div className="mt-6 flex justify-end">
                      <button onClick={handleSecurityUpdate} disabled={isSaving} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center disabled:bg-indigo-400">
                        {isSaving ? <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Đang lưu...
                          </> : <>
                            <SaveIcon className="h-4 w-4 mr-2" />
                            Lưu thay đổi
                          </>}
                      </button>
                    </div>
                  </div>}
              </div>}
          </div>
        </div>
      </div>
    </div>;
};
export default UserSettingsModal;