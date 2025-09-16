import React, { useEffect, useState } from 'react';
import { XIcon, ShieldIcon, CheckIcon } from 'lucide-react';
type Role = {
  id: string;
  name: string;
  description: string;
  color: string;
  users: number;
  permissions: string[];
};
type RoleFormModalProps = {
  roleId: string | null;
  roles: Role[];
  onClose: () => void;
  onAddRole: (role: Role) => void;
  onUpdateRole: (role: Role) => void;
};
const RoleFormModal: React.FC<RoleFormModalProps> = ({
  roleId,
  roles,
  onClose,
  onAddRole,
  onUpdateRole
}) => {
  const [formData, setFormData] = useState<Omit<Role, 'id' | 'users'> & {
    id?: string;
  }>({
    name: '',
    description: '',
    color: '#3b82f6',
    permissions: []
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Load role data if editing
  useEffect(() => {
    if (roleId) {
      const role = roles.find(r => r.id === roleId);
      if (role) {
        setFormData({
          id: role.id,
          name: role.name,
          description: role.description,
          color: role.color,
          permissions: [...role.permissions]
        });
      }
    }
  }, [roleId, roles]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const {
      name,
      value
    } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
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
  const handleColorChange = (color: string) => {
    setFormData(prev => ({
      ...prev,
      color
    }));
  };
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Tên vai trò là bắt buộc';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Tên vai trò phải có ít nhất 2 ký tự';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Mô tả vai trò là bắt buộc';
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
      if (roleId) {
        // Update existing role
        onUpdateRole({
          id: roleId,
          name: formData.name,
          description: formData.description,
          color: formData.color,
          users: roles.find(r => r.id === roleId)?.users || 0,
          permissions: formData.permissions
        });
      } else {
        // Create new role
        const newId = `role-${Date.now()}`;
        onAddRole({
          id: newId,
          name: formData.name,
          description: formData.description,
          color: formData.color,
          users: 0,
          permissions: formData.permissions
        });
      }
      onClose();
    } catch (error) {
      console.error('Error saving role:', error);
      setErrors({
        submit: `Có lỗi xảy ra: ${error}`
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  // Predefined colors
  const predefinedColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#6366f1', '#84cc16', '#14b8a6', '#f43f5e', '#8b5cf6', '#d946ef', '#0ea5e9', '#64748b' // slate
  ];
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center">
            <ShieldIcon className="h-5 w-5 mr-2" />
            {roleId ? 'Chỉnh sửa vai trò' : 'Tạo vai trò mới'}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            {/* Role name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên vai trò <span className="text-red-500">*</span>
              </label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className={`w-full border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`} placeholder="Nhập tên vai trò..." />
              {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
            </div>
            {/* Role description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mô tả <span className="text-red-500">*</span>
              </label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className={`w-full border ${errors.description ? 'border-red-500' : 'border-gray-300'} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500`} placeholder="Mô tả vai trò này..." />
              {errors.description && <p className="mt-1 text-sm text-red-500">
                  {errors.description}
                </p>}
            </div>
            {/* Role color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Màu sắc
              </label>
              <div className="flex items-center">
                <input type="color" name="color" value={formData.color} onChange={handleChange} className="h-10 w-10 rounded border border-gray-300 cursor-pointer" />
                <span className="ml-3 text-sm text-gray-500">
                  {formData.color}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-8 gap-2">
                {predefinedColors.map(color => <div key={color} className={`h-6 w-6 rounded-full cursor-pointer hover:scale-110 transition-transform ${formData.color === color ? 'ring-2 ring-offset-2 ring-gray-500' : ''}`} style={{
                backgroundColor: color
              }} onClick={() => handleColorChange(color)} />)}
              </div>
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
                  {roleId ? 'Cập nhật' : 'Tạo vai trò'}
                </>}
            </button>
          </div>
        </form>
      </div>
    </div>;
};
export default RoleFormModal;