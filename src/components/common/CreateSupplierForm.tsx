import React, { useState } from 'react';
import { XIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';
import { apiService } from '../../services/ApiService';

interface CreateSupplierFormProps {
  onClose: () => void;
  onSuccess: (supplier: any) => void;
}

const CreateSupplierForm: React.FC<CreateSupplierFormProps> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    supplierName: '',
    address: '',
    phone: '',
    email: '',
    contactPerson: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSaveSupplier = async () => {
    if (!formData.supplierName.trim()) {
      toast.error('Vui lòng nhập tên nhà cung cấp');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.post('/suppliers', formData);
      toast.success('🏢 Thêm nhà cung cấp thành công!', {
        description: 'Thông tin nhà cung cấp đã được lưu vào hệ thống',
        duration: 4000,
      });
      onSuccess(response);
      onClose();
    } catch (error: any) {
      console.error('Error creating supplier:', error);
      toast.error(error.message || 'Có lỗi xảy ra khi thêm nhà cung cấp');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-2/3 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Thêm nhà cung cấp mới
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XIcon className="h-6 w-6" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên nhà cung cấp *
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={formData.supplierName}
                onChange={e => setFormData({...formData, supplierName: e.target.value})}
                placeholder="Nhập tên nhà cung cấp"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Người liên hệ
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={formData.contactPerson}
                onChange={e => setFormData({...formData, contactPerson: e.target.value})}
                placeholder="Nhập tên người liên hệ"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số điện thoại
              </label>
              <input
                type="tel"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                placeholder="Nhập số điện thoại"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                placeholder="Nhập email"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Địa chỉ
              </label>
              <textarea
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={3}
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})}
                placeholder="Nhập địa chỉ"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              disabled={isLoading}
            >
              Hủy
            </button>
            <button
              onClick={handleSaveSupplier}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center disabled:opacity-50"
              disabled={isLoading}
            >
              <SaveIcon className="h-4 w-4 mr-1" />
              {isLoading ? 'Đang thêm...' : 'Thêm mới'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateSupplierForm;
