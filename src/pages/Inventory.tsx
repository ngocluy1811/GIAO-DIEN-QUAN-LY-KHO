import React, { useEffect, useState } from 'react';
import { ClipboardListIcon, SearchIcon, FilterIcon, PlusIcon, CheckCircleIcon, CalendarIcon, UserIcon, RefreshCwIcon, ClockIcon, PrinterIcon, DownloadIcon, CheckIcon, XIcon, AlertCircleIcon, BoxIcon, BarChart3Icon, ListChecksIcon, UsersIcon, FileTextIcon, InfoIcon, PlayIcon } from 'lucide-react';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';

type InventoryCheck = {
  id: number;
  checkNumber: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  checkDate: string;
  notes?: string;
  warehouseId: number;
  warehouseName?: string;
  createdBy: string;
  createdAt: string;
  completedAt?: string;
  itemCount: number;
  items?: InventoryCheckItem[];
};

type InventoryCheckItem = {
  id: number;
  productId: number;
  productCode: string;
  productName: string;
  location: string;
  systemQuantity: number;
  actualQuantity: number;
  difference: number;
  status: 'pending' | 'matched' | 'mismatch';
  notes?: string;
  createdBy: string;
  createdAt: string;
};
const Inventory: React.FC = () => {
  const {
    hasPermission
  } = usePermission();
  // Check if user has permission to access this page
  if (!hasPermission('inventory_check')) {
    return <Navigate to="/dashboard" replace />;
  }
  // State for inventory checks
  const [inventoryChecks, setInventoryChecks] = useState<InventoryCheck[]>([]);
  const [filteredChecks, setFilteredChecks] = useState<InventoryCheck[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showNewCheckModal, setShowNewCheckModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCheck, setSelectedCheck] = useState<InventoryCheck | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  
  // State for new inventory check form
  const [newCheckData, setNewCheckData] = useState({
    checkNumber: '',
    description: '',
    checkDate: new Date().toISOString().split('T')[0],
    notes: '',
    warehouseId: 0
  });

  // Load inventory checks from API
  useEffect(() => {
    loadInventoryChecks();
    loadWarehouses();
  }, []);

  const loadInventoryChecks = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.get('/inventorycheck') as any;
      
      if (response.success && response.data) {
        setInventoryChecks(response.data);
        setFilteredChecks(response.data);
      } else {
        toast.error('Không thể tải danh sách phiếu kiểm kê');
        setInventoryChecks([]);
        setFilteredChecks([]);
      }
    } catch (error) {
      console.error('Error loading inventory checks:', error);
      toast.error('Có lỗi xảy ra khi tải danh sách phiếu kiểm kê');
      setInventoryChecks([]);
      setFilteredChecks([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadWarehouses = async () => {
    try {
      const response = await apiService.get('/warehouses') as any;
      if (response.success && response.data) {
        setWarehouses(response.data);
      }
    } catch (error) {
      console.error('Error loading warehouses:', error);
    }
  };
  // Filter inventory checks based on search query and status
  useEffect(() => {
    const filtered = inventoryChecks.filter(check => {
      // Apply search filter
      if (searchQuery && 
          !check.checkNumber.toLowerCase().includes(searchQuery.toLowerCase()) && 
          !check.description.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !check.createdBy.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Apply status filter
      if (statusFilter !== 'all' && check.status !== statusFilter) {
        return false;
      }
      return true;
    });
    setFilteredChecks(filtered);
  }, [searchQuery, statusFilter, inventoryChecks]);

  // Handle refresh
  const handleRefresh = () => {
    loadInventoryChecks();
    toast.info('Đang tải lại dữ liệu kiểm kê...');
  };

  // Handle export report
  const handleExportReport = () => {
    try {
      // Create Excel data
      const excelData = filteredChecks.map(check => ({
        'Mã kiểm kê': check.checkNumber,
        'Tên đợt kiểm kê': check.description,
        'Ngày kiểm kê': new Date(check.checkDate).toLocaleDateString('vi-VN'),
        'Trạng thái': getStatusText(check.status),
        'Người tạo': check.createdBy,
        'Kho': check.warehouseName || 'N/A',
        'Số lượng sản phẩm': check.itemCount,
        'Ngày tạo': new Date(check.createdAt).toLocaleDateString('vi-VN'),
        'Ngày hoàn thành': check.completedAt ? new Date(check.completedAt).toLocaleDateString('vi-VN') : 'Chưa hoàn thành',
        'Ghi chú': check.notes || ''
      }));

      // Convert to CSV
      const headers = Object.keys(excelData[0] || {});
      const csvContent = [
        headers.join(','),
        ...excelData.map(row => headers.map(header => `"${(row as any)[header] || ''}"`).join(','))
      ].join('\n');

      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `bao_cao_kiem_ke_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Xuất báo cáo thành công!');
    } catch (error) {
      console.error('Error exporting report:', error);
      toast.error('Lỗi khi xuất báo cáo');
    }
  };

  // Handle print report
  const handlePrintReport = () => {
    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        toast.error('Không thể mở cửa sổ in');
        return;
      }

      const printContent = `
        <html>
          <head>
            <title>Báo cáo kiểm kê kho</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .header h1 { color: #4F46E5; margin-bottom: 10px; }
              .header p { color: #6B7280; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #D1D5DB; padding: 8px; text-align: left; }
              th { background-color: #F3F4F6; font-weight: bold; }
              .status-pending { color: #3B82F6; }
              .status-in_progress { color: #F59E0B; }
              .status-completed { color: #10B981; }
              .status-cancelled { color: #EF4444; }
              .footer { margin-top: 30px; text-align: center; color: #6B7280; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>BÁO CÁO KIỂM KÊ KHO</h1>
              <p>Ngày xuất báo cáo: ${new Date().toLocaleDateString('vi-VN')}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Mã kiểm kê</th>
                  <th>Tên đợt kiểm kê</th>
                  <th>Ngày kiểm kê</th>
                  <th>Trạng thái</th>
                  <th>Người tạo</th>
                  <th>Kho</th>
                  <th>Số lượng sản phẩm</th>
                </tr>
              </thead>
              <tbody>
                ${filteredChecks.map(check => `
                  <tr>
                    <td>${check.checkNumber}</td>
                    <td>${check.description}</td>
                    <td>${new Date(check.checkDate).toLocaleDateString('vi-VN')}</td>
                    <td class="status-${check.status}">${getStatusText(check.status)}</td>
                    <td>${check.createdBy}</td>
                    <td>${check.warehouseName || 'N/A'}</td>
                    <td>${check.itemCount}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="footer">
              <p>Tổng số đợt kiểm kê: ${filteredChecks.length}</p>
              <p>Đang thực hiện: ${filteredChecks.filter(c => c.status === 'in_progress').length}</p>
              <p>Hoàn thành: ${filteredChecks.filter(c => c.status === 'completed').length}</p>
            </div>
          </body>
        </html>
      `;

      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();

      toast.success('In báo cáo thành công!');
    } catch (error) {
      console.error('Error printing report:', error);
      toast.error('Lỗi khi in báo cáo');
    }
  };

  // Handle continue check
  const handleContinueCheck = (check: InventoryCheck) => {
    try {
      // Update status to in_progress if it's pending
      if (check.status === 'pending') {
        handleStatusChange(check.id, 'in_progress');
      }
      
      // Navigate to check details or open check modal
      setSelectedCheck(check);
      setShowDetailsModal(true);
      
      toast.success('Tiếp tục kiểm kê thành công!');
    } catch (error) {
      console.error('Error continuing check:', error);
      toast.error('Lỗi khi tiếp tục kiểm kê');
    }
  };

  // Handle stop check
  const handleStopCheck = (check: InventoryCheck) => {
    if (window.confirm('Bạn có chắc chắn muốn dừng đợt kiểm kê này?')) {
      try {
        handleStatusChange(check.id, 'cancelled');
        toast.success('Dừng kiểm kê thành công!');
      } catch (error) {
        console.error('Error stopping check:', error);
        toast.error('Lỗi khi dừng kiểm kê');
      }
    }
  };

  // Handle print single report
  const handlePrintSingleReport = (check: InventoryCheck) => {
    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        toast.error('Không thể mở cửa sổ in');
        return;
      }

      const printContent = `
        <html>
          <head>
            <title>Báo cáo kiểm kê - ${check.checkNumber}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .header h1 { color: #4F46E5; margin-bottom: 10px; }
              .header p { color: #6B7280; }
              .info { margin-bottom: 20px; }
              .info-item { margin-bottom: 10px; }
              .info-label { font-weight: bold; display: inline-block; width: 150px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #D1D5DB; padding: 8px; text-align: left; }
              th { background-color: #F3F4F6; font-weight: bold; }
              .footer { margin-top: 30px; text-align: center; color: #6B7280; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>BÁO CÁO KIỂM KÊ KHO</h1>
              <p>Mã kiểm kê: ${check.checkNumber}</p>
            </div>
            <div class="info">
              <div class="info-item">
                <span class="info-label">Tên đợt kiểm kê:</span>
                <span>${check.description}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Ngày kiểm kê:</span>
                <span>${new Date(check.checkDate).toLocaleDateString('vi-VN')}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Trạng thái:</span>
                <span>${getStatusText(check.status)}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Người tạo:</span>
                <span>${check.createdBy}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Kho:</span>
                <span>${check.warehouseName || 'N/A'}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Số lượng sản phẩm:</span>
                <span>${check.itemCount}</span>
              </div>
            </div>
            <div class="footer">
              <p>Ngày xuất báo cáo: ${new Date().toLocaleDateString('vi-VN')}</p>
            </div>
          </body>
        </html>
      `;

      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();

      toast.success('In báo cáo thành công!');
    } catch (error) {
      console.error('Error printing single report:', error);
      toast.error('Lỗi khi in báo cáo');
    }
  };

  // Handle approve adjustments
  const handleApproveAdjustments = () => {
    if (window.confirm('Bạn có chắc chắn muốn duyệt các điều chỉnh tồn kho này?')) {
      try {
        // Call API to approve adjustments
        toast.success('Duyệt điều chỉnh thành công!');
        loadInventoryChecks();
      } catch (error) {
        console.error('Error approving adjustments:', error);
        toast.error('Lỗi khi duyệt điều chỉnh');
      }
    }
  };

  // Handle new inventory check
  const handleNewCheck = () => {
    setShowNewCheckModal(true);
  };

  // Handle view details
  const handleViewDetails = async (check: InventoryCheck) => {
    try {
      const response = await apiService.get(`/inventorycheck/${check.id}`) as any;
      if (response.success && response.data) {
        setSelectedCheck(response.data);
        setShowDetailsModal(true);
      } else {
        toast.error('Không thể tải chi tiết phiếu kiểm kê');
      }
    } catch (error) {
      console.error('Error loading check details:', error);
      toast.error('Có lỗi xảy ra khi tải chi tiết phiếu kiểm kê');
    }
  };

  // Handle create new inventory check
  const handleCreateInventoryCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!newCheckData.checkNumber.trim()) {
      toast.error('Vui lòng nhập số phiếu kiểm kê');
      return;
    }
    
    if (!newCheckData.description.trim()) {
      toast.error('Vui lòng nhập mô tả kiểm kê');
      return;
    }
    
    if (!newCheckData.warehouseId) {
      toast.error('Vui lòng chọn kho');
      return;
    }

    // Check if check number already exists
    const existingCheck = inventoryChecks.find(check => 
      check.checkNumber.toLowerCase() === newCheckData.checkNumber.toLowerCase()
    );
    
    if (existingCheck) {
      toast.error('Số phiếu kiểm kê đã tồn tại');
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiService.post('/inventorycheck', {
        checkNumber: newCheckData.checkNumber.trim(),
        description: newCheckData.description.trim(),
        checkDate: newCheckData.checkDate,
        notes: newCheckData.notes.trim(),
        warehouseId: newCheckData.warehouseId,
        items: [], // Empty items array for now
        createdBy: 'System' // TODO: Get from user context
      }) as any;

      if (response.success) {
        toast.success('Tạo phiếu kiểm kê thành công!');
        setNewCheckData({
          checkNumber: '',
          description: '',
          checkDate: new Date().toISOString().split('T')[0],
          notes: '',
          warehouseId: 0
        });
        setShowNewCheckModal(false);
        loadInventoryChecks();
      } else {
        toast.error(response.message || 'Không thể tạo phiếu kiểm kê');
      }
    } catch (error) {
      console.error('Error creating inventory check:', error);
      toast.error('Có lỗi xảy ra khi tạo phiếu kiểm kê');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle status change
  const handleStatusChange = async (checkId: number, newStatus: string) => {
    try {
      const response = await apiService.put(`/inventorycheck/${checkId}/status`, {
        status: newStatus,
        updatedBy: 'System' // TODO: Get from user context
      }) as any;

      if (response.success) {
        toast.success('Cập nhật trạng thái thành công!');
        loadInventoryChecks();
      } else {
        toast.error('Không thể cập nhật trạng thái');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Có lỗi xảy ra khi cập nhật trạng thái');
    }
  };
  // Get status badge color
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  // Get status text
  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Chờ thực hiện';
      case 'in_progress':
        return 'Đang thực hiện';
      case 'completed':
        return 'Hoàn thành';
      case 'cancelled':
        return 'Đã hủy';
      default:
        return 'Không xác định';
    }
  };
  return <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
        <ClipboardListIcon className="h-6 w-6 mr-2 text-indigo-600" />
        Kiểm kê kho
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-indigo-100 rounded-full mr-4">
            <ClipboardListIcon className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Tổng số đợt kiểm kê</p>
            <p className="text-2xl font-semibold">{inventoryChecks.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-yellow-100 rounded-full mr-4">
            <ClockIcon className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Đang thực hiện</p>
            <p className="text-2xl font-semibold">
              {inventoryChecks.filter(c => c.status === 'in_progress').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-green-100 rounded-full mr-4">
            <CheckCircleIcon className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Hoàn thành</p>
            <p className="text-2xl font-semibold">
              {inventoryChecks.filter(c => c.status === 'completed').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-blue-100 rounded-full mr-4">
            <CalendarIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Chờ thực hiện</p>
            <p className="text-2xl font-semibold">
              {inventoryChecks.filter(c => c.status === 'pending').length}
            </p>
          </div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type="text" placeholder="Tìm kiếm đợt kiểm kê..." className="pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <div className="flex items-center">
              <FilterIcon className="h-5 w-5 text-gray-400 mr-2" />
              <select className="border border-gray-300 rounded-md px-3 py-2" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">Tất cả trạng thái</option>
                <option value="pending">Chờ thực hiện</option>
                <option value="in_progress">Đang thực hiện</option>
                <option value="completed">Hoàn thành</option>
                <option value="cancelled">Đã hủy</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            {hasPermission('initiate_inventory_check') && <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-indigo-700 transition-colors" onClick={handleNewCheck}>
                <PlusIcon className="h-5 w-5 mr-1" />
                Tạo đợt kiểm kê mới
              </button>}
            {hasPermission('export_reports') && <button className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-green-700 transition-colors" onClick={handleExportReport}>
                <DownloadIcon className="h-5 w-5 mr-1" />
                Xuất báo cáo
              </button>}
            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-purple-700 transition-colors" onClick={handlePrintReport}>
              <PrinterIcon className="h-5 w-5 mr-1" />
              In báo cáo
            </button>
            <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700 shadow-sm hover:bg-gray-50 transition-colors" onClick={handleRefresh}>
              <RefreshCwIcon className="h-5 w-5 mr-1" />
              Làm mới
            </button>
          </div>
        </div>
      </div>

      {/* Inventory Checks Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-medium">Danh sách đợt kiểm kê</h2>
        </div>
        {isLoading ? <div className="flex items-center justify-center p-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
            <span className="ml-3 text-gray-500">Đang tải dữ liệu...</span>
          </div> : <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mã kiểm kê
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên đợt kiểm kê
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thời gian
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tiến độ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredChecks.map(check => <tr key={check.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {check.checkNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {check.description}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center">
                        <UserIcon className="h-3 w-3 mr-1" />
                        {check.createdBy}
                      </div>
                      {check.warehouseName && (
                        <div className="text-xs text-blue-600 mt-1">
                          Kho: {check.warehouseName}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1 text-gray-400" />
                        <span>Ngày kiểm: {new Date(check.checkDate).toLocaleDateString('vi-VN')}</span>
                      </div>
                      <div className="flex items-center mt-1 text-xs">
                        <ClockIcon className="h-3 w-3 mr-1 text-gray-400" />
                        <span>Tạo: {new Date(check.createdAt).toLocaleDateString('vi-VN')}</span>
                      </div>
                      {check.completedAt && <div className="flex items-center mt-1 text-xs">
                          <CheckCircleIcon className="h-3 w-3 mr-1 text-green-400" />
                          <span>Hoàn thành: {new Date(check.completedAt).toLocaleDateString('vi-VN')}</span>
                        </div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-24 bg-gray-200 rounded-full h-2.5 mr-2">
                          <div className={`h-2.5 rounded-full ${
                            check.status === 'completed' ? 'bg-green-600' :
                            check.status === 'in_progress' ? 'bg-blue-600' :
                            'bg-gray-400'
                          }`} style={{
                      width: `${check.status === 'completed' ? 100 : check.status === 'in_progress' ? 50 : 0}%`
                    }}></div>
                        </div>
                        <span className="text-xs font-medium">
                          {check.status === 'completed' ? 100 : check.status === 'in_progress' ? 50 : 0}%
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {check.itemCount} sản phẩm
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(check.status)}`}>
                        {getStatusText(check.status)}
                      </span>
                      {check.items && check.items.some(item => item.difference !== 0) && <div className="text-xs text-red-500 mt-1 flex items-center">
                        <AlertCircleIcon className="h-3 w-3 mr-1" />
                        {check.items.filter(item => item.difference !== 0).length} sai lệch
                      </div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {/* Tiếp tục kiểm kê - hiện khi đang thực hiện hoặc chờ thực hiện */}
                        {hasPermission('perform_inventory_check') && (check.status === 'in_progress' || check.status === 'pending') && (
                          <button 
                            className="text-blue-600 hover:text-blue-900 bg-blue-50 p-1 rounded" 
                            title="Tiếp tục kiểm kê"
                            onClick={() => handleContinueCheck(check)}
                          >
                            <PlayIcon className="h-5 w-5" />
                          </button>
                        )}
                        
                        {/* Dừng kiểm kê - chỉ hiện khi chờ thực hiện hoặc đang thực hiện */}
                        {(check.status === 'pending' || check.status === 'in_progress') && (
                          <button 
                            className="text-orange-600 hover:text-orange-900 bg-orange-50 p-1 rounded" 
                            title="Dừng kiểm kê"
                            onClick={() => handleStopCheck(check)}
                          >
                            <XIcon className="h-5 w-5" />
                          </button>
                        )}
                        
                        {/* Xem chi tiết */}
                        {hasPermission('view_inventory_check_history') && (
                          <button 
                            className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 p-1 rounded" 
                            title="Xem chi tiết" 
                            onClick={() => handleViewDetails(check)}
                          >
                            <SearchIcon className="h-5 w-5" />
                          </button>
                        )}
                        
                        {/* In báo cáo - chỉ hiện khi hoàn thành */}
                        {hasPermission('export_reports') && check.status === 'completed' && (
                          <button 
                            className="text-green-600 hover:text-green-900 bg-green-50 p-1 rounded" 
                            title="In báo cáo"
                            onClick={() => handlePrintSingleReport(check)}
                          >
                            <PrinterIcon className="h-5 w-5" />
                          </button>
                        )}
                        
                        {/* Duyệt điều chỉnh - chỉ hiện khi hoàn thành và có sai lệch */}
                        {hasPermission('approve_inventory_adjustments') && check.status === 'completed' && check.items && check.items.some(item => item.difference !== 0) && (
                          <button 
                            className="text-yellow-600 hover:text-yellow-900 bg-yellow-50 p-1 rounded" 
                            title="Duyệt điều chỉnh"
                            onClick={() => handleApproveAdjustments()}
                          >
                            <CheckIcon className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
            {filteredChecks.length === 0 && <div className="text-center py-8 text-gray-500">
                Không tìm thấy đợt kiểm kê nào phù hợp với điều kiện tìm kiếm
              </div>}
          </div>}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Hiển thị {filteredChecks.length} / {inventoryChecks.length} đợt
              kiểm kê
            </div>
            <div className="flex space-x-2">
              <button className="px-3 py-1 border border-gray-300 rounded-md text-sm bg-white">
                Trước
              </button>
              <button className="px-3 py-1 border border-indigo-500 bg-indigo-50 text-indigo-600 rounded-md text-sm">
                1
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded-md text-sm bg-white">
                Sau
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Info box */}
      <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded-md shadow-sm">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertCircleIcon className="h-5 w-5 text-blue-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Thông tin kiểm kê
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                Kiểm kê là quy trình quan trọng để đảm bảo tính chính xác của dữ
                liệu tồn kho. Các đợt kiểm kê được thực hiện định kỳ hoặc đột
                xuất.
              </p>
              <p className="mt-1">
                Khi phát hiện sai lệch, hệ thống sẽ ghi nhận và cần được phê
                duyệt điều chỉnh bởi người có thẩm quyền.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* New Inventory Check Modal */}
      {showNewCheckModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="bg-indigo-600 p-4 text-white flex justify-between items-center rounded-t-lg">
              <h2 className="text-lg font-semibold flex items-center">
                <PlusIcon className="h-5 w-5 mr-2" />
                Tạo đợt kiểm kê mới
              </h2>
              <button onClick={() => setShowNewCheckModal(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateInventoryCheck} className="p-6">
              <div className="space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Thông tin cơ bản
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="checkNumber" className="block text-sm font-medium text-gray-700 mb-1">
                        Số phiếu kiểm kê <span className="text-red-500">*</span>
                      </label>
                      <input 
                        type="text" 
                        id="checkNumber" 
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" 
                        placeholder="VD: KK20241027001" 
                        value={newCheckData.checkNumber} 
                        onChange={e => setNewCheckData({...newCheckData, checkNumber: e.target.value})} 
                        required 
                        pattern="^[A-Za-z0-9]+$"
                        title="Chỉ được nhập chữ và số"
                      />
                      <p className="text-xs text-gray-500 mt-1">Chỉ được nhập chữ và số, không có ký tự đặc biệt</p>
                    </div>
                    <div>
                      <label htmlFor="checkDescription" className="block text-sm font-medium text-gray-700 mb-1">
                        Mô tả kiểm kê <span className="text-red-500">*</span>
                      </label>
                      <textarea 
                        id="checkDescription" 
                        rows={3}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" 
                        placeholder="Nhập mô tả chi tiết về đợt kiểm kê này..." 
                        value={newCheckData.description} 
                        onChange={e => setNewCheckData({...newCheckData, description: e.target.value})} 
                        required 
                      />
                      <p className="text-xs text-gray-500 mt-1">Mô tả chi tiết sẽ giúp dễ dàng quản lý và theo dõi</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="checkDate" className="block text-sm font-medium text-gray-700 mb-1">
                          Ngày kiểm kê <span className="text-red-500">*</span>
                        </label>
                        <input 
                          type="date" 
                          id="checkDate" 
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                          value={newCheckData.checkDate} 
                          onChange={e => setNewCheckData({...newCheckData, checkDate: e.target.value})} 
                          required 
                        />
                      </div>
                      <div>
                        <label htmlFor="warehouseId" className="block text-sm font-medium text-gray-700 mb-1">
                          Chọn kho <span className="text-red-500">*</span>
                        </label>
                        <select 
                          id="warehouseId"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" 
                          value={newCheckData.warehouseId} 
                          onChange={e => setNewCheckData({...newCheckData, warehouseId: parseInt(e.target.value)})} 
                          required
                        >
                          <option value={0}>-- Chọn kho --</option>
                          {warehouses.map(warehouse => (
                            <option key={warehouse.id} value={warehouse.id}>
                              {warehouse.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Notes */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Ghi chú bổ sung
                  </h3>
                  <div>
                    <textarea 
                      rows={4} 
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" 
                      placeholder="Nhập ghi chú bổ sung cho phiếu kiểm kê (tùy chọn)..." 
                      value={newCheckData.notes} 
                      onChange={e => setNewCheckData({...newCheckData, notes: e.target.value})}
                    />
                    <p className="text-xs text-gray-500 mt-1">Ghi chú sẽ giúp lưu trữ thông tin bổ sung về đợt kiểm kê</p>
                  </div>
                </div>
                
                {/* Submit Buttons */}
                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button 
                    type="button" 
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200" 
                    onClick={() => setShowNewCheckModal(false)}
                  >
                    Hủy
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center" 
                    disabled={!newCheckData.checkNumber || !newCheckData.description || !newCheckData.warehouseId}
                  >
                    <PlusIcon className="h-5 w-5 mr-1" />
                    Tạo phiếu kiểm kê
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>}

      {/* View Inventory Check Details Modal */}
      {showDetailsModal && selectedCheck && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl my-8 max-h-[90vh] overflow-y-auto">
            <div className={`p-4 text-white flex justify-between items-center rounded-t-lg
              ${selectedCheck.status === 'completed' ? 'bg-green-600' : selectedCheck.status === 'in_progress' ? 'bg-yellow-600' : selectedCheck.status === 'cancelled' ? 'bg-red-600' : 'bg-blue-600'}`}>
              <h2 className="text-lg font-semibold flex items-center">
                <ClipboardListIcon className="h-5 w-5 mr-2" />
                {selectedCheck.description}
              </h2>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs font-semibold rounded-full bg-white
                  ${selectedCheck.status === 'completed' ? 'text-green-600' : selectedCheck.status === 'in_progress' ? 'text-yellow-600' : selectedCheck.status === 'cancelled' ? 'text-red-600' : 'text-blue-600'}`}>
                  {getStatusText(selectedCheck.status)}
                </span>
                <button onClick={() => setShowDetailsModal(false)} className="text-white hover:text-gray-200">
                  <XIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                    <InfoIcon className="h-4 w-4 mr-2 text-indigo-600" />
                    Thông tin chung
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Số phiếu kiểm kê:</span>
                      <span className="text-sm font-medium">
                        {selectedCheck.checkNumber}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Người tạo:</span>
                      <span className="text-sm font-medium">
                        {selectedCheck.createdBy}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        Ngày kiểm kê:
                      </span>
                      <span className="text-sm font-medium">
                        {new Date(selectedCheck.checkDate).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        Ngày tạo:
                      </span>
                      <span className="text-sm font-medium">
                        {new Date(selectedCheck.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    {selectedCheck.completedAt && <div className="flex justify-between">
                        <span className="text-sm text-gray-600">
                          Ngày hoàn thành:
                        </span>
                        <span className="text-sm font-medium">
                          {new Date(selectedCheck.completedAt).toLocaleDateString('vi-VN')}
                        </span>
                      </div>}
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Trạng thái:</span>
                      <span className={`text-sm font-medium px-2 py-0.5 rounded-full text-xs
                        ${getStatusBadgeColor(selectedCheck.status)}`}>
                        {getStatusText(selectedCheck.status)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                    <BarChart3Icon className="h-4 w-4 mr-2 text-indigo-600" />
                    Tiến độ và kết quả
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-600">
                        Tiến độ kiểm kê:
                      </span>
                      <div className="flex items-center mt-1">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                          <div className="bg-indigo-600 h-2.5 rounded-full" style={{
                        width: `${selectedCheck.status === 'completed' ? 100 : selectedCheck.status === 'in_progress' ? 50 : 0}%`
                      }}></div>
                        </div>
                        <span className="text-xs font-medium">
                          {selectedCheck.status === 'completed' ? 100 : selectedCheck.status === 'in_progress' ? 50 : 0}%
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        Tổng số sản phẩm:
                      </span>
                      <span className="text-sm font-medium">
                        {selectedCheck.itemCount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Kho:</span>
                      <span className="text-sm font-medium">
                        {selectedCheck.warehouseName || 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Ghi chú:</span>
                      <span className="text-sm font-medium">
                        {selectedCheck.notes || 'Không có'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                    <BoxIcon className="h-4 w-4 mr-2 text-indigo-600" />
                    Thông tin kho
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-600 block mb-1">
                        Kho:
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        {selectedCheck.warehouseName || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 block mb-1">
                        Mô tả:
                      </span>
                      <span className="text-sm text-gray-700">
                        {selectedCheck.description || 'Không có mô tả'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                    <UsersIcon className="h-4 w-4 mr-2 text-indigo-600" />
                    Thông tin tạo
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-600 block mb-1">
                        Người tạo:
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        <UserIcon className="h-3 w-3 mr-1" />
                        {selectedCheck.createdBy}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 block mb-1">
                        Ngày tạo:
                      </span>
                      <span className="text-sm text-gray-700">
                        {new Date(selectedCheck.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              {/* Notes */}
              {selectedCheck.notes && <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                    <FileTextIcon className="h-4 w-4 mr-2 text-indigo-600" />
                    Ghi chú
                  </h3>
                  <p className="text-sm text-gray-700">{selectedCheck.notes}</p>
                </div>}
              {/* Product Details */}
              {selectedCheck.items && selectedCheck.items.length > 0 && <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-6">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="font-medium text-gray-800 flex items-center">
                      <ListChecksIcon className="h-4 w-4 mr-2 text-indigo-600" />
                      Chi tiết sản phẩm kiểm kê
                    </h3>
                    <span className="text-xs text-gray-500">
                      {selectedCheck.items.length} sản phẩm
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Mã SP
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tên sản phẩm
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Vị trí
                          </th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            SL hệ thống
                          </th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            SL thực tế
                          </th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Chênh lệch
                          </th>
                          <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Trạng thái
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedCheck.items.map(item => <tr key={item.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2 whitespace-nowrap text-xs text-gray-900">
                              {item.productCode}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-xs">
                              {item.productName}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-xs text-gray-500">
                              {item.location}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-xs text-right">
                              {item.systemQuantity}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-xs text-right">
                              {item.actualQuantity}
                            </td>
                            <td className={`px-4 py-2 whitespace-nowrap text-xs text-right font-medium ${item.difference < 0 ? 'text-red-600' : item.difference > 0 ? 'text-green-600' : 'text-gray-500'}`}>
                              {item.difference > 0 ? `+${item.difference}` : item.difference}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-center">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${item.status === 'matched' ? 'bg-green-100 text-green-800' : item.status === 'mismatch' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                {item.status === 'matched' ? 'Khớp' : item.status === 'mismatch' ? 'Sai lệch' : 'Chờ kiểm'}
                              </span>
                            </td>
                          </tr>)}
                      </tbody>
                    </table>
                  </div>
                </div>}
              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button onClick={() => setShowDetailsModal(false)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
                  Đóng
                </button>
                {selectedCheck.status === 'in_progress' && hasPermission('perform_inventory_check') && <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center">
                      <ClipboardListIcon className="h-5 w-5 mr-1" />
                      Tiếp tục kiểm kê
                    </button>}
                {selectedCheck.status === 'completed' && hasPermission('export_reports') && <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center">
                      <PrinterIcon className="h-5 w-5 mr-1" />
                      In báo cáo
                    </button>}
                {selectedCheck.status === 'pending' && hasPermission('perform_inventory_check') && <button className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 flex items-center" onClick={() => handleStatusChange(selectedCheck.id, 'in_progress')}>
                      <PlayIcon className="h-5 w-5 mr-1" />
                      Bắt đầu kiểm kê
                    </button>}
                {selectedCheck.status === 'in_progress' && hasPermission('complete_inventory_check') && <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center" onClick={() => handleStatusChange(selectedCheck.id, 'completed')}>
                      <CheckIcon className="h-5 w-5 mr-1" />
                      Hoàn thành kiểm kê
                    </button>}
                {selectedCheck.status !== 'completed' && selectedCheck.status !== 'cancelled' && hasPermission('cancel_inventory_check') && <button className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 flex items-center" onClick={() => handleStatusChange(selectedCheck.id, 'cancelled')}>
                      <XIcon className="h-5 w-5 mr-1" />
                      Dừng kiểm kê
                    </button>}
              </div>
            </div>
          </div>
        </div>}
    </div>;
};
export default Inventory;