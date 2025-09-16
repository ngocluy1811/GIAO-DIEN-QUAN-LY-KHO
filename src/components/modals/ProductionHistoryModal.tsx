import React, { useState } from 'react';
import { XIcon, Search, FilterIcon, CalendarIcon, DownloadIcon, CheckCircleIcon, XCircleIcon, AlertCircleIcon } from 'lucide-react';
type HistoryRecord = {
  batchId: string;
  product: string;
  quantity: string;
  timeframe: string;
  quality: string;
  location: string;
  operator: string;
  supervisor: string;
};
type ProductionHistoryModalProps = {
  onClose: () => void;
  history: HistoryRecord[];
};
const ProductionHistoryModal: React.FC<ProductionHistoryModalProps> = ({
  onClose,
  history
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [productFilter, setProductFilter] = useState('all');
  const [qualityFilter, setQualityFilter] = useState('all');
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);
  // Get unique products for filter
  const uniqueProducts = Array.from(new Set(history.map(record => record.product)));
  // Filter history records
  const filteredHistory = history.filter(record => {
    // Apply date filter
    if (dateFilter !== 'all') {
      const recordDate = record.timeframe.split(' ')[0];
      if (dateFilter === 'today' && recordDate !== new Date().toLocaleDateString('vi-VN').split(',')[0]) {
        return false;
      }
      if (dateFilter === 'yesterday') {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (recordDate !== yesterday.toLocaleDateString('vi-VN').split(',')[0]) {
          return false;
        }
      }
      if (dateFilter === 'thisWeek') {
        // Implementation for this week filter would go here
      }
    }
    // Apply product filter
    if (productFilter !== 'all' && record.product !== productFilter) {
      return false;
    }
    // Apply quality filter
    if (qualityFilter !== 'all' && record.quality !== qualityFilter) {
      return false;
    }
    // Apply search query
    if (searchQuery && !record.batchId.toLowerCase().includes(searchQuery.toLowerCase()) && !record.product.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });
  const getQualityBadgeColor = (quality: string) => {
    switch (quality) {
      case 'Đạt chuẩn':
        return 'bg-green-100 text-green-800';
      case 'Cần kiểm':
        return 'bg-yellow-100 text-yellow-800';
      case 'Không đạt':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  const handleViewDetails = (record: HistoryRecord) => {
    setSelectedRecord(record);
  };
  const handleExportData = () => {
    console.log('Exporting production history data...');
    // Implementation would go here
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        <div className="bg-indigo-600 p-4 text-white flex justify-between items-center rounded-t-lg">
          <h2 className="text-lg font-semibold">Lịch sử sản xuất</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        {selectedRecord ? <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium">
                Chi tiết lô sản xuất: {selectedRecord.batchId}
              </h3>
              <button className="text-gray-600 hover:text-gray-900" onClick={() => setSelectedRecord(null)}>
                Quay lại
              </button>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg mb-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">
                    Sản phẩm
                  </h4>
                  <p className="text-lg font-medium">
                    {selectedRecord.product}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">
                    Chất lượng
                  </h4>
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getQualityBadgeColor(selectedRecord.quality)}`}>
                    {selectedRecord.quality}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">
                    Số lượng
                  </h4>
                  <p>{selectedRecord.quantity}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">
                    Thời gian sản xuất
                  </h4>
                  <p>{selectedRecord.timeframe}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">
                    Vị trí lưu trữ
                  </h4>
                  <p>{selectedRecord.location}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">
                    Nhân viên vận hành
                  </h4>
                  <p>{selectedRecord.operator}</p>
                </div>
              </div>
            </div>
            <div className="mb-6">
              <h4 className="text-md font-medium mb-3">Thông số kỹ thuật</h4>
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thông số
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Giá trị
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tiêu chuẩn
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Trạng thái
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        Độ ẩm
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        2.8%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        ≤ 3.0%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        Hàm lượng N
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        19.8%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        20.0% ± 0.5%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        Hàm lượng P
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        19.7%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        20.0% ± 0.5%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        Hàm lượng K
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        14.3%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        15.0% ± 0.5%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <AlertCircleIcon className="h-5 w-5 text-yellow-500" />
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        Kích thước hạt
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        2-4mm: 98.5%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        2-4mm: ≥ 95%
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mb-6">
              <h4 className="text-md font-medium mb-3">Nhật ký sản xuất</h4>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="space-y-4">
                  <div className="flex">
                    <div className="flex-shrink-0 w-12 text-sm text-gray-500">
                      08:00
                    </div>
                    <div>
                      <p className="text-sm">Bắt đầu quá trình sản xuất</p>
                      <p className="text-xs text-gray-500">
                        Người thực hiện: {selectedRecord.operator}
                      </p>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="flex-shrink-0 w-12 text-sm text-gray-500">
                      08:15
                    </div>
                    <div>
                      <p className="text-sm">Nạp nguyên liệu vào máy trộn</p>
                      <p className="text-xs text-gray-500">
                        Ure: 1087.5kg, DAP: 1087.5kg, KCl: 225kg, Phụ gia: 100kg
                      </p>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="flex-shrink-0 w-12 text-sm text-gray-500">
                      08:45
                    </div>
                    <div>
                      <p className="text-sm">
                        Hoàn thành quá trình trộn mẻ đầu tiên
                      </p>
                      <p className="text-xs text-gray-500">
                        Nhiệt độ: 65°C, Độ ẩm: 18.5%
                      </p>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="flex-shrink-0 w-12 text-sm text-gray-500">
                      10:30
                    </div>
                    <div>
                      <p className="text-sm">
                        Kiểm tra chất lượng mẫu đầu tiên
                      </p>
                      <p className="text-xs text-gray-500">
                        Kết quả: Đạt yêu cầu
                      </p>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="flex-shrink-0 w-12 text-sm text-gray-500">
                      14:00
                    </div>
                    <div>
                      <p className="text-sm">Hoàn thành quá trình sản xuất</p>
                      <p className="text-xs text-gray-500">
                        Tổng sản lượng: {selectedRecord.quantity}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center">
                <DownloadIcon className="h-4 w-4 mr-2" />
                Xuất báo cáo
              </button>
              <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
                In nhãn lô
              </button>
            </div>
          </div> : <>
            <div className="p-4 border-b">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -mt-2 h-4 w-4 text-gray-400" />
                    <input type="text" placeholder="Tìm kiếm theo mã lô, sản phẩm..." className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  </div>
                  <div className="flex items-center">
                    <CalendarIcon className="h-4 w-4 text-gray-400 mr-1" />
                    <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
                      <option value="all">Tất cả thời gian</option>
                      <option value="today">Hôm nay</option>
                      <option value="yesterday">Hôm qua</option>
                      <option value="thisWeek">Tuần này</option>
                      <option value="thisMonth">Tháng này</option>
                    </select>
                  </div>
                  <div className="flex items-center">
                    <FilterIcon className="h-4 w-4 text-gray-400 mr-1" />
                    <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={productFilter} onChange={e => setProductFilter(e.target.value)}>
                      <option value="all">Tất cả sản phẩm</option>
                      {uniqueProducts.map((product, index) => <option key={index} value={product}>
                          {product}
                        </option>)}
                    </select>
                  </div>
                  <div className="flex items-center">
                    <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={qualityFilter} onChange={e => setQualityFilter(e.target.value)}>
                      <option value="all">Tất cả chất lượng</option>
                      <option value="Đạt chuẩn">Đạt chuẩn</option>
                      <option value="Cần kiểm">Cần kiểm</option>
                      <option value="Không đạt">Không đạt</option>
                    </select>
                  </div>
                </div>
                <button className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-indigo-100" onClick={handleExportData}>
                  <DownloadIcon className="h-4 w-4 mr-1" />
                  Xuất dữ liệu
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mã lô
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sản phẩm
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Số lượng
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thời gian
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Chất lượng
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vị trí lưu trữ
                      </th>
                      <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredHistory.map(record => <tr key={record.batchId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-medium text-gray-900">
                            {record.batchId}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {record.product}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {record.quantity}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {record.timeframe}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getQualityBadgeColor(record.quality)}`}>
                            {record.quality}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {record.location}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm">
                          <button className="text-indigo-600 hover:text-indigo-900" onClick={() => handleViewDetails(record)}>
                            Xem chi tiết
                          </button>
                        </td>
                      </tr>)}
                  </tbody>
                </table>
              </div>
              {filteredHistory.length === 0 && <div className="text-center py-6">
                  <p className="text-gray-500">
                    Không tìm thấy dữ liệu phù hợp
                  </p>
                </div>}
              <div className="mt-6 flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  Hiển thị {filteredHistory.length} / {history.length} bản ghi
                </div>
                <div className="flex space-x-2">
                  <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-gray-700">
                    Trước
                  </button>
                  <button className="px-3 py-1 border border-indigo-500 bg-indigo-50 rounded-md text-indigo-600">
                    1
                  </button>
                  <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-gray-700">
                    2
                  </button>
                  <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-gray-700">
                    3
                  </button>
                  <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-gray-700">
                    Tiếp
                  </button>
                </div>
              </div>
            </div>
          </>}
      </div>
    </div>;
};
export default ProductionHistoryModal;