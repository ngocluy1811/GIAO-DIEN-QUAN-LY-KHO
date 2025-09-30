import React, { useEffect, useState } from 'react';
import { XIcon, UserIcon, CheckIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { userService, User } from '../../services/UserService';
import { departmentService, Department } from '../../services/DepartmentService';
import { companyService, Company } from '../../services/CompanyService';
// Remove duplicate User type - use the one from UserService
type UserFormModalProps = {
  userId: number | null;
  onClose: () => void;
  onSubmit: (userData: User) => void;
};
const UserFormModal: React.FC<UserFormModalProps> = ({
  userId,
  onClose,
  onSubmit
}) => {
  const { roles } = usePermission();
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    email: '',
    role: 'admin',
    departmentName: '',
    isActive: true,
    phone: '',
    companyId: 1,
    departmentId: 1,
    // Additional fields from Users table
    level: 1,
    mustChangePassword: false,
    twoFactorEnabled: false,
    lockedUntil: '',
    passwordExpiresAt: '',
    lastLoginAt: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load users from API
  const loadUsers = async () => {
    try {
      const usersData = await userService.getUsers();
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  // Load departments from API
  const loadDepartments = async () => {
    try {
      const departmentsData = await departmentService.getDepartments();
      setDepartments(departmentsData);
    } catch (error) {
      console.error('Error loading departments:', error);
    }
  };

  // Load companies from API
  const loadCompanies = async () => {
    try {
      const companiesData = await companyService.getCompanies();
      setCompanies(companiesData);
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  // Load user data if editing
  useEffect(() => {
    loadUsers();
    loadDepartments();
    loadCompanies();
  }, []);

  // Load user data when users are loaded and userId is provided
  useEffect(() => {
    if (userId !== null && users.length > 0) {
      const user = users.find(u => u.id === userId);
      if (user) {
        setFormData({
          username: user.username,
          fullName: user.fullName || '',
          email: user.email || '',
          role: user.role,
          departmentName: user.departmentName || '',
          isActive: user.isActive,
          phone: user.phone || '',
          companyId: user.companyId || 1,
          departmentId: user.departmentId || 1,
          // Additional fields from Users table
          level: (user as any).level || 1,
          mustChangePassword: (user as any).mustChangePassword || false,
          twoFactorEnabled: (user as any).twoFactorEnabled || false,
          lockedUntil: (user as any).lockedUntil || '',
          passwordExpiresAt: (user as any).passwordExpiresAt || '',
          lastLoginAt: (user as any).lastLoginAt || ''
        });
      }
    }
  }, [userId, users]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const {
      name,
      value,
      type
    } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = {
          ...prev
        };
        delete newErrors[name];
        return newErrors;
      });
    }
  };
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.username.trim()) {
      newErrors.username = 'Tên đăng nhập là bắt buộc';
    } else if (!userId && users.some(u => u.username.toLowerCase() === formData.username.toLowerCase())) {
      newErrors.username = 'Tên đăng nhập đã tồn tại';
    }
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Họ và tên là bắt buộc';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email là bắt buộc';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email không hợp lệ';
    }
    if (!formData.departmentId || formData.departmentId === 0) {
      newErrors.departmentName = 'Phòng ban là bắt buộc';
    }
    if (formData.level < 1 || formData.level > 10) {
      newErrors.level = 'Level phải từ 1 đến 10';
    }
    if (formData.phone && !/^[0-9+\-\s()]{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'Số điện thoại không hợp lệ';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setIsSubmitting(true);
    try {
      onSubmit(formData as User);
      onClose();
    } catch (error) {
      console.error('Error saving user:', error);
      setErrors({
        submit: `Có lỗi xảy ra: ${error}`
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            {userId !== null ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 flex-1 overflow-y-auto">
          <div className="space-y-4">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên đăng nhập <span className="text-red-500">*</span>
              </label>
              <input type="text" name="username" value={formData.username} onChange={handleChange} disabled={userId !== null} // Can't change username when editing
            className={`w-full border ${errors.username ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${userId !== null ? 'bg-gray-100' : ''}`} placeholder="Nhập tên đăng nhập..." />
              {errors.username && <p className="mt-1 text-sm text-red-500">{errors.username}</p>}
            </div>
            {/* Full name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Họ và tên <span className="text-red-500">*</span>
              </label>
              <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} className={`w-full border ${errors.fullName ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`} placeholder="Nhập họ và tên..." />
              {errors.fullName && <p className="mt-1 text-sm text-red-500">{errors.fullName}</p>}
            </div>
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} className={`w-full border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`} placeholder="Nhập email..." />
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
            </div>
            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số điện thoại
              </label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className={`w-full border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`} placeholder="Nhập số điện thoại..." />
              {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone}</p>}
            </div>
            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vai trò <span className="text-red-500">*</span>
              </label>
              <select name="role" value={formData.role} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {roles.map(role => <option key={role.id} value={role.id}>
                    {role.name}
                  </option>)}
              </select>
            </div>
            {/* Company */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Công ty <span className="text-red-500">*</span>
              </label>
              <select name="companyId" value={formData.companyId} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">Chọn công ty...</option>
                {companies.map(company => (
                  <option key={company.id} value={company.id}>
                    {company.companyName}
                  </option>
                ))}
              </select>
            </div>
            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phòng ban <span className="text-red-500">*</span>
              </label>
              <select name="departmentId" value={formData.departmentId} onChange={handleChange} className={`w-full border ${errors.departmentName ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`}>
                <option value="">Chọn phòng ban...</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
              {errors.departmentName && <p className="mt-1 text-sm text-red-500">{errors.departmentName}</p>}
            </div>
            {/* Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cấp độ <span className="text-red-500">*</span>
              </label>
              <input type="number" name="level" value={formData.level} onChange={handleChange} min="1" max="10" className={`w-full border ${errors.level ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`} placeholder="Nhập cấp độ (1-10)..." />
              {errors.level && <p className="mt-1 text-sm text-red-500">{errors.level}</p>}
            </div>

            {/* Must Change Password */}
            <div className="flex items-center">
              <input type="checkbox" id="mustChangePassword" name="mustChangePassword" checked={formData.mustChangePassword} onChange={handleChange} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" />
              <label htmlFor="mustChangePassword" className="ml-2 block text-sm text-gray-700">
                Bắt buộc đổi mật khẩu
              </label>
            </div>

            {/* Two Factor Enabled */}
            <div className="flex items-center">
              <input type="checkbox" id="twoFactorEnabled" name="twoFactorEnabled" checked={formData.twoFactorEnabled} onChange={handleChange} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" />
              <label htmlFor="twoFactorEnabled" className="ml-2 block text-sm text-gray-700">
                Bật xác thực 2 yếu tố
              </label>
            </div>

            {/* Locked Until */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khóa đến
              </label>
              <input type="datetime-local" name="lockedUntil" value={formData.lockedUntil} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            {/* Password Expires At */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mật khẩu hết hạn
              </label>
              <input type="datetime-local" name="passwordExpiresAt" value={formData.passwordExpiresAt} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            {/* Last Login At */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lần đăng nhập cuối
              </label>
              <input type="datetime-local" name="lastLoginAt" value={formData.lastLoginAt} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>


            {/* Active status */}
            <div className="flex items-center">
              <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleChange} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" />
              <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
                Kích hoạt tài khoản
              </label>
            </div>
            {/* Submit error */}
            {errors.submit && <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm">
                {errors.submit}
              </div>}
          </div>
          <div className="mt-6 flex justify-end space-x-3 border-t pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" disabled={isSubmitting}>
              Hủy
            </button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center" disabled={isSubmitting}>
              {isSubmitting ? <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Đang xử lý...
                </> : <>
                  <CheckIcon className="h-4 w-4 mr-2" />
                  {userId !== null ? 'Cập nhật' : 'Thêm người dùng'}
                </>}
            </button>
          </div>
        </form>
      </div>
    </div>;
};
export default UserFormModal;