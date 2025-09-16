import React, { useState } from 'react';
import { XIcon } from 'lucide-react';
type ImportModalProps = {
  onClose: () => void;
};
const ImportModal: React.FC<ImportModalProps> = ({
  onClose
}) => {
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [warehouse, setWarehouse] = useState('');
  const [location, setLocation] = useState('');
  const [supplier, setSupplier] = useState('');
  const [notes, setNotes] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Process import request
    console.log('Import submitted', {
      productName,
      quantity,
      warehouse,
      location,
      supplier,
      notes
    });
    onClose();
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-indigo-200 rounded-lg shadow-lg w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-green-500 p-4 flex items-center justify-center">
          <div className="bg-green-400 p-2 rounded-full">
            <div className="w-8 h-8 flex items-center justify-center">
              <span className="text-xl">📦</span>
            </div>
          </div>
        </div>
        <div className="p-6">
          <h2 className="text-xl font-bold text-center mb-4 text-gray-800">
            NHẬP HÀNG VÀO KHO
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên hàng hóa:
                </label>
                <div className="relative">
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={productName} onChange={e => setProductName(e.target.value)} required>
                    <option value="">Chọn hàng hóa</option>
                    <option value="DAP">DAP</option>
                    <option value="Urea">Urea</option>
                    <option value="NPK">NPK</option>
                    <option value="KCl">KCl</option>
                    <option value="MAP">MAP</option>
                    <option value="TSP">TSP</option>
                    <option value="Sulfur">Sulfur</option>
                    <option value="Phân hữu cơ">Phân hữu cơ</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số lượng (bao):
                </label>
                <input type="number" placeholder="Nhập số bao" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={quantity} onChange={e => setQuantity(e.target.value)} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kho đích:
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
                  Vị trí cụ thể:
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
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nhà cung cấp:
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={supplier} onChange={e => setSupplier(e.target.value)} required>
                <option value="">Chọn nhà cung cấp</option>
                <option value="PetroVietnam">PetroVietnam</option>
                <option value="Phú Mỹ">Phú Mỹ</option>
                <option value="Lâm Thao">Lâm Thao</option>
                <option value="Cà Mau">Cà Mau</option>
                <option value="Công ty A">Công ty A</option>
                <option value="Công ty B">Công ty B</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ghi chú:
              </label>
              <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" rows={3} placeholder="Ghi chú về lô hàng, chất lượng, thông tin bổ sung..." value={notes} onChange={e => setNotes(e.target.value)}></textarea>
            </div>
            <div className="bg-indigo-100 p-3 rounded-md mb-4">
              <h3 className="font-medium text-sm text-indigo-800 mb-1">
                Thông tin bổ sung:
              </h3>
              <ul className="text-xs text-indigo-700 list-disc pl-5 space-y-1">
                <li>Hệ thống sẽ tự động cập nhật tồn kho</li>
                <li>Kiểm tra dung lượng trước khi nhập</li>
                <li>Ghi nhận lịch sử nhập hàng</li>
              </ul>
            </div>
            <div className="flex space-x-3">
              <button type="submit" className="flex-1 bg-green-500 text-white py-2 px-4 rounded-full hover:bg-green-600 transition-colors">
                Xác nhận nhập hàng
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
export default ImportModal;