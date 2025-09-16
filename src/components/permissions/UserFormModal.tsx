import React, { useEffect, useState } from 'react';
import { XIcon, UserIcon, CheckIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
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
};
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
  const {
    users,
    roles
  } = usePermission();
  const [formData, setFormData] = useState<Omit<User, 'id' | 'lastActive' | 'status'>>({
    username: '',
    fullName: '',
    email: '',
    role: 'staff',
    department: '',
    isActive: true,
    phone: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Load user data if editing
  useEffect(() => {
    if (userId !== null) {
      const user = users.find(u => u.id === userId);
      if (user) {
        setFormData({
          username: user.username,
          fullName: user.fullName || '',
          email: user.email || '',
          role: user.role,
          department: user.department || '',
          isActive: user.status === 'active',
          phone: user.phone || ''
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
    if (!formData.department.trim()) {
      newErrors.department = 'Phòng ban là bắt buộc';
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
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            {userId !== null ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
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
            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phòng ban <span className="text-red-500">*</span>
              </label>
              <input type="text" name="department" value={formData.department} onChange={handleChange} className={`w-full border ${errors.department ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`} placeholder="Nhập phòng ban..." />
              {errors.department && <p className="mt-1 text-sm text-red-500">{errors.department}</p>}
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
          <div className="mt-6 flex justify-end space-x-3">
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