import React, { useEffect, useState } from 'react';
import { FaExclamationTriangle, FaFilter, FaSearch, FaCheck, FaTimes, FaEye, FaEyeSlash } from 'react-icons/fa';
import AlertService, { Alert, AlertStats, ResolveAlertRequest } from '../services/AlertService';
import { toast } from 'react-toastify';

const AlertManagement: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<AlertStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  // Resolve form state
  const [resolveForm, setResolveForm] = useState<ResolveAlertRequest>({
    alertId: '',
    alertType: '',
    resolvedBy: '',
    resolution: ''
  });

  useEffect(() => {
    loadAlerts();
    loadStats();
  }, []);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const data = await AlertService.getAllAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('Error loading alerts:', error);
      toast.error('Lỗi khi tải danh sách cảnh báo');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await AlertService.getAlertStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleResolveAlert = async () => {
    try {
      if (!resolveForm.resolution.trim()) {
        toast.error('Vui lòng nhập cách giải quyết');
        return;
      }

      await AlertService.resolveAlert(resolveForm);
      toast.success('Đã giải quyết cảnh báo thành công');
      setShowResolveModal(false);
      setResolveForm({ alertId: '', alertType: '', resolvedBy: '', resolution: '' });
      loadAlerts();
      loadStats();
    } catch (error) {
      console.error('Error resolving alert:', error);
      toast.error('Lỗi khi giải quyết cảnh báo');
    }
  };

  const openResolveModal = (alert: Alert) => {
    setSelectedAlert(alert);
    setResolveForm({
      alertId: alert.id,
      alertType: alert.type,
      resolvedBy: 'Current User', // You can get this from auth context
      resolution: ''
    });
    setShowResolveModal(true);
  };

  // Filter alerts
  const filteredAlerts = alerts.filter(alert => {
    const matchesType = filterType === 'all' || alert.type === filterType;
    const matchesPriority = filterPriority === 'all' || alert.priority === filterPriority;
    const matchesSearch = searchTerm === '' || 
      alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesType && matchesPriority && matchesSearch;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'LowStock': return '📦';
      case 'Expiry': return '⏰';
      case 'Expired': return '❌';
      case 'Maintenance': return '🔧';
      case 'InventoryCheck': return '📋';
      default: return '⚠️';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'LowStock': return 'text-red-600';
      case 'Expiry': return 'text-yellow-600';
      case 'Expired': return 'text-red-600';
      case 'Maintenance': return 'text-blue-600';
      case 'InventoryCheck': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return <div className="text-center py-8">Đang tải...</div>;
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center">
          <FaExclamationTriangle className="mr-3 text-red-500" />
          Quản lý cảnh báo
        </h1>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Tổng cảnh báo</h3>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Nghiêm trọng</h3>
            <p className="text-2xl font-bold text-red-600">{stats.critical}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Cao</h3>
            <p className="text-2xl font-bold text-orange-600">{stats.high}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Trung bình</h3>
            <p className="text-2xl font-bold text-yellow-600">{stats.medium}</p>
          </div>
        </div>
      )}

      {/* Detailed Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Tồn kho thấp</h3>
            <p className="text-xl font-bold text-red-600">{stats.lowStock}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Sắp hết hạn</h3>
            <p className="text-xl font-bold text-yellow-600">{stats.expiry}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Đã hết hạn</h3>
            <p className="text-xl font-bold text-red-600">{stats.expired}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Bảo trì</h3>
            <p className="text-xl font-bold text-blue-600">{stats.maintenance}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-sm font-medium text-gray-500">Kiểm kê</h3>
            <p className="text-xl font-bold text-purple-600">{stats.inventoryCheck}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tìm kiếm</label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm kiếm cảnh báo..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tất cả</option>
              <option value="LowStock">Tồn kho thấp</option>
              <option value="Expiry">Sắp hết hạn</option>
              <option value="Expired">Đã hết hạn</option>
              <option value="Maintenance">Bảo trì</option>
              <option value="InventoryCheck">Kiểm kê</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ưu tiên</label>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tất cả</option>
              <option value="critical">Nghiêm trọng</option>
              <option value="high">Cao</option>
              <option value="medium">Trung bình</option>
              <option value="low">Thấp</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cảnh báo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loại
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ưu tiên
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Chi tiết
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thời gian
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAlerts.map((alert) => (
                <tr key={alert.id} className={alert.isResolved ? 'bg-gray-50' : 'bg-white'}>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <span className="text-2xl mr-3">{getTypeIcon(alert.type)}</span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{alert.title}</div>
                        <div className="text-sm text-gray-500 mt-1">{alert.message}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-medium ${getTypeColor(alert.type)}`}>
                      {alert.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(alert.priority)}`}>
                      {alert.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {alert.productName && (
                      <div>Sản phẩm: {alert.productName}</div>
                    )}
                    {alert.currentStock !== undefined && (
                      <div>Tồn kho: {alert.currentStock} {alert.unit}</div>
                    )}
                    {alert.expiryDate && (
                      <div>Hết hạn: {new Date(alert.expiryDate).toLocaleDateString()}</div>
                    )}
                    {alert.daysUntilExpiry !== undefined && (
                      <div>Còn {alert.daysUntilExpiry} ngày</div>
                    )}
                    {alert.daysOverdue !== undefined && (
                      <div>Quá hạn {alert.daysOverdue} ngày</div>
                    )}
                    {alert.cellName && (
                      <div>Khu vực: {alert.cellName}</div>
                    )}
                    {alert.warehouseName && (
                      <div>Kho: {alert.warehouseName}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(alert.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      {!alert.isResolved && (
                        <button
                          onClick={() => openResolveModal(alert)}
                          className="text-green-600 hover:text-green-800"
                          title="Giải quyết cảnh báo"
                        >
                          <FaCheck />
                        </button>
                      )}
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        alert.isResolved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {alert.isResolved ? 'Đã giải quyết' : 'Chưa giải quyết'}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resolve Alert Modal */}
      {showResolveModal && selectedAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Giải quyết cảnh báo</h2>
            
            <div className="mb-4">
              <h3 className="font-medium text-gray-900">{selectedAlert.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{selectedAlert.message}</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Người giải quyết</label>
                <input
                  type="text"
                  value={resolveForm.resolvedBy}
                  onChange={(e) => setResolveForm({ ...resolveForm, resolvedBy: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập tên người giải quyết"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cách giải quyết</label>
                <textarea
                  value={resolveForm.resolution}
                  onChange={(e) => setResolveForm({ ...resolveForm, resolution: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Mô tả cách giải quyết cảnh báo"
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowResolveModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                onClick={handleResolveAlert}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
              >
                Giải quyết
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertManagement;
