import React, { useState } from 'react';
import { XIcon, RefreshCwIcon, CheckIcon, FileTextIcon } from 'lucide-react';
type InventoryCheckModalProps = {
  onClose: () => void;
};
const InventoryCheckModal: React.FC<InventoryCheckModalProps> = ({
  onClose
}) => {
  const [selectedWarehouse, setSelectedWarehouse] = useState('Kho A');
  // Mock data for inventory items
  const inventoryItems = [{
    id: 1,
    code: 'Master',
    name: 'Sản phẩm Master',
    location: 'A001',
    systemQuantity: 441,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '441 đơn vị',
    notes: ''
  }, {
    id: 2,
    code: 'Zn-Fe',
    name: 'Sản phẩm Zn-Fe',
    location: 'A003',
    systemQuantity: 115,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '115 đơn vị',
    notes: ''
  }, {
    id: 3,
    code: 'KCI 60%',
    name: 'Sản phẩm KCI 60%',
    location: 'A004',
    systemQuantity: 748,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '748 đơn vị',
    notes: ''
  }, {
    id: 4,
    code: 'Trace',
    name: 'Sản phẩm Trace',
    location: 'A005',
    systemQuantity: 480,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '480 đơn vị',
    notes: ''
  }, {
    id: 5,
    code: 'Granule',
    name: 'Sản phẩm Granule',
    location: 'A007',
    systemQuantity: 805,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '805 đơn vị',
    notes: ''
  }, {
    id: 6,
    code: 'NPK 20-20-15',
    name: 'Sản phẩm NPK 20-20-15',
    location: 'A008',
    systemQuantity: 825,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '825 đơn vị',
    notes: ''
  }, {
    id: 7,
    code: 'Phụ gia',
    name: 'Sản phẩm Phụ gia',
    location: 'A009',
    systemQuantity: 441,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '441 đơn vị',
    notes: ''
  }, {
    id: 8,
    code: 'Plus',
    name: 'Sản phẩm Plus',
    location: 'A011',
    systemQuantity: 326,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '326 đơn vị',
    notes: ''
  }, {
    id: 9,
    code: 'Ure 46%',
    name: 'Sản phẩm Ure 46%',
    location: 'A012',
    systemQuantity: 768,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '768 đơn vị',
    notes: ''
  }, {
    id: 10,
    code: 'Micro Mix',
    name: 'Sản phẩm Micro Mix',
    location: 'A013',
    systemQuantity: 355,
    actualQuantity: 0,
    status: 'THIẾU',
    statusValue: '355 đơn vị',
    notes: ''
  }];
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-emerald-50 rounded-lg shadow-lg w-full max-w-5xl overflow-hidden">
        {/* Header */}
        <div className="bg-emerald-500 p-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-white p-1 rounded mr-2">
              <CheckIcon className="h-5 w-5 text-emerald-500" />
            </div>
            <h2 className="text-lg font-bold text-white">
              KIỂM KÊ KHO HÀNG CHI TIẾT
            </h2>
          </div>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Kho:</label>
              <select className="px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={selectedWarehouse} onChange={e => setSelectedWarehouse(e.target.value)}>
                <option value="Kho A">Kho A</option>
                <option value="Kho B">Kho B</option>
                <option value="Kho C">Kho C</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <button className="bg-blue-500 text-white px-3 py-1 rounded-md flex items-center">
                <RefreshCwIcon className="h-4 w-4 mr-1" />
                Tải dữ liệu
              </button>
              <button className="bg-green-500 text-white px-3 py-1 rounded-md">
                Lưu kiểm kê
              </button>
              <button className="bg-yellow-500 text-white px-3 py-1 rounded-md">
                Xuất báo cáo
              </button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="bg-white rounded-lg p-4 flex items-center shadow">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-bold">124</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Tổng mặt hàng</p>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 flex items-center shadow">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-bold">0</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Đã kiểm tra</p>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 flex items-center shadow">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-bold">0</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Có chênh lệch</p>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 flex items-center shadow">
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-white font-bold">0%</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Tiến độ</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input type="checkbox" className="h-4 w-4 text-indigo-600" />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mã sản phẩm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên sản phẩm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vị trí
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tồn kho hệ thống
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Kiểm kê thực tế
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Chênh lệch
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ghi chú
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {inventoryItems.map(item => <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input type="checkbox" className="h-4 w-4 text-indigo-600" />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-amber-600">
                      {item.code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{item.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-blue-600">
                      {item.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {item.systemQuantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input type="number" className="w-20 px-2 py-1 border border-gray-300 rounded-md" defaultValue={item.actualQuantity} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                        {item.statusValue}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
                        CHỜ KIỂM TRA
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input type="text" className="w-28 px-2 py-1 border border-gray-300 rounded-md" placeholder="Ghi chú..." />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex space-x-1">
                        <button className="p-1 bg-green-100 text-green-700 rounded">
                          <CheckIcon className="h-4 w-4" />
                        </button>
                        <button className="p-1 bg-gray-100 text-gray-700 rounded">
                          <RefreshCwIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ghi chú kiểm kê:
            </label>
            <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" rows={3} placeholder="Nhập ghi chú về quá trình kiểm kê..."></textarea>
          </div>
        </div>
      </div>
    </div>;
};
export default InventoryCheckModal;