import React, { useState } from 'react';
import { XIcon } from 'lucide-react';
type ExportModalProps = {
  onClose: () => void;
};
const ExportModal: React.FC<ExportModalProps> = ({
  onClose
}) => {
  const [warehouse, setWarehouse] = useState('');
  const [location, setLocation] = useState('');
  const [product, setProduct] = useState('');
  const [quantity, setQuantity] = useState('');
  const [customer, setCustomer] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [transportMethod, setTransportMethod] = useState('');
  const [notes, setNotes] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Process export request
    console.log('Export submitted', {
      warehouse,
      location,
      product,
      quantity,
      customer,
      orderNumber,
      transportMethod,
      notes
    });
    onClose();
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-indigo-200 rounded-lg shadow-lg w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-red-500 p-4 flex items-center justify-center">
          <div className="bg-red-400 p-2 rounded-full">
            <div className="w-8 h-8 flex items-center justify-center">
              <span className="text-xl">📤</span>
            </div>
          </div>
        </div>
        <div className="p-6">
          <h2 className="text-xl font-bold text-center mb-4 text-gray-800">
            XUẤT HÀNG KHỎI KHO
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kho xuất hàng:
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={warehouse} onChange={e => setWarehouse(e.target.value)} required>
                  <option value="">Chọn kho vực</option>
                  <option value="Kho A">Kho A - Nguyên liệu</option>
                  <option value="Kho B">Kho B - Bán thành phẩm</option>
                  <option value="Kho C">Kho C - Thành phẩm</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vị trí xuất hàng:
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={location} onChange={e => setLocation(e.target.value)} required>
                  <option value="">Chọn vị trí trong kho</option>
                  <option value="A001">A001</option>
                  <option value="A002">A002</option>
                  <option value="A003">A003</option>
                  <option value="A004">A004</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sản phẩm xuất:
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={product} onChange={e => setProduct(e.target.value)} required>
                  <option value="">Chọn sản phẩm</option>
                  <option value="DAP">DAP</option>
                  <option value="Urea">Urea</option>
                  <option value="NPK">NPK</option>
                  <option value="KCl">KCl</option>
                  <option value="MAP">MAP</option>
                  <option value="TSP">TSP</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số lượng xuất (bao):
                </label>
                <input type="number" placeholder="Số bao cần xuất" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={quantity} onChange={e => setQuantity(e.target.value)} required />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khách hàng/Đơn vị nhận:
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={customer} onChange={e => setCustomer(e.target.value)} required>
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
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số đơn hàng:
                </label>
                <input type="text" placeholder="Mã đơn hàng" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={orderNumber} onChange={e => setOrderNumber(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phương tiện vận chuyển:
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={transportMethod} onChange={e => setTransportMethod(e.target.value)} required>
                  <option value="">Chọn phương tiện</option>
                  <option value="Xe tải 10 tấn">Xe tải 10 tấn</option>
                  <option value="Xe tải 20 tấn">Xe tải 20 tấn</option>
                  <option value="Container 40 feet">Container 40 feet</option>
                  <option value="Tàu hàng">Tàu hàng</option>
                  <option value="Tàu biển">Tàu biển</option>
                </select>
              </div>
            </div>
            <div className="bg-blue-100 p-3 rounded-md mb-4">
              <h3 className="font-medium text-sm text-blue-800 mb-1">
                Thông tin tồn kho hiện tại:
              </h3>
              <div className="text-xs text-blue-700">
                <p>
                  Sản phẩm hiện tại:{' '}
                  <span className="font-semibold">NPK 16-16-8</span>
                </p>
                <p>
                  Số lượng tồn: <span className="font-semibold">250 bao</span>
                </p>
                <p>
                  Lô hàng:{' '}
                  <span className="font-semibold">LOT-20250903001</span>
                </p>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ghi chú:
              </label>
              <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" rows={3} placeholder="Ghi chú về việc xuất hàng, yêu cầu đặc biệt..." value={notes} onChange={e => setNotes(e.target.value)}></textarea>
            </div>
            <div className="bg-indigo-100 p-3 rounded-md mb-4">
              <h3 className="font-medium text-sm text-indigo-800 mb-1">
                Lưu ý:
              </h3>
              <ul className="text-xs text-indigo-700 list-disc pl-5 space-y-1">
                <li>Kiểm tra số lượng tồn kho trước khi xuất</li>
                <li>Xác nhận thông tin khách hàng và đơn hàng</li>
                <li>Ghi nhận lịch sử xuất hàng tự động</li>
              </ul>
            </div>
            <div className="flex space-x-3">
              <button type="submit" className="flex-1 bg-red-500 text-white py-2 px-4 rounded-full hover:bg-red-600 transition-colors">
                Xác nhận xuất hàng
              </button>
              <button type="button" onClick={onClose} className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-full hover:bg-gray-400 transition-colors">
                Hủy bỏ
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>;
};
export default ExportModal;