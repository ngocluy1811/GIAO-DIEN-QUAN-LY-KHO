import React, { useState, useEffect } from 'react';
import { XIcon, UserIcon, EditIcon, SaveIcon, CheckCircleIcon } from 'lucide-react';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';

type ProfileModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

interface UserProfile {
  id: number;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
}

const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: ''
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  // Load user profile
  const loadProfile = async () => {
    try {
      setIsLoading(true);
      console.log('Loading profile...');
      const response = await apiService.get('/auth/profile');
      console.log('Profile response:', response);
      
      if (response.success) {
        console.log('Profile data:', response.data);
        setProfile(response.data);
        setFormData({
          fullName: response.data.fullName || '',
          email: response.data.email || '',
          phone: response.data.phone || ''
        });
      } else {
        console.error('Profile load failed:', response);
        toast.error('Không thể tải thông tin cá nhân', {
          description: 'Vui lòng thử lại sau',
          duration: 4000
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Có lỗi xảy ra khi tải thông tin cá nhân', {
        description: 'Vui lòng kiểm tra kết nối mạng',
        duration: 4000
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadProfile();
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (formData.fullName && formData.fullName.length > 100) {
      newErrors.fullName = 'Họ và tên không được vượt quá 100 ký tự';
    }

    if (formData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Email không hợp lệ';
      } else if (formData.email.length > 255) {
        newErrors.email = 'Email không được vượt quá 255 ký tự';
      }
    }

    if (formData.phone && formData.phone.length > 20) {
      newErrors.phone = 'Số điện thoại không được vượt quá 20 ký tự';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiService.put('/auth/profile', formData);
      
      if (response.success) {
        toast.success('Thông tin cá nhân đã được cập nhật thành công!', {
          description: 'Dữ liệu của bạn đã được lưu',
          duration: 3000,
          icon: <CheckCircleIcon className="h-5 w-5" />
        });
        setProfile(response.user);
        setIsEditing(false);
        onSuccess?.();
      } else {
        toast.error(response.message || 'Có lỗi xảy ra khi cập nhật thông tin', {
          description: 'Vui lòng kiểm tra lại dữ liệu',
          duration: 4000
        });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Có lỗi xảy ra khi cập nhật thông tin', {
        description: 'Vui lòng thử lại sau',
        duration: 4000
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        email: profile.email || '',
        phone: profile.phone || ''
      });
    }
    setIsEditing(false);
    setErrors({});
  };

  if (!isOpen) return null;

  if (isLoading && !profile) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl p-6">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
            <span>Đang tải thông tin...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            Thông tin cá nhân
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {profile && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên đăng nhập
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm font-mono">{profile.username}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vai trò
                </label>
                <div className="p-3 bg-gray-50 rounded-md border">
                  <span className="text-sm">{profile.role}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Họ và tên
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={`w-full border ${errors.fullName ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    placeholder="Nhập họ và tên"
                  />
                ) : (
                  <div className="p-3 bg-gray-50 rounded-md border">
                    <span className="text-sm">{profile.fullName || 'Chưa cập nhật'}</span>
                  </div>
                )}
                {errors.fullName && <p className="mt-1 text-sm text-red-500">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    placeholder="Nhập email"
                  />
                ) : (
                  <div className="p-3 bg-gray-50 rounded-md border">
                    <span className="text-sm">{profile.email || 'Chưa cập nhật'}</span>
                  </div>
                )}
                {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số điện thoại
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    placeholder="Nhập số điện thoại"
                  />
                ) : (
                  <div className="p-3 bg-gray-50 rounded-md border">
                    <span className="text-sm">{profile.phone || 'Chưa cập nhật'}</span>
                  </div>
                )}
                {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone}</p>}
              </div>
            </>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            {isEditing ? (
              <>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-600 bg-gray-200 rounded-md hover:bg-gray-300"
                  disabled={isLoading}
                >
                  Hủy
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 flex items-center"
                  disabled={isLoading}
                >
                  <SaveIcon className="h-4 w-4 mr-2" />
                  {isLoading ? 'Đang lưu...' : 'Lưu'}
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center"
              >
                <EditIcon className="h-4 w-4 mr-2" />
                Chỉnh sửa
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
