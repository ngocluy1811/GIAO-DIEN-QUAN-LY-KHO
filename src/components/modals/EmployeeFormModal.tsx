import React, { useState } from 'react';
import { XIcon, UserIcon, CalendarIcon, MailIcon, PhoneIcon, MapPinIcon, BriefcaseIcon, BadgeIcon } from 'lucide-react';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';
interface EmployeeFormModalProps {
  onClose: () => void;
  onSave: (employee: any) => void;
  employee?: any; // Optional employee for editing
}
const EmployeeFormModal: React.FC<EmployeeFormModalProps> = ({
  onClose,
  onSave,
  employee
}) => {
  // Initial form state - either from provided employee or default values
  const [formData, setFormData] = useState({
    username: employee?.username || '',
    fullName: employee?.name || employee?.fullName || '',
    email: employee?.email || '',
    password: '',
    phone: employee?.phone || '',
    address: employee?.address || '',
    role: employee?.position || 'Employee',
    departmentId: 1,
    companyId: 1,
    level: 1,
    mustChangePassword: false,
    twoFactorEnabled: false,
    passwordExpiresAt: '',
    isActive: employee?.status === 'active' || true
  });
  // Handle form input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const {
      name,
      value
    } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Prepare API data
      const apiData = {
        username: formData.name.toLowerCase().replace(/\s+/g, ''),
        fullName: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        position: formData.position,
        role: formData.position, // Map position to role
        isActive: true
      };

      if (employee) {
        // Update existing employee
        const response = await apiService.put(`/employee/${employee.id}`, apiData);
        if (response.success) {
          toast.success('Cập nhật thông tin nhân viên thành công!');
          onSave(formData);
        } else {
          toast.error('Lỗi khi cập nhật thông tin nhân viên');
        }
      } else {
        // Create new employee
        const response = await apiService.post('/employee', apiData);
        if (response.success) {
          toast.success('Thêm nhân viên mới thành công!');
          onSave(formData);
        } else {
          toast.error('Lỗi khi thêm nhân viên mới');
        }
      }
    } catch (error) {
      console.error('Error saving employee:', error);
      toast.error('Có lỗi xảy ra khi lưu thông tin nhân viên');
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        <div className="bg-indigo-600 p-4 text-white flex justify-between items-center rounded-t-lg">
          <h2 className="text-lg font-semibold flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            {employee ? 'Chỉnh sửa thông tin nhân viên' : 'Thêm nhân viên mới'}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="bg-indigo-50 p-4 rounded-lg mb-6">
            <h3 className="text-indigo-800 font-medium mb-2 flex items-center">
              <BadgeIcon className="h-4 w-4 mr-2" />
              Thông tin cơ bản
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mã nhân viên
                </label>
                <input type="text" name="id" value={formData.id} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50" readOnly />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Họ và tên
                </label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Giới tính
                </label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                  <option value="other">Khác</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày sinh
                </label>
                <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số CMND/CCCD
                </label>
                <input type="text" name="idNumber" value={formData.idNumber} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <h3 className="text-blue-800 font-medium mb-2 flex items-center">
              <BriefcaseIcon className="h-4 w-4 mr-2" />
              Thông tin công việc
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bộ phận
                </label>
                <select name="department" value={formData.department} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required>
                  <option value="Kho">Kho</option>
                  <option value="Sản xuất">Sản xuất</option>
                  <option value="Kinh doanh">Kinh doanh</option>
                  <option value="IT">IT</option>
                  <option value="Hành chính">Hành chính</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Chức vụ
                </label>
                <input type="text" name="position" value={formData.position} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày vào làm
                </label>
                <input type="text" name="joinDate" value={formData.joinDate} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ngày phép còn lại
                </label>
                <input type="number" name="leaveBalance" value={formData.leaveBalance} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mã số thuế
                </label>
                <input type="text" name="taxCode" value={formData.taxCode} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg mb-6">
            <h3 className="text-green-800 font-medium mb-2 flex items-center">
              <MailIcon className="h-4 w-4 mr-2" />
              Thông tin liên hệ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số điện thoại
                </label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Địa chỉ
                </label>
                <textarea name="address" value={formData.address} onChange={handleChange} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Người liên hệ khẩn cấp
                </label>
                <input type="text" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số điện thoại khẩn cấp
                </label>
                <input type="tel" name="emergencyPhone" value={formData.emergencyPhone} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
          </div>
          <div className="bg-amber-50 p-4 rounded-lg mb-6">
            <h3 className="text-amber-800 font-medium mb-2">
              Thông tin thanh toán
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số tài khoản ngân hàng
                </label>
                <input type="text" name="bankAccount" value={formData.bankAccount} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên ngân hàng
                </label>
                <input type="text" name="bankName" value={formData.bankName} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
          </div>
          <div className="mt-8 flex justify-end space-x-3">
            <button type="button" onClick={onClose} className="px-5 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
              Hủy
            </button>
            <button type="submit" className="px-5 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">
              {employee ? 'Cập nhật' : 'Thêm mới'}
            </button>
          </div>
        </form>
      </div>
    </div>;
};
export default EmployeeFormModal;