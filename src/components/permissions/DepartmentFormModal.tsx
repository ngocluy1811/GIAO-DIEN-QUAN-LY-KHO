import React, { useEffect, useState } from 'react';
import { XIcon, Building2Icon, CheckIcon } from 'lucide-react';
import { departmentService, Department } from '../../services/DepartmentService';
import { companyService, Company } from '../../services/CompanyService';
import { useNotification } from '../modals/NotificationSystem';

type DepartmentFormModalProps = {
  departmentId: number | null;
  onClose: () => void;
  onSubmit: (departmentData: Department) => void;
};

const DepartmentFormModal: React.FC<DepartmentFormModalProps> = ({
  departmentId,
  onClose,
  onSubmit
}) => {
  const { showNotification } = useNotification();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    companyId: 1,
    status: 'Active',
    isActive: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load companies
  const loadCompanies = async () => {
    try {
      const companiesData = await companyService.getCompanies();
      setCompanies(companiesData);
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  // Load companies and department data if editing
  useEffect(() => {
    const loadData = async () => {
      await loadCompanies();
      if (departmentId !== null) {
        // Load department data for editing
        await loadDepartmentData();
      }
    };
    loadData();
  }, [departmentId]);

  const loadDepartmentData = async () => {
    try {
      const department = await departmentService.getDepartment(departmentId!);
      
      if (department) {
        const formDataToSet = {
          name: department.name || '',
          code: department.code || '',
          description: department.description || '',
          companyId: department.companyId || (companies.length > 0 ? companies[0].id : 1),
          status: department.status || 'Active',
          isActive: department.isActive !== undefined ? department.isActive : true
        };
        
        setFormData(formDataToSet);
      } else {
        showNotification({
          message: 'Không tìm thấy thông tin phòng ban',
          type: 'error',
          duration: 3000
        });
      }
    } catch (error) {
      console.error('Error loading department:', error);
      showNotification({
        message: 'Không thể tải thông tin phòng ban',
        type: 'error',
        duration: 3000
      });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
    
    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Tên phòng ban là bắt buộc';
    }

    if (formData.name.length > 100) {
      newErrors.name = 'Tên phòng ban không được quá 100 ký tự';
    }

    if (!formData.code.trim()) {
      newErrors.code = 'Mã phòng ban là bắt buộc';
    }

    if (formData.code.length > 20) {
      newErrors.code = 'Mã phòng ban không được quá 20 ký tự';
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'Mô tả không được quá 500 ký tự';
    }

    if (!formData.companyId || formData.companyId === 0) {
      newErrors.companyId = 'Vui lòng chọn công ty';
    }

    if (!formData.status || formData.status.trim() === '') {
      newErrors.status = 'Vui lòng chọn trạng thái';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const departmentData: Department = {
        id: departmentId || 0, // Use existing ID or 0 for new department
        name: formData.name.trim(),
        code: formData.code.trim(),
        description: formData.description || '',
        companyId: Number(formData.companyId),
        status: formData.status,
        isActive: formData.isActive,
        createdAt: new Date().toISOString(),
        userCount: 0 // Default user count
      };
      
      onSubmit(departmentData);
      onClose();
    } catch (error) {
      console.error('Error submitting department form:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi lưu phòng ban',
        type: 'error',
        duration: 3000
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Building2Icon className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {departmentId ? 'Chỉnh sửa phòng ban' : 'Thêm phòng ban mới'}
              </h2>
              <p className="text-sm text-gray-500">
                {departmentId ? 'Cập nhật thông tin phòng ban' : 'Tạo phòng ban mới trong hệ thống'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Tên phòng ban */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên phòng ban <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Nhập tên phòng ban"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Mã phòng ban */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mã phòng ban <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.code ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Nhập mã phòng ban (VD: IT, HR, FIN)"
            />
            {errors.code && (
              <p className="mt-1 text-sm text-red-600">{errors.code}</p>
            )}
          </div>

          {/* Mô tả */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Nhập mô tả phòng ban (tùy chọn)"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Công ty */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Công ty
            </label>
            <select
              name="companyId"
              value={formData.companyId}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.companyId ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Chọn công ty...</option>
              {companies.map(company => (
                <option key={company.id} value={company.id}>
                  {company.companyName}
                </option>
              ))}
            </select>
            {errors.companyId && (
              <p className="mt-1 text-sm text-red-600">{errors.companyId}</p>
            )}
          </div>

          {/* Trạng thái */}
          {/* Trạng thái */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Trạng thái <span className="text-red-500">*</span>
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.status ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="Active">Hoạt động</option>
              <option value="Inactive">Không hoạt động</option>
              <option value="Suspended">Tạm dừng</option>
            </select>
            {errors.status && (
              <p className="mt-1 text-sm text-red-600">{errors.status}</p>
            )}
          </div>

          <div>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">
                Phòng ban hoạt động
              </span>
            </label>
          </div>

          {/* Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <CheckIcon className="h-4 w-4" />
                  <span>{departmentId ? 'Cập nhật' : 'Tạo mới'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepartmentFormModal;
