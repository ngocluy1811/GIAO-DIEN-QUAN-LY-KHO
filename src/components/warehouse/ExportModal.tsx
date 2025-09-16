import React, { useState } from 'react';
import { XIcon, DownloadIcon, CheckIcon, TruckIcon } from 'lucide-react';
type ExportModalProps = {
  onClose: () => void;
  warehouse: string;
};
const ExportModal: React.FC<ExportModalProps> = ({
  onClose,
  warehouse
}) => {
  const [formData, setFormData] = useState({
    location: '',
    product: '',
    quantity: '',
    customer: '',
    orderNumber: '',
    transportMethod: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const {
      name,
      value
    } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Auto-fill product based on location
    if (name === 'location') {
      const productMap: {
        [key: string]: string;
      } = {
        A001: 'NPK 16-16-8',
        A002: 'Ure',
        A003: 'DAP',
        A004: 'Kali'
      };
      setFormData(prev => ({
        ...prev,
        product: productMap[value] || ''
      }));
    }
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API request
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      // Close modal after showing success message
      setTimeout(() => {
        onClose();
      }, 1500);
    }, 1000);
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-8">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
        {/* Header */}
        <div className="bg-red-600 p-4 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-white p-2 rounded-full mr-3">
              <DownloadIcon className="h-5 w-5 text-red-600" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              Xuất Hàng Khỏi Kho
            </h2>
          </div>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          {submitSuccess ? <div className="text-center py-8">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                <CheckIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="mt-3 text-lg font-medium text-gray-900">
                Xuất hàng thành công!
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Dữ liệu xuất kho đã được cập nhật vào hệ thống.
              </p>
            </div> : <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
                  <p className="text-sm text-red-800">
                    Đang xuất hàng từ kho:{' '}
                    <span className="font-semibold">{warehouse}</span>
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vị trí xuất hàng <span className="text-red-500">*</span>
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500" name="location" value={formData.location} onChange={handleChange} required>
                    <option value="">Chọn vị trí</option>
                    <option value="A001">A001 - NPK 16-16-8</option>
                    <option value="A002">A002 - Ure</option>
                    <option value="A003">A003 - DAP</option>
                    <option value="A004">A004 - Kali</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sản phẩm
                  </label>
                  <input type="text" className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md" value={formData.product} readOnly />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng xuất (bao) <span className="text-red-500">*</span>
                  </label>
                  <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500" name="quantity" value={formData.quantity} onChange={handleChange} placeholder="Nhập số lượng" required />
                  <p className="text-xs text-gray-500 mt-1">
                    Tồn kho hiện tại: 250 bao
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Khách hàng/Đơn vị nhận{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500" name="customer" value={formData.customer} onChange={handleChange} required>
                    <option value="">Chọn khách hàng</option>
                    <option value="Ngân hàng Nông nghiệp">
                      Ngân hàng Nông nghiệp
                    </option>
                    <option value="Vineco">Vineco</option>
                    <option value="Thái Hòa">Thái Hòa</option>
                    <option value="Xuất khẩu Cảng Hải Phòng">
                      Xuất khẩu Cảng Hải Phòng
                    </option>
                    <option value="Công ty X">Công ty X</option>
                    <option value="Công ty Y">Công ty Y</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số đơn hàng <span className="text-red-500">*</span>
                  </label>
                  <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500" name="orderNumber" value={formData.orderNumber} onChange={handleChange} placeholder="Nhập mã đơn hàng" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phương tiện vận chuyển{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500" name="transportMethod" value={formData.transportMethod} onChange={handleChange} required>
                    <option value="">Chọn phương tiện</option>
                    <option value="Xe tải 10 tấn">Xe tải 10 tấn</option>
                    <option value="Xe tải 20 tấn">Xe tải 20 tấn</option>
                    <option value="Container 40 feet">Container 40 feet</option>
                    <option value="Tàu hàng">Tàu hàng</option>
                    <option value="Tàu biển">Tàu biển</option>
                  </select>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ghi chú
                </label>
                <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500" name="notes" value={formData.notes} onChange={handleChange} rows={3} placeholder="Ghi chú về việc xuất hàng, yêu cầu đặc biệt..."></textarea>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4 flex items-start">
                <div className="bg-blue-100 p-1 rounded-full mr-2 mt-0.5">
                  <TruckIcon className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-blue-800 mb-1">
                    Thông tin vận chuyển:
                  </h3>
                  <p className="text-xs text-blue-700">
                    Đơn hàng sẽ được xếp lịch vận chuyển sau khi hoàn tất xuất
                    kho. Vui lòng đảm bảo thông tin đầy đủ để tránh chậm trễ
                    trong quá trình vận chuyển.
                  </p>
                </div>
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors flex items-center justify-center" disabled={isSubmitting}>
                  {isSubmitting ? <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Đang xử lý...
                    </> : <>
                      <CheckIcon className="h-4 w-4 mr-2" />
                      Xác nhận xuất hàng
                    </>}
                </button>
                <button type="button" onClick={onClose} className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors" disabled={isSubmitting}>
                  Hủy bỏ
                </button>
              </div>
            </form>}
        </div>
      </div>
    </div>;
};
export default ExportModal;