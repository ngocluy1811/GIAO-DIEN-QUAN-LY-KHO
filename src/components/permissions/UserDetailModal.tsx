import React, { useEffect, useState } from 'react';
import { XIcon, UserIcon, EyeIcon, EyeOffIcon, CopyIcon, CheckIcon, CheckCircleIcon } from 'lucide-react';
import { userService, User } from '../../services/UserService';
import { departmentService, Department } from '../../services/DepartmentService';
import { companyService, Company } from '../../services/CompanyService';
import { toast } from 'sonner';

type UserDetailModalProps = {
  userId: number | null;
  onClose: () => void;
};

const UserDetailModal: React.FC<UserDetailModalProps> = ({
  userId,
  onClose
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordCopied, setPasswordCopied] = useState(false);
  const [actualPassword, setActualPassword] = useState('defaultPassword123'); // Will be set based on user data

  // Load user data
  const loadUser = async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const userData = await userService.getUserById(userId);
      setUser(userData);
      
      // Check for recently updated password in localStorage first
      const storedPassword = localStorage.getItem(`user_${userId}_password`);
      const passwordUpdatedAt = localStorage.getItem(`user_${userId}_password_updated`);
      
      if (storedPassword && passwordUpdatedAt) {
        const updateTime = new Date(passwordUpdatedAt);
        const now = new Date();
        const timeDiff = now.getTime() - updateTime.getTime();
        
        // If password was updated within last 10 minutes, show the new password
        if (timeDiff < 10 * 60 * 1000) {
          setActualPassword(storedPassword);
        } else {
          // Password is too old, use default logic
          setActualPassword('defaultPassword123');
        }
      } else if ((userData as any).actualPassword) {
        // Use the stored actual password from user data
        setActualPassword((userData as any).actualPassword);
      } else {
        // Check if user has been updated recently (within last 5 minutes)
        const now = new Date();
        const userUpdatedAt = (userData as any).updatedAt ? new Date((userData as any).updatedAt) : null;
        const isRecentlyUpdated = userUpdatedAt && (now.getTime() - userUpdatedAt.getTime()) < 5 * 60 * 1000; // 5 minutes
        
        if (isRecentlyUpdated) {
          // If user was recently updated, show a message that password might have been changed
          setActualPassword('*** Mật khẩu đã được cập nhật gần đây ***');
        } else {
          // For new users, use a default password or show a message
          if (userData.username === 'admin123') {
            setActualPassword('admin12345');
          } else {
            setActualPassword('defaultPassword123');
          }
        }
      }
      setShowPassword(false); // Hide password by default
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load departments and companies
  const loadDepartments = async () => {
    try {
      const departmentsData = await departmentService.getDepartments();
      setDepartments(departmentsData);
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  };

  const loadCompanies = async () => {
    try {
      const companiesData = await companyService.getCompanies();
      setCompanies(companiesData);
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  useEffect(() => {
    loadUser();
    loadDepartments();
    loadCompanies();
  }, [userId]);

  // Listen for password updates
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (userId && e.key === `user_${userId}_password` && e.newValue) {
        setActualPassword(e.newValue);
      }
    };

    // Listen for storage events
    window.addEventListener('storage', handleStorageChange);
    
    // Also check for password updates immediately when modal opens
    if (userId) {
      const storedPassword = localStorage.getItem(`user_${userId}_password`);
      const passwordUpdatedAt = localStorage.getItem(`user_${userId}_password_updated`);
      
      if (storedPassword && passwordUpdatedAt) {
        const updateTime = new Date(passwordUpdatedAt);
        const now = new Date();
        const timeDiff = now.getTime() - updateTime.getTime();
        
        // If password was updated within last 10 minutes, show it immediately
        if (timeDiff < 10 * 60 * 1000) {
          setActualPassword(storedPassword);
        }
      }
    }

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [userId]);

  const getDepartmentName = (departmentId?: number) => {
    if (!departmentId) return 'Chưa xác định';
    const department = departments.find(d => d.id === departmentId);
    return department ? department.name : 'Chưa xác định';
  };

  const getCompanyName = (companyId?: number) => {
    if (!companyId) return 'Chưa xác định';
    const company = companies.find(c => c.id === companyId);
    return company ? company.companyName : 'Chưa xác định';
  };

  const getRoleName = (role: string) => {
    const roleNames: { [key: string]: string } = {
      'admin': 'Quản trị viên',
      'warehouse': 'Nhân viên kho',
      'team_leader': 'Tổ trưởng',
      'sales': 'Nhân viên kinh doanh'
    };
    return roleNames[role] || role;
  };

  const getRoleColor = (role: string) => {
    const roleColors: { [key: string]: string } = {
      'admin': '#ef4444',
      'warehouse': '#10b981',
      'team_leader': '#3b82f6',
      'sales': '#8b5cf6'
    };
    return roleColors[role] || '#888888';
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setPasswordCopied(true);
      setTimeout(() => setPasswordCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const resetPassword = async () => {
    if (!userId) return;
    
    try {
      await userService.resetUserPassword(userId);
      const newPassword = 'defaultPassword123';
      setActualPassword(newPassword);
      setShowPassword(true);
      
      // Update localStorage to reflect the reset password
      localStorage.setItem(`user_${userId}_password`, newPassword);
      localStorage.setItem(`user_${userId}_password_updated`, new Date().toISOString());
      
      // Trigger storage event to notify other components
      window.dispatchEvent(new StorageEvent('storage', {
        key: `user_${userId}_password`,
        newValue: newPassword,
        oldValue: null,
        storageArea: localStorage
      }));
      
      toast.success('Mật khẩu đã được đặt lại thành công!', {
        description: 'Mật khẩu mới: defaultPassword123',
        duration: 5000,
        icon: <CheckCircleIcon className="h-5 w-5" />
      });
    } catch (error) {
      console.error('Error resetting password:', error);
      toast.error('Có lỗi xảy ra khi đặt lại mật khẩu', {
        description: 'Vui lòng thử lại sau',
        duration: 4000
      });
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Chưa có';
    return new Date(dateString).toLocaleString('vi-VN');
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl p-6">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
            <span>Đang tải thông tin người dùng...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl p-6">
          <div className="text-center">
            <p className="text-gray-500">Không tìm thấy thông tin người dùng</p>
            <button
              onClick={onClose}
              className="mt-4 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            Chi tiết người dùng
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Thông tin cơ bản */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
                Thông tin cơ bản
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên đăng nhập
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="font-mono text-sm">{user.username}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Họ và tên
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">{user.fullName}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">{user.email || 'Chưa có'}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số điện thoại
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">{user.phone || 'Chưa có'}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vai trò
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span 
                    className="px-2 py-1 rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: `${getRoleColor(user.role)}20`,
                      color: getRoleColor(user.role)
                    }}
                  >
                    {getRoleName(user.role)}
                  </span>
                </div>
              </div>
            </div>

            {/* Thông tin tổ chức */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
                Thông tin tổ chức
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Công ty
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">{getCompanyName(user.companyId)}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phòng ban
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">{getDepartmentName(user.departmentId)}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cấp độ
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">{(user as any).level || 'Chưa xác định'}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng thái
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    user.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {user.isActive ? 'Hoạt động' : 'Không hoạt động'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Thông tin bảo mật */}
          <div className="mt-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
              Thông tin bảo mật
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mật khẩu đăng nhập
                </label>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 p-3 bg-gray-50 rounded-md border">
                    <span className="font-mono text-sm">
                      {showPassword ? actualPassword : '••••••••••••'}
                    </span>
                  </div>
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-2 text-gray-500 hover:text-gray-700 border rounded-md hover:bg-gray-50"
                    title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(actualPassword)}
                    className="p-2 text-gray-500 hover:text-gray-700 border rounded-md hover:bg-gray-50"
                    title="Sao chép mật khẩu"
                  >
                    {passwordCopied ? <CheckIcon className="h-4 w-4 text-green-500" /> : <CopyIcon className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={resetPassword}
                    className="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    title="Đặt lại mật khẩu mặc định"
                  >
                    Đặt lại
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {actualPassword.includes('***') 
                    ? 'Mật khẩu đã được cập nhật gần đây. Để xem mật khẩu mới, vui lòng liên hệ quản trị viên.'
                    : actualPassword !== 'defaultPassword123'
                      ? 'Mật khẩu đăng nhập hiện tại (đã được cập nhật).'
                      : 'Mật khẩu đăng nhập hiện tại. Click "Đặt lại" để đặt lại mật khẩu mặc định.'
                  }
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bắt buộc đổi mật khẩu
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    (user as any).mustChangePassword 
                      ? 'bg-orange-100 text-orange-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {(user as any).mustChangePassword ? 'Có' : 'Không'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Xác thực 2 yếu tố
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    (user as any).twoFactorEnabled 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {(user as any).twoFactorEnabled ? 'Bật' : 'Tắt'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mật khẩu hết hạn
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">
                    {formatDate((user as any).passwordExpiresAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Thông tin hoạt động */}
          <div className="mt-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
              Thông tin hoạt động
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày tạo tài khoản
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">{formatDate(user.createdAt)}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lần đăng nhập cuối
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">{formatDate(user.lastActive)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDetailModal;
