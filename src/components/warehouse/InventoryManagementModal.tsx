import React, { useState, useEffect } from 'react';
import { XIcon, SearchIcon, FilterIcon, DownloadIcon, EyeIcon, EditIcon, TrashIcon, PlusIcon, RefreshCwIcon, CalendarIcon, UserIcon, CheckCircleIcon, AlertCircleIcon, ClockIcon, ListIcon } from 'lucide-react';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';

interface InventoryManagementModalProps {
  onClose: () => void;
  warehouseId?: number;
}

interface InventoryCheck {
  id: number;
  checkNumber: string;
  description: string;
  status: string;
  checkDate: string;
  notes?: string;
  createdAt: string;
  completedAt?: string;
  createdBy: string;
  items: InventoryCheckItem[];
}

interface InventoryCheckItem {
  id: number;
  productCode: string;
  productName: string;
  location: string;
  systemQuantity: number;
  actualQuantity: number;
  difference: number;
  status: string;
  notes?: string;
  createdBy: string;
}

const InventoryManagementModal: React.FC<InventoryManagementModalProps> = ({
  onClose,
  warehouseId
}) => {
  const [inventoryChecks, setInventoryChecks] = useState<InventoryCheck[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCheck, setSelectedCheck] = useState<InventoryCheck | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Load inventory checks
  const loadInventoryChecks = async () => {
    try {
      setLoading(true);
      const response = await apiService.get(`/inventorycheck?warehouseId=${warehouseId}`) as any;
      if (response.success) {
        setInventoryChecks(response.data || []);
      }
    } catch (error) {
      console.error('Error loading inventory checks:', error);
      toast.error('❌ Lỗi khi tải danh sách phiếu kiểm kê', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventoryChecks();
  }, [warehouseId]);

  // Filter inventory checks
  const filteredChecks = inventoryChecks.filter(check => {
    const matchesSearch = check.checkNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         check.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         check.createdBy.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || check.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredChecks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentChecks = filteredChecks.slice(startIndex, endIndex);

  // Handle status change
  const handleStatusChange = async (checkId: number, newStatus: string) => {
    try {
      const response = await apiService.put(`/inventorycheck/${checkId}/status`, {
        status: newStatus
      }) as any;

      if (response.success) {
        toast.success('✅ Cập nhật trạng thái thành công!', {
          description: `Phiếu ${response.data.checkNumber} đã được cập nhật`,
          duration: 4000,
        });
        loadInventoryChecks();
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('❌ Lỗi khi cập nhật trạng thái!', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    }
  };

  // Handle delete
  const handleDelete = async (checkId: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa phiếu kiểm kê này?')) return;

    try {
      const response = await apiService.delete(`/inventorycheck/${checkId}`) as any;

      if (response.success) {
        toast.success('✅ Xóa phiếu kiểm kê thành công!', {
          description: 'Phiếu kiểm kê đã được xóa khỏi hệ thống',
          duration: 4000,
        });
        loadInventoryChecks();
      }
    } catch (error) {
      console.error('Error deleting check:', error);
      toast.error('❌ Lỗi khi xóa phiếu kiểm kê!', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status text
  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Hoàn thành';
      case 'in_progress': return 'Đang thực hiện';
      case 'pending': return 'Chờ xử lý';
      case 'cancelled': return 'Đã hủy';
      default: return status;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6 rounded-t-lg flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-white bg-opacity-20 p-2 rounded-full">
              <ListIcon className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">
                Quản lý phiếu kiểm kê
              </h2>
              <p className="text-purple-100 text-sm">Danh sách và quản lý các phiếu kiểm kê kho</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white hover:text-purple-200 transition-colors">
            <XIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {/* Filters and Search */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Tìm kiếm theo số phiếu, mô tả, người tạo..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="pending">Chờ xử lý</option>
                <option value="in_progress">Đang thực hiện</option>
                <option value="completed">Hoàn thành</option>
                <option value="cancelled">Đã hủy</option>
              </select>
              <button
                onClick={loadInventoryChecks}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center"
              >
                <RefreshCwIcon className="h-4 w-4 mr-2" />
                Làm mới
              </button>
            </div>
          </div>

          {/* Inventory Checks Table */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Số phiếu
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mô tả
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ngày kiểm kê
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Người tạo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Số sản phẩm
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                        <div className="flex items-center justify-center">
                          <RefreshCwIcon className="h-6 w-6 animate-spin mr-2" />
                          Đang tải dữ liệu...
                        </div>
                      </td>
                    </tr>
                  ) : currentChecks.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                        Không có phiếu kiểm kê nào
                      </td>
                    </tr>
                  ) : (
                    currentChecks.map((check) => (
                      <tr key={check.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {check.checkNumber}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {check.description}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(check.status)}`}>
                            {getStatusText(check.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(check.checkDate).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {check.createdBy}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {check.items?.length || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                setSelectedCheck(check);
                                setShowDetails(true);
                              }}
                              className="text-blue-600 hover:text-blue-900"
                              title="Xem chi tiết"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>
                            <select
                              value={check.status}
                              onChange={(e) => handleStatusChange(check.id, e.target.value)}
                              className="text-xs border border-gray-300 rounded px-2 py-1"
                            >
                              <option value="pending">Chờ xử lý</option>
                              <option value="in_progress">Đang thực hiện</option>
                              <option value="completed">Hoàn thành</option>
                              <option value="cancelled">Hủy</option>
                            </select>
                            <button
                              onClick={() => handleDelete(check.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Xóa"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                  >
                    Trước
                  </button>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                  >
                    Sau
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Hiển thị <span className="font-medium">{startIndex + 1}</span> đến{' '}
                      <span className="font-medium">{Math.min(endIndex, filteredChecks.length)}</span> trong{' '}
                      <span className="font-medium">{filteredChecks.length}</span> kết quả
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            page === currentPage
                              ? 'z-10 bg-purple-50 border-purple-500 text-purple-600'
                              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {showDetails && selectedCheck && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-lg flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="bg-white bg-opacity-20 p-2 rounded-full">
                  <EyeIcon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold">
                    Chi tiết phiếu kiểm kê
                  </h3>
                  <p className="text-blue-100 text-sm">{selectedCheck.checkNumber}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowDetails(false)} 
                className="text-white hover:text-blue-200 transition-colors"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6">
              {/* Check Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Số phiếu kiểm kê</label>
                    <p className="text-lg font-semibold text-gray-900">{selectedCheck.checkNumber}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                    <p className="text-gray-900">{selectedCheck.description}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                    <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(selectedCheck.status)}`}>
                      {getStatusText(selectedCheck.status)}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kiểm kê</label>
                    <p className="text-gray-900">{new Date(selectedCheck.checkDate).toLocaleDateString('vi-VN')}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Người tạo</label>
                    <p className="text-gray-900">{selectedCheck.createdBy}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày tạo</label>
                    <p className="text-gray-900">{new Date(selectedCheck.createdAt).toLocaleString('vi-VN')}</p>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="border-t pt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Danh sách sản phẩm kiểm kê</h4>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Sản phẩm</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Vị trí</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">SL hệ thống</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">SL thực tế</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Chênh lệch</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {selectedCheck.items?.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{item.productName}</div>
                              <div className="text-sm text-gray-500">{item.productCode}</div>
                            </div>
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-900">{item.location}</td>
                          <td className="px-4 py-2 text-sm text-gray-900">{item.systemQuantity}</td>
                          <td className="px-4 py-2 text-sm text-gray-900">{item.actualQuantity}</td>
                          <td className="px-4 py-2 text-sm">
                            <span className={`font-medium ${
                              item.difference > 0 ? 'text-green-600' : 
                              item.difference < 0 ? 'text-red-600' : 'text-gray-600'
                            }`}>
                              {item.difference > 0 ? '+' : ''}{item.difference}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              item.status === 'matched' ? 'bg-green-100 text-green-800' :
                              item.status === 'mismatch' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {item.status === 'matched' ? 'Khớp' :
                               item.status === 'mismatch' ? 'Không khớp' : 'Chờ kiểm'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagementModal;
