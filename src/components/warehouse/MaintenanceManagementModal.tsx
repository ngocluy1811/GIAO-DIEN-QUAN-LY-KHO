import React, { useEffect, useState } from 'react';
import { XIcon, WrenchIcon, ClockIcon, CheckCircleIcon, AlertCircleIcon, SearchIcon, FilterIcon, CalendarIcon, UserIcon, SettingsIcon } from 'lucide-react';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';

interface MaintenanceManagementModalProps {
  onClose: () => void;
  warehouseId?: number;
}

interface MaintenanceRequest {
  id: number;
  title: string;
  description: string;
  location: string;
  maintenanceType: string;
  priority: string;
  assignedTo: string;
  scheduledDate: string;
  estimatedDuration: string;
  status: string;
  progress: number;
  notes: string;
  warehouseId: number;
  warehouseCellId: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string;
}

const MaintenanceManagementModal: React.FC<MaintenanceManagementModalProps> = ({
  onClose,
  warehouseId
}) => {
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [progressData, setProgressData] = useState({
    progress: 0,
    notes: ''
  });

  // Load maintenance requests
  useEffect(() => {
    loadMaintenanceRequests();
  }, [warehouseId]);

  const loadMaintenanceRequests = async () => {
    try {
      setLoading(true);
      const response = await apiService.get('/maintenance') as any;
      if (response.success) {
        let requests = response.data;
        
        // Filter by warehouse if specified
        if (warehouseId) {
          requests = requests.filter((req: MaintenanceRequest) => req.warehouseId === warehouseId);
        }
        
        setMaintenanceRequests(requests);
      }
    } catch (error) {
      console.error('Error loading maintenance requests:', error);
      toast.error('❌ Lỗi khi tải danh sách bảo trì', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProgress = async () => {
    if (!selectedRequest) return;
    
    try {
      const response = await apiService.put(`/maintenance/${selectedRequest.id}/progress`, {
        progress: progressData.progress,
        notes: progressData.notes,
        updatedBy: 'System'
      }) as any;

      if (response.success) {
        toast.success('✅ Cập nhật tiến độ thành công!', {
          description: `Tiến độ: ${progressData.progress}%`,
          duration: 4000,
        });
        
        setShowProgressModal(false);
        setProgressData({ progress: 0, notes: '' });
        loadMaintenanceRequests();
      }
    } catch (error) {
      console.error('Error updating progress:', error);
      toast.error('❌ Có lỗi xảy ra khi cập nhật tiến độ!', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    }
  };

  const handleCompleteMaintenance = async () => {
    if (!selectedRequest) return;
    
    try {
      const response = await apiService.put(`/maintenance/${selectedRequest.id}/complete`, {
        notes: progressData.notes,
        completedBy: 'System'
      }) as any;

      if (response.success) {
        toast.success('✅ Hoàn thành bảo trì thành công!', {
          description: `Yêu cầu: ${selectedRequest.title}`,
          duration: 4000,
        });
        
        setShowProgressModal(false);
        setProgressData({ progress: 0, notes: '' });
        loadMaintenanceRequests();
      }
    } catch (error) {
      console.error('Error completing maintenance:', error);
      toast.error('❌ Có lỗi xảy ra khi hoàn thành bảo trì!', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-amber-100 text-amber-800';
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Hoàn thành';
      case 'in_progress':
        return 'Đang thực hiện';
      case 'pending':
        return 'Chờ xử lý';
      default:
        return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'Khẩn cấp';
      case 'high':
        return 'Cao';
      case 'medium':
        return 'Trung bình';
      case 'low':
        return 'Thấp';
      default:
        return priority;
    }
  };

  // Filter requests
  const filteredRequests = maintenanceRequests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         request.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         request.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gray-500 text-white p-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <SettingsIcon className="h-6 w-6" />
            <h2 className="text-xl font-semibold">Quản lý bảo trì</h2>
          </div>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tìm kiếm</label>
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Tìm kiếm theo tiêu đề, mô tả..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Tất cả</option>
                <option value="pending">Chờ xử lý</option>
                <option value="in_progress">Đang thực hiện</option>
                <option value="completed">Hoàn thành</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ưu tiên</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="all">Tất cả</option>
                <option value="urgent">Khẩn cấp</option>
                <option value="high">Cao</option>
                <option value="medium">Trung bình</option>
                <option value="low">Thấp</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={loadMaintenanceRequests}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center justify-center"
              >
                <ClockIcon className="h-4 w-4 mr-2" />
                Làm mới
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <WrenchIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Không có yêu cầu bảo trì nào</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request) => (
                <div key={request.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 text-lg">{request.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{request.description}</p>
                    </div>
                    <div className="flex space-x-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(request.status)}`}>
                        {getStatusText(request.status)}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(request.priority)}`}>
                        {getPriorityText(request.priority)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                    <div className="flex items-center">
                      <WrenchIcon className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{request.maintenanceType}</span>
                    </div>
                    <div className="flex items-center">
                      <UserIcon className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{request.assignedTo}</span>
                    </div>
                    <div className="flex items-center">
                      <CalendarIcon className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{new Date(request.scheduledDate).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div className="flex items-center">
                      <ClockIcon className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{request.progress}%</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500">
                      <span>Vị trí: {request.location}</span>
                      <span className="ml-4">Tạo bởi: {request.createdBy}</span>
                    </div>
                    <div className="flex space-x-2">
                      {(request.status === 'pending' || request.status === 'in_progress') && (
                        <button
                          onClick={() => {
                            setSelectedRequest(request);
                            setProgressData({ progress: request.progress, notes: '' });
                            setShowProgressModal(true);
                          }}
                          className="px-3 py-1 bg-amber-500 text-white text-sm rounded hover:bg-amber-600"
                        >
                          Cập nhật tiến độ
                        </button>
                      )}
                      {request.status === 'in_progress' && (
                        <button
                          onClick={() => {
                            setSelectedRequest(request);
                            setProgressData({ progress: 100, notes: '' });
                            handleCompleteMaintenance();
                          }}
                          className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
                        >
                          Hoàn thành
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Progress Update Modal */}
      {showProgressModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-amber-500 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                Cập nhật tiến độ bảo trì
              </h2>
              <button onClick={() => setShowProgressModal(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Yêu cầu:</strong> {selectedRequest.title}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Tiến độ hiện tại:</strong> {selectedRequest.progress}%
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tiến độ mới (%)
                  </label>
                  <input 
                    type="number" 
                    min="0" 
                    max="100" 
                    className="w-full border border-gray-300 rounded-md px-3 py-2" 
                    value={progressData.progress} 
                    onChange={e => setProgressData({
                      ...progressData,
                      progress: parseInt(e.target.value) || 0
                    })} 
                    placeholder="Nhập tiến độ (0-100)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ghi chú
                  </label>
                  <textarea 
                    className="w-full border border-gray-300 rounded-md px-3 py-2 h-20" 
                    value={progressData.notes} 
                    onChange={e => setProgressData({
                      ...progressData,
                      notes: e.target.value
                    })} 
                    placeholder="Ghi chú về tiến độ bảo trì..."
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={() => setShowProgressModal(false)}>
                  Hủy
                </button>
                <button className="px-4 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-600" onClick={handleUpdateProgress}>
                  Cập nhật
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenanceManagementModal;
