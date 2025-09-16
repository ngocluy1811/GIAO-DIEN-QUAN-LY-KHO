import React, { useEffect, useState } from 'react';
import { AlertCircleIcon, AlertTriangleIcon, BellIcon, CheckCircleIcon, ChevronDownIcon, ClockIcon, FilterIcon, RefreshCwIcon, SearchIcon, SettingsIcon, TagIcon, ThermometerIcon, TruckIcon, XCircleIcon, PackageIcon, BarChart3Icon, CalendarIcon } from 'lucide-react';
// Define types
interface Alert {
  id: string;
  type: 'inventory' | 'quality' | 'machine' | 'shipment' | 'security';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  source: string;
  timestamp: string;
  status: 'active' | 'acknowledged' | 'resolved';
  assignedTo?: string;
  actionRequired?: string;
  resolvedAt?: string;
  resolvedBy?: string;
}
const Alerts: React.FC = () => {
  // State for alerts data
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // State for filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  // State for selected alert
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  // State for stats
  const [stats, setStats] = useState({
    total: 0,
    critical: 0,
    active: 0,
    resolved: 0
  });
  // Mock API call to fetch alerts data
  const fetchAlerts = async () => {
    setIsLoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    // Generate mock data
    const mockAlerts: Alert[] = [{
      id: 'ALT-2023-0001',
      type: 'inventory',
      severity: 'high',
      title: 'Kali sắp hết hàng',
      description: 'Tồn kho Kali hiện tại chỉ còn 45 tấn, dưới ngưỡng tồn kho tối thiểu 50 tấn.',
      source: 'Hệ thống quản lý kho',
      timestamp: '10/05/2023 08:30',
      status: 'active',
      actionRequired: 'Cần đặt hàng thêm ngay lập tức.'
    }, {
      id: 'ALT-2023-0002',
      type: 'machine',
      severity: 'critical',
      title: 'Máy đóng gói 2 bị lỗi',
      description: 'Máy đóng gói 2 bị dừng đột ngột. Lỗi E-104: Nhiệt độ vượt ngưỡng an toàn.',
      source: 'Hệ thống giám sát máy',
      timestamp: '10/05/2023 09:15',
      status: 'acknowledged',
      assignedTo: 'Lê Văn C',
      actionRequired: 'Kiểm tra hệ thống làm mát và cảm biến nhiệt độ.'
    }, {
      id: 'ALT-2023-0003',
      type: 'quality',
      severity: 'medium',
      title: 'Lô DAP không đạt tiêu chuẩn',
      description: 'Lô sản xuất LSX-2023-0048 không đạt tiêu chuẩn chất lượng. Hàm lượng P2O5 thấp hơn mức yêu cầu.',
      source: 'Phòng kiểm định chất lượng',
      timestamp: '09/05/2023 14:20',
      status: 'resolved',
      assignedTo: 'Trần Thị B',
      actionRequired: 'Kiểm tra lại quy trình sản xuất và điều chỉnh công thức.',
      resolvedAt: '09/05/2023 16:45',
      resolvedBy: 'Trần Thị B'
    }, {
      id: 'ALT-2023-0004',
      type: 'inventory',
      severity: 'medium',
      title: 'Lân sắp hết hàng',
      description: 'Tồn kho Lân hiện tại chỉ còn 55 tấn, dưới ngưỡng tồn kho tối thiểu 60 tấn.',
      source: 'Hệ thống quản lý kho',
      timestamp: '08/05/2023 16:30',
      status: 'active',
      actionRequired: 'Lên kế hoạch đặt hàng trong tuần tới.'
    }, {
      id: 'ALT-2023-0005',
      type: 'machine',
      severity: 'high',
      title: 'Máy trộn 3 cần bảo trì',
      description: 'Máy trộn 3 đã hoạt động 1,200 giờ kể từ lần bảo trì cuối cùng, vượt quá ngưỡng đề xuất 1,000 giờ.',
      source: 'Hệ thống giám sát máy',
      timestamp: '08/05/2023 10:45',
      status: 'active',
      actionRequired: 'Lên lịch bảo trì định kỳ trong tuần tới.'
    }, {
      id: 'ALT-2023-0006',
      type: 'shipment',
      severity: 'low',
      title: 'Đơn hàng giao chậm',
      description: 'Đơn hàng DH-2023-0089 dự kiến giao chậm 1 ngày do vấn đề vận chuyển.',
      source: 'Hệ thống quản lý vận chuyển',
      timestamp: '07/05/2023 15:20',
      status: 'resolved',
      assignedTo: 'Phạm Văn D',
      resolvedAt: '08/05/2023 10:30',
      resolvedBy: 'Phạm Văn D'
    }, {
      id: 'ALT-2023-0007',
      type: 'security',
      severity: 'medium',
      title: 'Phát hiện người không phận sự tại Kho B',
      description: 'Camera an ninh phát hiện người không phận sự tại khu vực Kho B lúc 20:45.',
      source: 'Hệ thống an ninh',
      timestamp: '06/05/2023 20:50',
      status: 'resolved',
      assignedTo: 'Nguyễn Văn A',
      resolvedAt: '06/05/2023 21:15',
      resolvedBy: 'Nguyễn Văn A'
    }, {
      id: 'ALT-2023-0008',
      type: 'quality',
      severity: 'high',
      title: 'Urê Coating có độ ẩm cao',
      description: 'Lô Urê Coating LSX-2023-0047 có độ ẩm vượt mức cho phép (>5%).',
      source: 'Phòng kiểm định chất lượng',
      timestamp: '05/05/2023 11:30',
      status: 'resolved',
      assignedTo: 'Lê Văn C',
      actionRequired: 'Kiểm tra lại quy trình sấy và điều chỉnh thời gian sấy.',
      resolvedAt: '05/05/2023 15:20',
      resolvedBy: 'Lê Văn C'
    }, {
      id: 'ALT-2023-0009',
      type: 'machine',
      severity: 'critical',
      title: 'Mất điện tại dây chuyền 1',
      description: 'Dây chuyền sản xuất 1 bị mất điện đột ngột. Hệ thống dự phòng đã kích hoạt.',
      source: 'Hệ thống điện',
      timestamp: '04/05/2023 14:25',
      status: 'resolved',
      assignedTo: 'Hoàng Văn E',
      actionRequired: 'Kiểm tra hệ thống điện và các thiết bị bảo vệ.',
      resolvedAt: '04/05/2023 15:40',
      resolvedBy: 'Hoàng Văn E'
    }, {
      id: 'ALT-2023-0010',
      type: 'inventory',
      severity: 'info',
      title: 'Nhận hàng NPK 16-16-8',
      description: 'Đã nhận 150 tấn NPK 16-16-8 từ nhà cung cấp Công ty Phân bón Cà Mau.',
      source: 'Hệ thống quản lý kho',
      timestamp: '03/05/2023 09:30',
      status: 'resolved',
      resolvedAt: '03/05/2023 10:15',
      resolvedBy: 'Nguyễn Văn A'
    }];
    // Calculate stats
    const total = mockAlerts.length;
    const critical = mockAlerts.filter(alert => alert.severity === 'critical').length;
    const active = mockAlerts.filter(alert => alert.status === 'active').length;
    const resolved = mockAlerts.filter(alert => alert.status === 'resolved').length;
    // Update state
    setAlerts(mockAlerts);
    setFilteredAlerts(mockAlerts);
    setStats({
      total,
      critical,
      active,
      resolved
    });
    setIsLoading(false);
  };
  // Filter alerts based on search query and filters
  const filterAlerts = () => {
    let filtered = [...alerts];
    // Apply search query
    if (searchQuery) {
      filtered = filtered.filter(alert => alert.title.toLowerCase().includes(searchQuery.toLowerCase()) || alert.description.toLowerCase().includes(searchQuery.toLowerCase()) || alert.id.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    // Apply type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(alert => alert.type === typeFilter);
    }
    // Apply severity filter
    if (severityFilter !== 'all') {
      filtered = filtered.filter(alert => alert.severity === severityFilter);
    }
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(alert => alert.status === statusFilter);
    }
    setFilteredAlerts(filtered);
  };
  // Handle acknowledging an alert
  const handleAcknowledgeAlert = (alertId: string) => {
    const updatedAlerts = alerts.map(alert => alert.id === alertId ? {
      ...alert,
      status: 'acknowledged' as const,
      assignedTo: 'Bạn'
    } : alert);
    setAlerts(updatedAlerts);
    setFilteredAlerts(updatedAlerts.filter(alert => matchesFilters(alert, typeFilter, severityFilter, statusFilter, searchQuery)));
  };
  // Handle resolving an alert
  const handleResolveAlert = (alertId: string) => {
    const updatedAlerts = alerts.map(alert => alert.id === alertId ? {
      ...alert,
      status: 'resolved' as const,
      resolvedAt: new Date().toLocaleDateString('vi-VN') + ' ' + new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      resolvedBy: 'Bạn'
    } : alert);
    setAlerts(updatedAlerts);
    setFilteredAlerts(updatedAlerts.filter(alert => matchesFilters(alert, typeFilter, severityFilter, statusFilter, searchQuery)));
    // If the resolved alert is currently selected, update it
    if (selectedAlert && selectedAlert.id === alertId) {
      const updatedAlert = updatedAlerts.find(a => a.id === alertId);
      if (updatedAlert) {
        setSelectedAlert(updatedAlert);
      }
    }
  };
  // Helper function to check if an alert matches all filters
  const matchesFilters = (alert: Alert, type: string, severity: string, status: string, search: string) => {
    if (type !== 'all' && alert.type !== type) return false;
    if (severity !== 'all' && alert.severity !== severity) return false;
    if (status !== 'all' && alert.status !== status) return false;
    if (search && !alert.title.toLowerCase().includes(search.toLowerCase()) && !alert.description.toLowerCase().includes(search.toLowerCase()) && !alert.id.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  };
  // Get severity icon and color
  const getSeverityDetails = (severity: string) => {
    switch (severity) {
      case 'critical':
        return {
          icon: <AlertCircleIcon className="h-5 w-5" />,
          color: 'bg-red-100 text-red-800',
          text: 'Nghiêm trọng'
        };
      case 'high':
        return {
          icon: <AlertTriangleIcon className="h-5 w-5" />,
          color: 'bg-orange-100 text-orange-800',
          text: 'Cao'
        };
      case 'medium':
        return {
          icon: <AlertTriangleIcon className="h-5 w-5" />,
          color: 'bg-yellow-100 text-yellow-800',
          text: 'Trung bình'
        };
      case 'low':
        return {
          icon: <AlertTriangleIcon className="h-5 w-5" />,
          color: 'bg-blue-100 text-blue-800',
          text: 'Thấp'
        };
      case 'info':
        return {
          icon: <BellIcon className="h-5 w-5" />,
          color: 'bg-gray-100 text-gray-800',
          text: 'Thông tin'
        };
      default:
        return {
          icon: <BellIcon className="h-5 w-5" />,
          color: 'bg-gray-100 text-gray-800',
          text: 'Không xác định'
        };
    }
  };
  // Get alert type icon and text
  const getAlertTypeDetails = (type: string) => {
    switch (type) {
      case 'inventory':
        return {
          icon: <PackageIcon className="h-5 w-5" />,
          text: 'Tồn kho'
        };
      case 'machine':
        return {
          icon: <SettingsIcon className="h-5 w-5" />,
          text: 'Máy móc'
        };
      case 'quality':
        return {
          icon: <CheckCircleIcon className="h-5 w-5" />,
          text: 'Chất lượng'
        };
      case 'shipment':
        return {
          icon: <TruckIcon className="h-5 w-5" />,
          text: 'Vận chuyển'
        };
      case 'security':
        return {
          icon: <AlertCircleIcon className="h-5 w-5" />,
          text: 'An ninh'
        };
      default:
        return {
          icon: <AlertCircleIcon className="h-5 w-5" />,
          text: 'Khác'
        };
    }
  };
  // Get status color and text
  const getStatusDetails = (status: string) => {
    switch (status) {
      case 'active':
        return {
          color: 'bg-red-100 text-red-800',
          text: 'Đang hoạt động'
        };
      case 'acknowledged':
        return {
          color: 'bg-blue-100 text-blue-800',
          text: 'Đã tiếp nhận'
        };
      case 'resolved':
        return {
          color: 'bg-green-100 text-green-800',
          text: 'Đã xử lý'
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800',
          text: 'Không xác định'
        };
    }
  };
  // Apply filters when search query or filters change
  useEffect(() => {
    filterAlerts();
  }, [searchQuery, typeFilter, severityFilter, statusFilter]);
  // Fetch data on component mount
  useEffect(() => {
    fetchAlerts();
  }, []);
  return <div className="container mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Cảnh báo hệ thống</h1>
        <div className="flex space-x-2">
          <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700" onClick={fetchAlerts}>
            <RefreshCwIcon className="h-5 w-5 mr-2" />
            Làm mới
          </button>
          <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700">
            <SettingsIcon className="h-5 w-5 mr-2" />
            Cài đặt cảnh báo
          </button>
        </div>
      </div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow flex items-center">
          <div className="p-3 bg-indigo-100 rounded-full mr-4">
            <BellIcon className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Tổng cảnh báo</p>
            <p className="text-2xl font-semibold">{stats.total}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow flex items-center">
          <div className="p-3 bg-red-100 rounded-full mr-4">
            <AlertCircleIcon className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Cảnh báo nghiêm trọng</p>
            <p className="text-2xl font-semibold">{stats.critical}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow flex items-center">
          <div className="p-3 bg-yellow-100 rounded-full mr-4">
            <AlertTriangleIcon className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Cảnh báo đang hoạt động</p>
            <p className="text-2xl font-semibold">{stats.active}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow flex items-center">
          <div className="p-3 bg-green-100 rounded-full mr-4">
            <CheckCircleIcon className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Đã xử lý</p>
            <p className="text-2xl font-semibold">{stats.resolved}</p>
          </div>
        </div>
      </div>
      {/* Filters */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                  Loại cảnh báo
                </label>
                <select id="type" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="block w-40 rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-1.5">
                  <option value="all">Tất cả</option>
                  <option value="inventory">Tồn kho</option>
                  <option value="machine">Máy móc</option>
                  <option value="quality">Chất lượng</option>
                  <option value="shipment">Vận chuyển</option>
                  <option value="security">An ninh</option>
                </select>
              </div>
              <div>
                <label htmlFor="severity" className="block text-sm font-medium text-gray-700 mb-1">
                  Mức độ nghiêm trọng
                </label>
                <select id="severity" value={severityFilter} onChange={e => setSeverityFilter(e.target.value)} className="block w-40 rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-1.5">
                  <option value="all">Tất cả</option>
                  <option value="critical">Nghiêm trọng</option>
                  <option value="high">Cao</option>
                  <option value="medium">Trung bình</option>
                  <option value="low">Thấp</option>
                  <option value="info">Thông tin</option>
                </select>
              </div>
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng thái
                </label>
                <select id="status" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="block w-40 rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm px-3 py-1.5">
                  <option value="all">Tất cả</option>
                  <option value="active">Đang hoạt động</option>
                  <option value="acknowledged">Đã tiếp nhận</option>
                  <option value="resolved">Đã xử lý</option>
                </select>
              </div>
            </div>
            <div className="relative">
              <SearchIcon className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none h-5 w-5 text-gray-400" />
              <input type="text" placeholder="Tìm kiếm cảnh báo..." className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </div>
        </div>
      </div>
      {/* Alerts List and Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-lg font-medium">Danh sách cảnh báo</h2>
            </div>
            <div className="p-6">
              {isLoading ? <div className="text-center py-12">
                  <RefreshCwIcon className="h-12 w-12 text-indigo-500 animate-spin mx-auto mb-4" />
                  <p className="text-lg text-gray-600">
                    Đang tải dữ liệu cảnh báo...
                  </p>
                </div> : <>
                  {filteredAlerts.length > 0 ? <div className="space-y-4">
                      {filteredAlerts.map(alert => {
                  const severityDetails = getSeverityDetails(alert.severity);
                  return <div key={alert.id} className={`p-4 rounded-lg border ${alert.status === 'active' ? 'border-red-200 bg-red-50' : alert.status === 'acknowledged' ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50'} cursor-pointer hover:bg-opacity-80`} onClick={() => {
                    setSelectedAlert(alert);
                    setShowAlertModal(true);
                  }}>
                            <div className="flex justify-between items-start">
                              <div className="flex items-start">
                                <div className={`p-2 rounded-full ${severityDetails.color} mr-3`}>
                                  {severityDetails.icon}
                                </div>
                                <div>
                                  <h3 className="font-medium text-gray-900">
                                    {alert.title}
                                  </h3>
                                  <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                                    {alert.description}
                                  </p>
                                  <div className="flex items-center mt-2 text-xs text-gray-500">
                                    <span className="flex items-center">
                                      {getAlertTypeDetails(alert.type).icon}
                                      <span className="ml-1">
                                        {getAlertTypeDetails(alert.type).text}
                                      </span>
                                    </span>
                                    <span className="mx-2">•</span>
                                    <span>{alert.timestamp}</span>
                                    <span className="mx-2">•</span>
                                    <span>{alert.source}</span>
                                  </div>
                                </div>
                              </div>
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusDetails(alert.status).color}`}>
                                {getStatusDetails(alert.status).text}
                              </span>
                            </div>
                            {alert.status !== 'resolved' && <div className="mt-3 flex justify-end space-x-2">
                                {alert.status === 'active' && <button className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200" onClick={e => {
                        e.stopPropagation();
                        handleAcknowledgeAlert(alert.id);
                      }}>
                                    Tiếp nhận
                                  </button>}
                                <button className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200" onClick={e => {
                        e.stopPropagation();
                        handleResolveAlert(alert.id);
                      }}>
                                  Đánh dấu đã xử lý
                                </button>
                              </div>}
                          </div>;
                })}
                    </div> : <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <BellIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-lg text-gray-600 mb-2">
                        Không tìm thấy cảnh báo nào
                      </p>
                      <p className="text-sm text-gray-500">
                        Thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác
                      </p>
                    </div>}
                </>}
            </div>
          </div>
        </div>
        {/* Alert Categories */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="p-6 border-b">
              <h2 className="text-lg font-medium">Phân loại cảnh báo</h2>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-red-100 rounded-full mr-3">
                      <AlertCircleIcon className="h-5 w-5 text-red-700" />
                    </div>
                    <div>
                      <p className="font-medium">Nghiêm trọng</p>
                      <p className="text-sm text-gray-600">
                        Cần xử lý ngay lập tức
                      </p>
                    </div>
                  </div>
                  <span className="text-lg font-semibold">
                    {alerts.filter(a => a.severity === 'critical' && a.status !== 'resolved').length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-orange-100 rounded-full mr-3">
                      <AlertTriangleIcon className="h-5 w-5 text-orange-700" />
                    </div>
                    <div>
                      <p className="font-medium">Cao</p>
                      <p className="text-sm text-gray-600">
                        Cần xử lý trong ngày
                      </p>
                    </div>
                  </div>
                  <span className="text-lg font-semibold">
                    {alerts.filter(a => a.severity === 'high' && a.status !== 'resolved').length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-yellow-100 rounded-full mr-3">
                      <AlertTriangleIcon className="h-5 w-5 text-yellow-700" />
                    </div>
                    <div>
                      <p className="font-medium">Trung bình</p>
                      <p className="text-sm text-gray-600">
                        Cần theo dõi và lập kế hoạch
                      </p>
                    </div>
                  </div>
                  <span className="text-lg font-semibold">
                    {alerts.filter(a => a.severity === 'medium' && a.status !== 'resolved').length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-full mr-3">
                      <AlertTriangleIcon className="h-5 w-5 text-blue-700" />
                    </div>
                    <div>
                      <p className="font-medium">Thấp</p>
                      <p className="text-sm text-gray-600">Cần lưu ý</p>
                    </div>
                  </div>
                  <span className="text-lg font-semibold">
                    {alerts.filter(a => a.severity === 'low' && a.status !== 'resolved').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-lg font-medium">Cảnh báo theo loại</h2>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-indigo-100 rounded-full mr-3">
                      <PackageIcon className="h-5 w-5 text-indigo-700" />
                    </div>
                    <p className="font-medium">Tồn kho</p>
                  </div>
                  <span className="text-lg font-semibold">
                    {alerts.filter(a => a.type === 'inventory' && a.status !== 'resolved').length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-indigo-100 rounded-full mr-3">
                      <SettingsIcon className="h-5 w-5 text-indigo-700" />
                    </div>
                    <p className="font-medium">Máy móc</p>
                  </div>
                  <span className="text-lg font-semibold">
                    {alerts.filter(a => a.type === 'machine' && a.status !== 'resolved').length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-indigo-100 rounded-full mr-3">
                      <CheckCircleIcon className="h-5 w-5 text-indigo-700" />
                    </div>
                    <p className="font-medium">Chất lượng</p>
                  </div>
                  <span className="text-lg font-semibold">
                    {alerts.filter(a => a.type === 'quality' && a.status !== 'resolved').length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-indigo-100 rounded-full mr-3">
                      <TruckIcon className="h-5 w-5 text-indigo-700" />
                    </div>
                    <p className="font-medium">Vận chuyển</p>
                  </div>
                  <span className="text-lg font-semibold">
                    {alerts.filter(a => a.type === 'shipment' && a.status !== 'resolved').length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-indigo-100 rounded-full mr-3">
                      <AlertCircleIcon className="h-5 w-5 text-indigo-700" />
                    </div>
                    <p className="font-medium">An ninh</p>
                  </div>
                  <span className="text-lg font-semibold">
                    {alerts.filter(a => a.type === 'security' && a.status !== 'resolved').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Alert Detail Modal */}
      {showAlertModal && selectedAlert && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className={`p-4 text-white flex justify-between items-center rounded-t-lg ${selectedAlert.severity === 'critical' ? 'bg-red-600' : selectedAlert.severity === 'high' ? 'bg-orange-600' : selectedAlert.severity === 'medium' ? 'bg-yellow-600' : selectedAlert.severity === 'low' ? 'bg-blue-600' : 'bg-gray-600'}`}>
              <h2 className="text-lg font-semibold flex items-center">
                {getSeverityDetails(selectedAlert.severity).icon}
                <span className="ml-2">{selectedAlert.title}</span>
              </h2>
              <button onClick={() => setShowAlertModal(false)} className="text-white hover:text-gray-200">
                <XCircleIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-500">Mức độ</p>
                  <p className={`font-medium ${selectedAlert.severity === 'critical' ? 'text-red-700' : selectedAlert.severity === 'high' ? 'text-orange-700' : selectedAlert.severity === 'medium' ? 'text-yellow-700' : selectedAlert.severity === 'low' ? 'text-blue-700' : 'text-gray-700'}`}>
                    {getSeverityDetails(selectedAlert.severity).text}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-500">Loại cảnh báo</p>
                  <p className="font-medium">
                    {getAlertTypeDetails(selectedAlert.type).text}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-500">Trạng thái</p>
                  <p className={`font-medium ${selectedAlert.status === 'active' ? 'text-red-700' : selectedAlert.status === 'acknowledged' ? 'text-blue-700' : 'text-green-700'}`}>
                    {getStatusDetails(selectedAlert.status).text}
                  </p>
                </div>
              </div>
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-2">Mô tả</h3>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                  {selectedAlert.description}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Chi tiết</h3>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="grid grid-cols-2 gap-2">
                      <p className="text-sm text-gray-500">Mã cảnh báo:</p>
                      <p className="text-sm font-medium">{selectedAlert.id}</p>
                      <p className="text-sm text-gray-500">Thời gian:</p>
                      <p className="text-sm font-medium">
                        {selectedAlert.timestamp}
                      </p>
                      <p className="text-sm text-gray-500">Nguồn:</p>
                      <p className="text-sm font-medium">
                        {selectedAlert.source}
                      </p>
                      {selectedAlert.assignedTo && <>
                          <p className="text-sm text-gray-500">
                            Người tiếp nhận:
                          </p>
                          <p className="text-sm font-medium">
                            {selectedAlert.assignedTo}
                          </p>
                        </>}
                      {selectedAlert.resolvedAt && <>
                          <p className="text-sm text-gray-500">
                            Thời gian xử lý:
                          </p>
                          <p className="text-sm font-medium">
                            {selectedAlert.resolvedAt}
                          </p>
                          <p className="text-sm text-gray-500">Người xử lý:</p>
                          <p className="text-sm font-medium">
                            {selectedAlert.resolvedBy}
                          </p>
                        </>}
                    </div>
                  </div>
                </div>
                {selectedAlert.actionRequired && <div>
                    <h3 className="font-medium text-gray-900 mb-2">
                      Hành động cần thực hiện
                    </h3>
                    <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                      <p className="text-sm text-yellow-800">
                        {selectedAlert.actionRequired}
                      </p>
                    </div>
                  </div>}
              </div>
              {selectedAlert.status !== 'resolved' && <div className="mt-6 flex justify-end space-x-3">
                  <button onClick={() => setShowAlertModal(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
                    Đóng
                  </button>
                  {selectedAlert.status === 'active' && <button onClick={() => {
              handleAcknowledgeAlert(selectedAlert.id);
              setShowAlertModal(false);
            }} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                      Tiếp nhận
                    </button>}
                  <button onClick={() => {
              handleResolveAlert(selectedAlert.id);
              setShowAlertModal(false);
            }} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                    Đánh dấu đã xử lý
                  </button>
                </div>}
            </div>
          </div>
        </div>}
    </div>;
};
export default Alerts;