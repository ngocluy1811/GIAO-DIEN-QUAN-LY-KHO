import React, { useState } from 'react';
import { XIcon, RefreshCwIcon, FileTextIcon, CheckIcon, Search, FilterIcon, DownloadIcon, ClipboardListIcon } from 'lucide-react';
type InventoryCheckModalProps = {
  onClose: () => void;
  warehouse: string;
};
const InventoryCheckModal: React.FC<InventoryCheckModalProps> = ({
  onClose,
  warehouse
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  // Mock data for inventory items
  const inventoryItems = [{
    id: 1,
    code: 'Master',
    name: 'Sản phẩm Master',
    location: 'A001',
    systemQuantity: 441,
    actualQuantity: 0,
    status: 'pending',
    statusValue: '441 đơn vị',
    notes: ''
  }, {
    id: 2,
    code: 'Zn-Fe',
    name: 'Sản phẩm Zn-Fe',
    location: 'A003',
    systemQuantity: 115,
    actualQuantity: 0,
    status: 'pending',
    statusValue: '115 đơn vị',
    notes: ''
  }, {
    id: 3,
    code: 'KCI 60%',
    name: 'Sản phẩm KCI 60%',
    location: 'A004',
    systemQuantity: 748,
    actualQuantity: 0,
    status: 'pending',
    statusValue: '748 đơn vị',
    notes: ''
  }, {
    id: 4,
    code: 'Trace',
    name: 'Sản phẩm Trace',
    location: 'A005',
    systemQuantity: 480,
    actualQuantity: 0,
    status: 'pending',
    statusValue: '480 đơn vị',
    notes: ''
  }, {
    id: 5,
    code: 'Granule',
    name: 'Sản phẩm Granule',
    location: 'A007',
    systemQuantity: 805,
    actualQuantity: 805,
    status: 'matched',
    statusValue: '0 đơn vị',
    notes: 'Kiểm kê đúng'
  }, {
    id: 6,
    code: 'NPK 20-20-15',
    name: 'Sản phẩm NPK 20-20-15',
    location: 'A008',
    systemQuantity: 825,
    actualQuantity: 820,
    status: 'mismatch',
    statusValue: '5 đơn vị',
    notes: 'Thiếu 5 bao'
  }, {
    id: 7,
    code: 'Phụ gia',
    name: 'Sản phẩm Phụ gia',
    location: 'A009',
    systemQuantity: 441,
    actualQuantity: 0,
    status: 'pending',
    statusValue: '441 đơn vị',
    notes: ''
  }, {
    id: 8,
    code: 'Plus',
    name: 'Sản phẩm Plus',
    location: 'A011',
    systemQuantity: 326,
    actualQuantity: 0,
    status: 'pending',
    statusValue: '326 đơn vị',
    notes: ''
  }, {
    id: 9,
    code: 'Ure 46%',
    name: 'Sản phẩm Ure 46%',
    location: 'A012',
    systemQuantity: 768,
    actualQuantity: 770,
    status: 'mismatch',
    statusValue: '+2 đơn vị',
    notes: 'Thừa 2 bao'
  }, {
    id: 10,
    code: 'Micro Mix',
    name: 'Sản phẩm Micro Mix',
    location: 'A013',
    systemQuantity: 355,
    actualQuantity: 355,
    status: 'matched',
    statusValue: '0 đơn vị',
    notes: 'Kiểm kê đúng'
  }];
  const [items, setItems] = useState(inventoryItems);
  const handleActualQuantityChange = (id: number, value: number) => {
    setItems(prevItems => prevItems.map(item => {
      if (item.id === id) {
        const newStatus = value === item.systemQuantity ? 'matched' : value !== 0 ? 'mismatch' : 'pending';
        const diff = value - item.systemQuantity;
        const statusValue = diff === 0 ? '0 đơn vị' : diff > 0 ? `+${diff} đơn vị` : `${diff} đơn vị`;
        return {
          ...item,
          actualQuantity: value,
          status: newStatus,
          statusValue: statusValue,
          notes: newStatus === 'matched' ? 'Kiểm kê đúng' : newStatus === 'mismatch' ? diff > 0 ? `Thừa ${diff} bao` : `Thiếu ${-diff} bao` : ''
        };
      }
      return item;
    }));
  };
  const filteredItems = items.filter(item => {
    // Apply search filter
    if (searchQuery && !(item.code.toLowerCase().includes(searchQuery.toLowerCase()) || item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.location.toLowerCase().includes(searchQuery.toLowerCase()))) {
      return false;
    }
    // Apply status filter
    if (selectedStatus !== 'all' && item.status !== selectedStatus) {
      return false;
    }
    return true;
  });
  // Calculate statistics
  const stats = {
    total: items.length,
    checked: items.filter(item => item.status === 'matched' || item.status === 'mismatch').length,
    mismatch: items.filter(item => item.status === 'mismatch').length,
    progress: Math.round(items.filter(item => item.status === 'matched' || item.status === 'mismatch').length / items.length * 100)
  };
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <div className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
            CHỜ KIỂM TRA
          </div>;
      case 'matched':
        return <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
            KHỚP DỮ LIỆU
          </div>;
      case 'mismatch':
        return <div className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
            CHÊNH LỆCH
          </div>;
      default:
        return <div className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
            KHÔNG XÁC ĐỊNH
          </div>;
    }
  };
  const handleSave = () => {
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
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 p-4 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-white p-2 rounded-full mr-3">
              <ClipboardListIcon className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              Kiểm Kê Kho Hàng
            </h2>
          </div>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {submitSuccess ? <div className="text-center py-8">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                <CheckIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="mt-3 text-lg font-medium text-gray-900">
                Kiểm kê đã được lưu thành công!
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Dữ liệu kiểm kê đã được cập nhật vào hệ thống.
              </p>
            </div> : <>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <div className="bg-blue-50 border border-blue-200 rounded-md px-3 py-1.5">
                    <span className="text-sm text-blue-800">
                      Kiểm kê kho:{' '}
                      <span className="font-semibold">{warehouse}</span>
                    </span>
                  </div>
                  <span className="text-gray-500 text-sm">
                    Ngày: {new Date().toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-blue-200">
                    <RefreshCwIcon className="h-4 w-4 mr-1" />
                    Tải lại
                  </button>
                  <button className="bg-green-600 text-white px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-green-700" onClick={handleSave} disabled={isSubmitting}>
                    {isSubmitting ? <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Đang lưu...
                      </> : <>
                        <CheckIcon className="h-4 w-4 mr-1" />
                        Lưu kiểm kê
                      </>}
                  </button>
                  <button className="bg-amber-500 text-white px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-amber-600">
                    <DownloadIcon className="h-4 w-4 mr-1" />
                    Xuất báo cáo
                  </button>
                </div>
              </div>
              {/* Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg p-4 flex items-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-white font-bold">{stats.total}</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tổng mặt hàng</p>
                    <p className="text-xs text-gray-400">Cần kiểm kê</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 flex items-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-white font-bold">
                      {stats.checked}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Đã kiểm tra</p>
                    <p className="text-xs text-gray-400">
                      {stats.total - stats.checked} mặt hàng còn lại
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 flex items-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-white font-bold">
                      {stats.mismatch}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Có chênh lệch</p>
                    <p className="text-xs text-gray-400">Cần xử lý</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 flex items-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-white font-bold">
                      {stats.progress}%
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tiến độ</p>
                    <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                      <div className="bg-indigo-500 h-1.5 rounded-full" style={{
                    width: `${stats.progress}%`
                  }}></div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Search and filters */}
              <div className="flex items-center space-x-4 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input type="text" placeholder="Tìm kiếm theo mã, tên sản phẩm, vị trí..." className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <select className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}>
                  <option value="all">Tất cả trạng thái</option>
                  <option value="pending">Chờ kiểm tra</option>
                  <option value="matched">Khớp dữ liệu</option>
                  <option value="mismatch">Chênh lệch</option>
                </select>
              </div>
              {/* Table */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <input type="checkbox" className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" />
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
                    {filteredItems.map(item => <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input type="checkbox" className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-amber-600">
                          {item.code}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-blue-600">
                          {item.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.systemQuantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input type="number" className="w-20 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={item.actualQuantity} onChange={e => handleActualQuantityChange(item.id, parseInt(e.target.value) || 0)} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.status === 'pending' ? <div className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded">
                              -
                            </div> : item.status === 'matched' ? <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                              0 đơn vị
                            </div> : <div className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                              {item.statusValue}
                            </div>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(item.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input type="text" className="w-28 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ghi chú..." value={item.notes} onChange={e => {
                      setItems(prevItems => prevItems.map(prevItem => prevItem.id === item.id ? {
                        ...prevItem,
                        notes: e.target.value
                      } : prevItem));
                    }} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex space-x-1">
                            <button className="p-1 bg-green-100 text-green-700 rounded hover:bg-green-200" onClick={() => handleActualQuantityChange(item.id, item.systemQuantity)}>
                              <CheckIcon className="h-4 w-4" />
                            </button>
                            <button className="p-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200" onClick={() => handleActualQuantityChange(item.id, 0)}>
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
                <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" rows={2} placeholder="Nhập ghi chú về quá trình kiểm kê..."></textarea>
              </div>
            </>}
        </div>
        {/* Footer */}
        <div className="bg-gray-50 p-4 border-t rounded-b-lg flex justify-between items-center">
          <div className="text-sm text-gray-500">
            Người thực hiện:{' '}
            <span className="font-medium">Nguyễn Văn Minh</span> • Thời gian:{' '}
            <span className="font-medium">
              {new Date().toLocaleTimeString('vi-VN')}
            </span>
          </div>
          <div className="flex space-x-2">
            <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors">
              Đóng
            </button>
            {!submitSuccess && <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors" onClick={handleSave} disabled={isSubmitting}>
                {isSubmitting ? 'Đang xử lý...' : 'Hoàn thành kiểm kê'}
              </button>}
          </div>
        </div>
      </div>
    </div>;
};
export default InventoryCheckModal;