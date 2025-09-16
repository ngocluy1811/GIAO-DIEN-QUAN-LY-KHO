import React, { useEffect, useState } from 'react';
import { ClipboardListIcon, SearchIcon, FilterIcon, PlusIcon, CheckCircleIcon, XCircleIcon, CalendarIcon, UserIcon, RefreshCwIcon, ClockIcon, PrinterIcon, DownloadIcon, CheckIcon, XIcon, AlertCircleIcon, BoxIcon, BarChart3Icon, ArrowRightIcon, ListChecksIcon, UsersIcon, FileTextIcon, InfoIcon } from 'lucide-react';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
type InventoryCheck = {
  id: string;
  name: string;
  startDate: string;
  endDate: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  createdBy: string;
  assignedTo: string[];
  totalItems: number;
  checkedItems: number;
  discrepancies: number;
  notes: string | null;
  locations?: string[];
  categories?: string[];
  products?: {
    id: string;
    name: string;
    sku: string;
    expectedQty: number;
    actualQty: number;
    discrepancy: number;
    location: string;
  }[];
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
  // State for new inventory check form
  const [newCheckName, setNewCheckName] = useState('');
  const [newCheckLocations, setNewCheckLocations] = useState<string[]>([]);
  const [newCheckCategories, setNewCheckCategories] = useState<string[]>([]);
  const [newCheckAssignees, setNewCheckAssignees] = useState<string[]>([]);
  const [newCheckNotes, setNewCheckNotes] = useState('');
  // Mock inventory check data
  useEffect(() => {
    // Simulate API call to fetch inventory checks
    setTimeout(() => {
      const mockChecks: InventoryCheck[] = [{
        id: 'IC-2023-001',
        name: 'Kiểm kê tháng 5/2023',
        startDate: '10/05/2023',
        endDate: '12/05/2023',
        status: 'completed',
        createdBy: 'Nguyễn Văn Quản Lý',
        assignedTo: ['Trần Thị A', 'Lê Văn B', 'Phạm Văn C'],
        totalItems: 120,
        checkedItems: 120,
        discrepancies: 8,
        notes: 'Hoàn thành kiểm kê đúng hạn, phát hiện 8 sai lệch đã điều chỉnh.',
        locations: ['Kho A', 'Kho B'],
        categories: ['Phân bón', 'Hạt giống', 'Thuốc BVTV'],
        products: [{
          id: 'P001',
          name: 'Phân NPK 16-16-8',
          sku: 'NPK-16168',
          expectedQty: 250,
          actualQty: 248,
          discrepancy: -2,
          location: 'Kho A'
        }, {
          id: 'P002',
          name: 'Phân Urê',
          sku: 'URE-46',
          expectedQty: 150,
          actualQty: 145,
          discrepancy: -5,
          location: 'Kho B'
        }, {
          id: 'P003',
          name: 'Thuốc trừ sâu Abamectin',
          sku: 'ABAM-18EC',
          expectedQty: 80,
          actualQty: 79,
          discrepancy: -1,
          location: 'Kho A'
        }]
      }, {
        id: 'IC-2023-002',
        name: 'Kiểm kê kho A - Phân bón',
        startDate: '15/05/2023',
        endDate: null,
        status: 'in_progress',
        createdBy: 'Nguyễn Văn Quản Lý',
        assignedTo: ['Trần Thị A', 'Hoàng Văn D'],
        totalItems: 85,
        checkedItems: 42,
        discrepancies: 3,
        notes: 'Đang tiến hành kiểm kê kho A, tập trung vào các sản phẩm phân bón.',
        locations: ['Kho A'],
        categories: ['Phân bón'],
        products: [{
          id: 'P001',
          name: 'Phân NPK 16-16-8',
          sku: 'NPK-16168',
          expectedQty: 250,
          actualQty: 248,
          discrepancy: -2,
          location: 'Kho A'
        }, {
          id: 'P004',
          name: 'Phân DAP',
          sku: 'DAP-1864',
          expectedQty: 120,
          actualQty: 121,
          discrepancy: 1,
          location: 'Kho A'
        }]
      }, {
        id: 'IC-2023-003',
        name: 'Kiểm kê đột xuất - Urê',
        startDate: '18/05/2023',
        endDate: null,
        status: 'pending',
        createdBy: 'Lê Thị Giám Đốc',
        assignedTo: ['Phạm Văn C', 'Nguyễn Thị E'],
        totalItems: 35,
        checkedItems: 0,
        discrepancies: 0,
        notes: 'Kiểm kê đột xuất theo yêu cầu của giám đốc, tập trung vào sản phẩm Urê.',
        locations: ['Kho A', 'Kho B', 'Kho C'],
        categories: ['Phân bón'],
        products: []
      }, {
        id: 'IC-2023-004',
        name: 'Kiểm kê quý I/2023',
        startDate: '30/03/2023',
        endDate: '05/04/2023',
        status: 'completed',
        createdBy: 'Nguyễn Văn Quản Lý',
        assignedTo: ['Trần Thị A', 'Lê Văn B', 'Phạm Văn C', 'Hoàng Văn D'],
        totalItems: 150,
        checkedItems: 150,
        discrepancies: 12,
        notes: 'Kiểm kê định kỳ quý I. Phát hiện một số sai lệch lớn ở kho B cần điều chỉnh.',
        locations: ['Kho A', 'Kho B', 'Kho C'],
        categories: ['Phân bón', 'Hạt giống', 'Thuốc BVTV', 'Dụng cụ'],
        products: [{
          id: 'P002',
          name: 'Phân Urê',
          sku: 'URE-46',
          expectedQty: 150,
          actualQty: 140,
          discrepancy: -10,
          location: 'Kho B'
        }, {
          id: 'P005',
          name: 'Hạt giống lúa',
          sku: 'HG-LUA-ST25',
          expectedQty: 50,
          actualQty: 48,
          discrepancy: -2,
          location: 'Kho C'
        }]
      }, {
        id: 'IC-2023-005',
        name: 'Kiểm kê kho C - Hóa chất',
        startDate: '05/04/2023',
        endDate: '06/04/2023',
        status: 'cancelled',
        createdBy: 'Lê Thị Giám Đốc',
        assignedTo: ['Nguyễn Thị E', 'Lê Văn B'],
        totalItems: 45,
        checkedItems: 10,
        discrepancies: 0,
        notes: 'Hủy do có sự cố kỹ thuật tại kho C. Sẽ lên lịch lại sau.',
        locations: ['Kho C'],
        categories: ['Hóa chất'],
        products: []
      }];
      setInventoryChecks(mockChecks);
      setFilteredChecks(mockChecks);
      setIsLoading(false);
    }, 1000);
  }, []);
  // Filter inventory checks based on search query and status
  useEffect(() => {
    const filtered = inventoryChecks.filter(check => {
      // Apply search filter
      if (searchQuery && !check.name.toLowerCase().includes(searchQuery.toLowerCase()) && !check.id.toLowerCase().includes(searchQuery.toLowerCase())) {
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
    setIsLoading(true);
    toast.info('Đang tải lại dữ liệu kiểm kê...');
    // Simulate API call to refresh data
    setTimeout(() => {
      setIsLoading(false);
      toast.success('Đã tải lại dữ liệu kiểm kê thành công');
    }, 1000);
  };
  // Handle new inventory check
  const handleNewCheck = () => {
    setShowNewCheckModal(true);
  };
  // Handle view details
  const handleViewDetails = (check: InventoryCheck) => {
    setSelectedCheck(check);
    setShowDetailsModal(true);
  };
  // Handle create new inventory check
  const handleCreateInventoryCheck = (e: React.FormEvent) => {
    e.preventDefault();
    // Create new check
    const newCheck: InventoryCheck = {
      id: `IC-${new Date().getFullYear()}-${(inventoryChecks.length + 1).toString().padStart(3, '0')}`,
      name: newCheckName,
      startDate: new Date().toLocaleDateString('vi-VN'),
      endDate: null,
      status: 'pending',
      createdBy: 'Người dùng hiện tại',
      assignedTo: newCheckAssignees,
      totalItems: 0,
      checkedItems: 0,
      discrepancies: 0,
      notes: newCheckNotes,
      locations: newCheckLocations,
      categories: newCheckCategories,
      products: []
    };
    // Add to inventory checks
    setInventoryChecks([...inventoryChecks, newCheck]);
    setFilteredChecks([...filteredChecks, newCheck]);
    // Reset form and close modal
    setNewCheckName('');
    setNewCheckLocations([]);
    setNewCheckCategories([]);
    setNewCheckAssignees([]);
    setNewCheckNotes('');
    setShowNewCheckModal(false);
    toast.success('Đã tạo đợt kiểm kê mới thành công!');
  };
  // Toggle location selection
  const toggleLocation = (location: string) => {
    if (newCheckLocations.includes(location)) {
      setNewCheckLocations(newCheckLocations.filter(loc => loc !== location));
    } else {
      setNewCheckLocations([...newCheckLocations, location]);
    }
  };
  // Toggle category selection
  const toggleCategory = (category: string) => {
    if (newCheckCategories.includes(category)) {
      setNewCheckCategories(newCheckCategories.filter(cat => cat !== category));
    } else {
      setNewCheckCategories([...newCheckCategories, category]);
    }
  };
  // Toggle assignee selection
  const toggleAssignee = (assignee: string) => {
    if (newCheckAssignees.includes(assignee)) {
      setNewCheckAssignees(newCheckAssignees.filter(a => a !== assignee));
    } else {
      setNewCheckAssignees([...newCheckAssignees, assignee]);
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
            {hasPermission('export_reports') && <button className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-green-700 transition-colors">
                <DownloadIcon className="h-5 w-5 mr-1" />
                Xuất báo cáo
              </button>}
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
                      {check.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {check.name}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center">
                        <UserIcon className="h-3 w-3 mr-1" />
                        {check.createdBy}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1 text-gray-400" />
                        <span>Bắt đầu: {check.startDate}</span>
                      </div>
                      {check.endDate && <div className="flex items-center mt-1 text-xs">
                          <CalendarIcon className="h-3 w-3 mr-1 text-gray-400" />
                          <span>Kết thúc: {check.endDate}</span>
                        </div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-24 bg-gray-200 rounded-full h-2.5 mr-2">
                          <div className="bg-indigo-600 h-2.5 rounded-full" style={{
                      width: `${check.totalItems > 0 ? check.checkedItems / check.totalItems * 100 : 0}%`
                    }}></div>
                        </div>
                        <span className="text-xs font-medium">
                          {check.totalItems > 0 ? Math.round(check.checkedItems / check.totalItems * 100) : 0}
                          %
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {check.checkedItems}/{check.totalItems} sản phẩm
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(check.status)}`}>
                        {getStatusText(check.status)}
                      </span>
                      {check.discrepancies > 0 && <div className="text-xs text-red-500 mt-1 flex items-center">
                          <AlertCircleIcon className="h-3 w-3 mr-1" />
                          {check.discrepancies} sai lệch
                        </div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {hasPermission('perform_inventory_check') && check.status === 'in_progress' && <button className="text-blue-600 hover:text-blue-900 bg-blue-50 p-1 rounded" title="Tiếp tục kiểm kê">
                              <ClipboardListIcon className="h-5 w-5" />
                            </button>}
                        {hasPermission('view_inventory_check_history') && <button className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 p-1 rounded" title="Xem chi tiết" onClick={() => handleViewDetails(check)}>
                            <SearchIcon className="h-5 w-5" />
                          </button>}
                        {hasPermission('export_reports') && check.status === 'completed' && <button className="text-green-600 hover:text-green-900 bg-green-50 p-1 rounded" title="In báo cáo">
                              <PrinterIcon className="h-5 w-5" />
                            </button>}
                        {hasPermission('approve_inventory_adjustments') && check.status === 'completed' && check.discrepancies > 0 && <button className="text-yellow-600 hover:text-yellow-900 bg-yellow-50 p-1 rounded" title="Duyệt điều chỉnh">
                              <CheckIcon className="h-5 w-5" />
                            </button>}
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
                      <label htmlFor="checkName" className="block text-sm font-medium text-gray-700 mb-1">
                        Tên đợt kiểm kê <span className="text-red-500">*</span>
                      </label>
                      <input type="text" id="checkName" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập tên đợt kiểm kê" value={newCheckName} onChange={e => setNewCheckName(e.target.value)} required />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="checkStartDate" className="block text-sm font-medium text-gray-700 mb-1">
                          Ngày bắt đầu <span className="text-red-500">*</span>
                        </label>
                        <input type="date" id="checkStartDate" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" defaultValue={new Date().toISOString().split('T')[0]} required />
                      </div>
                      <div>
                        <label htmlFor="checkEndDate" className="block text-sm font-medium text-gray-700 mb-1">
                          Ngày kết thúc dự kiến
                        </label>
                        <input type="date" id="checkEndDate" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                    </div>
                  </div>
                </div>
                {/* Scope Selection */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Phạm vi kiểm kê
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Chọn kho <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {['Kho A', 'Kho B', 'Kho C', 'Kho D'].map(location => <label key={location} className="flex items-center p-3 border rounded-md cursor-pointer hover:bg-gray-50">
                              <input type="checkbox" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={newCheckLocations.includes(location)} onChange={() => toggleLocation(location)} />
                              <span className="ml-2 text-sm text-gray-700">
                                {location}
                              </span>
                            </label>)}
                      </div>
                      {newCheckLocations.length === 0 && <p className="text-xs text-red-500 mt-1">
                          Vui lòng chọn ít nhất một kho
                        </p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Danh mục sản phẩm
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {['Phân bón', 'Hạt giống', 'Thuốc BVTV', 'Dụng cụ', 'Hóa chất'].map(category => <label key={category} className="flex items-center p-3 border rounded-md cursor-pointer hover:bg-gray-50">
                            <input type="checkbox" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={newCheckCategories.includes(category)} onChange={() => toggleCategory(category)} />
                            <span className="ml-2 text-sm text-gray-700">
                              {category}
                            </span>
                          </label>)}
                      </div>
                    </div>
                  </div>
                </div>
                {/* Assignees */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Người thực hiện
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Chọn nhân viên thực hiện{' '}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {['Trần Thị A', 'Lê Văn B', 'Phạm Văn C', 'Hoàng Văn D', 'Nguyễn Thị E'].map(assignee => <label key={assignee} className="flex items-center p-3 border rounded-md cursor-pointer hover:bg-gray-50">
                            <input type="checkbox" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={newCheckAssignees.includes(assignee)} onChange={() => toggleAssignee(assignee)} />
                            <span className="ml-2 text-sm text-gray-700">
                              {assignee}
                            </span>
                          </label>)}
                      </div>
                      {newCheckAssignees.length === 0 && <p className="text-xs text-red-500 mt-1">
                          Vui lòng chọn ít nhất một nhân viên
                        </p>}
                    </div>
                  </div>
                </div>
                {/* Notes */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Ghi chú
                  </h3>
                  <div>
                    <textarea rows={3} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập ghi chú cho đợt kiểm kê (nếu có)" value={newCheckNotes} onChange={e => setNewCheckNotes(e.target.value)}></textarea>
                  </div>
                </div>
                {/* Submit Buttons */}
                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button type="button" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200" onClick={() => setShowNewCheckModal(false)}>
                    Hủy
                  </button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center" disabled={newCheckName === '' || newCheckLocations.length === 0 || newCheckAssignees.length === 0}>
                    <PlusIcon className="h-5 w-5 mr-1" />
                    Tạo đợt kiểm kê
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
                {selectedCheck.name}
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
                      <span className="text-sm text-gray-600">Mã kiểm kê:</span>
                      <span className="text-sm font-medium">
                        {selectedCheck.id}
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
                        Ngày bắt đầu:
                      </span>
                      <span className="text-sm font-medium">
                        {selectedCheck.startDate}
                      </span>
                    </div>
                    {selectedCheck.endDate && <div className="flex justify-between">
                        <span className="text-sm text-gray-600">
                          Ngày kết thúc:
                        </span>
                        <span className="text-sm font-medium">
                          {selectedCheck.endDate}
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
                        width: `${selectedCheck.totalItems > 0 ? selectedCheck.checkedItems / selectedCheck.totalItems * 100 : 0}%`
                      }}></div>
                        </div>
                        <span className="text-xs font-medium">
                          {selectedCheck.totalItems > 0 ? Math.round(selectedCheck.checkedItems / selectedCheck.totalItems * 100) : 0}
                          %
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">
                        Tổng số sản phẩm:
                      </span>
                      <span className="text-sm font-medium">
                        {selectedCheck.totalItems}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Đã kiểm kê:</span>
                      <span className="text-sm font-medium">
                        {selectedCheck.checkedItems}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Sai lệch:</span>
                      <span className={`text-sm font-medium ${selectedCheck.discrepancies > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                        {selectedCheck.discrepancies}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                    <BoxIcon className="h-4 w-4 mr-2 text-indigo-600" />
                    Phạm vi kiểm kê
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-600 block mb-1">
                        Kho:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {selectedCheck.locations?.map((location, index) => <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            {location}
                          </span>)}
                        {!selectedCheck.locations?.length && <span className="text-sm text-gray-500">
                            Chưa có thông tin
                          </span>}
                      </div>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 block mb-1">
                        Danh mục:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {selectedCheck.categories?.map((category, index) => <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                            {category}
                          </span>)}
                        {!selectedCheck.categories?.length && <span className="text-sm text-gray-500">
                            Chưa có thông tin
                          </span>}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                    <UsersIcon className="h-4 w-4 mr-2 text-indigo-600" />
                    Người thực hiện
                  </h3>
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1">
                      {selectedCheck.assignedTo.map((assignee, index) => <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                          <UserIcon className="h-3 w-3 mr-1" />
                          {assignee}
                        </span>)}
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
              {selectedCheck.products && selectedCheck.products.length > 0 && <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-6">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="font-medium text-gray-800 flex items-center">
                      <ListChecksIcon className="h-4 w-4 mr-2 text-indigo-600" />
                      Chi tiết sản phẩm kiểm kê
                    </h3>
                    <span className="text-xs text-gray-500">
                      {selectedCheck.products.length} sản phẩm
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
                            SL dự kiến
                          </th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            SL thực tế
                          </th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Chênh lệch
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedCheck.products.map(product => <tr key={product.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2 whitespace-nowrap text-xs text-gray-900">
                              {product.sku}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-xs">
                              {product.name}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-xs text-gray-500">
                              {product.location}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-xs text-right">
                              {product.expectedQty}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-xs text-right">
                              {product.actualQty}
                            </td>
                            <td className={`px-4 py-2 whitespace-nowrap text-xs text-right font-medium ${product.discrepancy < 0 ? 'text-red-600' : product.discrepancy > 0 ? 'text-green-600' : 'text-gray-500'}`}>
                              {product.discrepancy > 0 ? `+${product.discrepancy}` : product.discrepancy}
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
                {selectedCheck.status === 'completed' && selectedCheck.discrepancies > 0 && hasPermission('approve_inventory_adjustments') && <button className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 flex items-center">
                      <CheckIcon className="h-5 w-5 mr-1" />
                      Duyệt điều chỉnh
                    </button>}
              </div>
            </div>
          </div>
        </div>}
    </div>;
};
export default Inventory;