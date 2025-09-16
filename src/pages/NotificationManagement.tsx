import React, { useEffect, useState } from 'react';
import { BellIcon, PlusIcon, XCircleIcon, CheckCircleIcon, AlertCircleIcon, ClockIcon, SearchIcon, FilterIcon, RefreshCwIcon, TrashIcon, BellRingIcon, UserIcon, UsersIcon, SendIcon, EyeIcon, EyeOffIcon, AlertTriangleIcon } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
type Notification = {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  sender: string;
  createdAt: string;
  expireAt?: string;
  scope: 'all' | 'department' | 'user';
  targetUsers?: string[];
  targetDepartment?: string;
  status: 'active' | 'expired' | 'draft';
  readBy: string[];
  priority: 'low' | 'medium' | 'high';
  requiresAcknowledgment: boolean;
  acknowledgments: string[];
  attachments?: string[];
};
const NotificationManagement: React.FC = () => {
  const {
    currentUser
  } = useUser();
  const {
    hasPermission
  } = usePermission();
  // Check if user has permission to access this page
  if (!hasPermission('view_notifications')) {
    return <Navigate to="/dashboard" replace />;
  }
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [showNewNotificationModal, setShowNewNotificationModal] = useState(false);
  const [showViewNotificationModal, setShowViewNotificationModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  // Delete confirmation modal
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState<number | null>(null);
  // Get current user's department based on role
  const getCurrentUserDepartment = () => {
    if (!currentUser || !currentUser.role) return '';
    switch (currentUser.role) {
      case 'warehouse':
        return 'Kho vận';
      case 'team_leader':
        return 'Sản xuất';
      case 'sales':
        return 'Kinh doanh';
      case 'admin':
        return 'Ban điều hành';
      default:
        return '';
    }
  };
  // Load mock data
  useEffect(() => {
    // Generate mock data
    const mockNotifications: Notification[] = [{
      id: 1001,
      title: 'Bảo trì hệ thống',
      message: 'Hệ thống sẽ bảo trì vào ngày 15/07/2023 từ 22:00 đến 23:00. Vui lòng lưu lại công việc trước thời gian này.',
      type: 'warning',
      sender: 'Admin',
      createdAt: '2023-07-10T09:00:00',
      expireAt: '2023-07-16T00:00:00',
      scope: 'all',
      status: 'active',
      readBy: ['user1', 'user2', 'user3'],
      priority: 'high',
      requiresAcknowledgment: true,
      acknowledgments: ['user1', 'user2']
    }, {
      id: 1002,
      title: 'Họp phòng Kho vận',
      message: 'Thông báo họp phòng Kho vận vào 9:00 ngày 12/07/2023 tại phòng họp A.',
      type: 'info',
      sender: 'Trưởng phòng Kho vận',
      createdAt: '2023-07-08T14:30:00',
      scope: 'department',
      targetDepartment: 'Kho vận',
      status: 'active',
      readBy: ['user1'],
      priority: 'medium',
      requiresAcknowledgment: false,
      acknowledgments: []
    }, {
      id: 1003,
      title: 'Hoàn thành KPI tháng 6',
      message: 'Chúc mừng đội ngũ Kho vận đã hoàn thành vượt KPI tháng 6/2023. Thưởng sẽ được chi trả vào đợt lương tháng 7.',
      type: 'success',
      sender: 'Ban giám đốc',
      createdAt: '2023-07-05T10:00:00',
      scope: 'department',
      targetDepartment: 'Kho vận',
      status: 'active',
      readBy: ['user1', 'user2', 'user3', 'user4', 'user5'],
      priority: 'medium',
      requiresAcknowledgment: false,
      acknowledgments: []
    }, {
      id: 1004,
      title: 'Cập nhật thông tin cá nhân',
      message: 'Vui lòng cập nhật thông tin cá nhân của bạn trong hệ thống trước ngày 20/07/2023.',
      type: 'info',
      sender: 'Phòng Nhân sự',
      createdAt: '2023-07-01T08:00:00',
      expireAt: '2023-07-20T00:00:00',
      scope: 'all',
      status: 'active',
      readBy: ['user2', 'user5'],
      priority: 'low',
      requiresAcknowledgment: true,
      acknowledgments: ['user2']
    }, {
      id: 1005,
      title: 'Cảnh báo tồn kho',
      message: 'Sản phẩm NPK 16-16-8 đang ở mức tồn kho thấp (15%). Vui lòng kiểm tra và bổ sung kịp thời.',
      type: 'error',
      sender: 'Hệ thống',
      createdAt: '2023-07-11T07:30:00',
      scope: 'department',
      targetDepartment: 'Kho vận',
      status: 'active',
      readBy: [],
      priority: 'high',
      requiresAcknowledgment: true,
      acknowledgments: []
    }, {
      id: 1006,
      title: 'Họp phòng Kinh doanh',
      message: 'Thông báo họp phòng Kinh doanh vào 14:00 ngày 13/07/2023 tại phòng họp B.',
      type: 'info',
      sender: 'Trưởng phòng Kinh doanh',
      createdAt: '2023-07-09T11:00:00',
      scope: 'department',
      targetDepartment: 'Kinh doanh',
      status: 'active',
      readBy: [],
      priority: 'medium',
      requiresAcknowledgment: false,
      acknowledgments: []
    }, {
      id: 1007,
      title: 'Kế hoạch sản xuất tháng 7',
      message: 'Kế hoạch sản xuất tháng 7 đã được phê duyệt. Các tổ trưởng vui lòng xem chi tiết và triển khai.',
      type: 'info',
      sender: 'Giám đốc sản xuất',
      createdAt: '2023-07-07T09:15:00',
      scope: 'department',
      targetDepartment: 'Sản xuất',
      status: 'active',
      readBy: [],
      priority: 'high',
      requiresAcknowledgment: true,
      acknowledgments: []
    }];
    setNotifications(mockNotifications);
  }, []);
  // Filter notifications based on status, type, priority, search query, and user access
  const filteredNotifications = notifications.filter(notification => {
    // Filter by user access - only show notifications that are relevant to the current user
    if (!hasPermission('create_notifications') && !hasPermission('edit_notifications')) {
      // Regular employees can only see notifications that are:
      // 1. Targeted to all users
      // 2. Targeted to their department
      // 3. Targeted specifically to them
      const userDepartment = getCurrentUserDepartment();
      if (notification.scope === 'department' && notification.targetDepartment !== userDepartment) {
        return false;
      }
      if (notification.scope === 'user' && notification.targetUsers && !notification.targetUsers.includes(currentUser?.username || '')) {
        return false;
      }
    }
    // Filter by status
    if (filterStatus !== 'all' && notification.status !== filterStatus) {
      return false;
    }
    // Filter by type
    if (filterType !== 'all' && notification.type !== filterType) {
      return false;
    }
    // Filter by priority
    if (filterPriority !== 'all' && notification.priority !== filterPriority) {
      return false;
    }
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return notification.title.toLowerCase().includes(query) || notification.message.toLowerCase().includes(query) || notification.sender.toLowerCase().includes(query);
    }
    return true;
  });
  // Handle view notification details
  const handleViewNotification = (notification: Notification) => {
    setSelectedNotification(notification);
    setShowViewNotificationModal(true);
  };
  // Handle new notification
  const handleNewNotification = () => {
    setShowNewNotificationModal(true);
  };
  // Show delete confirmation modal
  const showDeleteConfirmation = (id: number) => {
    if (!hasPermission('delete_notifications')) {
      alert('Bạn không có quyền xóa thông báo!');
      return;
    }
    setNotificationToDelete(id);
    setShowDeleteConfirmModal(true);
  };
  // Handle delete notification
  const handleDeleteNotification = () => {
    if (notificationToDelete) {
      setNotifications(prevNotifications => prevNotifications.filter(notification => notification.id !== notificationToDelete));
      setShowDeleteConfirmModal(false);
      setNotificationToDelete(null);
      // If we were viewing this notification, close the view modal
      if (selectedNotification && selectedNotification.id === notificationToDelete) {
        setShowViewNotificationModal(false);
      }
    }
  };
  // Cancel delete
  const cancelDelete = () => {
    setShowDeleteConfirmModal(false);
    setNotificationToDelete(null);
  };
  // Handle form submission for new notification
  const handleSubmitNewNotification = (e: React.FormEvent) => {
    e.preventDefault();
    // Get form data
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const title = formData.get('title') as string;
    const type = formData.get('type') as 'info' | 'warning' | 'success' | 'error';
    const priority = formData.get('priority') as 'low' | 'medium' | 'high';
    const scope = formData.get('scope') as 'all' | 'department' | 'user';
    const message = formData.get('message') as string;
    const requiresAcknowledgment = formData.get('requireAcknowledgment') === 'on';
    const expireDate = formData.get('expireDate') as string;
    // Create new notification
    const newNotification: Notification = {
      id: Math.max(...notifications.map(n => n.id)) + 1,
      title,
      message,
      type,
      sender: currentUser?.username || 'Anonymous',
      createdAt: new Date().toISOString(),
      expireAt: expireDate ? new Date(expireDate).toISOString() : undefined,
      scope,
      targetDepartment: scope === 'department' ? formData.get('targetDepartment') as string : undefined,
      status: 'active',
      readBy: [],
      priority,
      requiresAcknowledgment,
      acknowledgments: []
    };
    // Add to notifications
    setNotifications([...notifications, newNotification]);
    // Close modal
    setShowNewNotificationModal(false);
    // Show success message
    alert('Đã tạo thông báo thành công!');
  };
  // Get notification type badge
  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'info':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <BellIcon className="w-3 h-3 mr-1" />
            Thông tin
          </span>;
      case 'warning':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <AlertCircleIcon className="w-3 h-3 mr-1" />
            Cảnh báo
          </span>;
      case 'success':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Thành công
          </span>;
      case 'error':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircleIcon className="w-3 h-3 mr-1" />
            Lỗi
          </span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            <BellIcon className="w-3 h-3 mr-1" />
            Khác
          </span>;
    }
  };
  // Get notification status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Đang hiệu lực
          </span>;
      case 'expired':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            <ClockIcon className="w-3 h-3 mr-1" />
            Đã hết hạn
          </span>;
      case 'draft':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <EyeOffIcon className="w-3 h-3 mr-1" />
            Bản nháp
          </span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Không xác định
          </span>;
    }
  };
  // Get priority badge
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            Cao
          </span>;
      case 'medium':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            Trung bình
          </span>;
      case 'low':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Thấp
          </span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Không xác định
          </span>;
    }
  };
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  return <div className="w-full px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Quản lý thông báo</h1>
        {hasPermission('create_notifications') && <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleNewNotification}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Tạo thông báo mới
          </button>}
      </div>
      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-4 border-b">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng thái:
                </label>
                <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="all">Tất cả</option>
                  <option value="active">Đang hiệu lực</option>
                  <option value="expired">Đã hết hạn</option>
                  <option value="draft">Bản nháp</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loại thông báo:
                </label>
                <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filterType} onChange={e => setFilterType(e.target.value)}>
                  <option value="all">Tất cả</option>
                  <option value="info">Thông tin</option>
                  <option value="warning">Cảnh báo</option>
                  <option value="success">Thành công</option>
                  <option value="error">Lỗi</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Độ ưu tiên:
                </label>
                <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
                  <option value="all">Tất cả</option>
                  <option value="high">Cao</option>
                  <option value="medium">Trung bình</option>
                  <option value="low">Thấp</option>
                </select>
              </div>
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tìm kiếm:
                </label>
                <div className="relative">
                  <input type="text" placeholder="Tìm kiếm tiêu đề, nội dung..." className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>
            <button className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-gray-200" onClick={() => {
            setFilterStatus('all');
            setFilterType('all');
            setFilterPriority('all');
            setSearchQuery('');
          }}>
              <RefreshCwIcon className="h-4 w-4 mr-1" />
              Làm mới
            </button>
          </div>
        </div>
      </div>
      {/* Notifications Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-lg font-medium">
            {!hasPermission('create_notifications') && !hasPermission('edit_notifications') ? 'Thông báo của tôi' : 'Danh sách thông báo'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tiêu đề
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loại
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Người gửi
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày tạo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phạm vi
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ưu tiên
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredNotifications.length > 0 ? filteredNotifications.map(notification => <tr key={notification.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {notification.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getTypeBadge(notification.type)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {notification.sender}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(notification.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {notification.scope === 'all' && 'Toàn hệ thống'}
                      {notification.scope === 'department' && `Phòng ban: ${notification.targetDepartment}`}
                      {notification.scope === 'user' && 'Người dùng cụ thể'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(notification.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getPriorityBadge(notification.priority)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleViewNotification(notification)} className="text-indigo-600 hover:text-indigo-900 mr-3">
                        Chi tiết
                      </button>
                      {hasPermission('delete_notifications') && <button onClick={() => showDeleteConfirmation(notification.id)} className="text-red-600 hover:text-red-900">
                          Xóa
                        </button>}
                    </td>
                  </tr>) : <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                    Không tìm thấy thông báo nào phù hợp với điều kiện tìm kiếm.
                  </td>
                </tr>}
            </tbody>
          </table>
        </div>
      </div>
      {/* Delete Confirmation Modal */}
      {showDeleteConfirmModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 transform transition-all animate-scaleIn">
            <div className="p-5 bg-red-50 rounded-t-lg border-b border-red-100 flex items-center">
              <div className="bg-red-100 p-2 rounded-full">
                <AlertTriangleIcon className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="ml-3 text-lg font-medium text-red-800">
                Xác nhận xóa
              </h3>
            </div>
            <div className="p-5">
              <p className="text-gray-700">
                Bạn có chắc chắn muốn xóa thông báo này? Hành động này không thể
                hoàn tác.
              </p>
              <div className="mt-6 flex justify-end space-x-3">
                <button onClick={cancelDelete} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors duration-200">
                  Hủy
                </button>
                <button onClick={handleDeleteNotification} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200 flex items-center">
                  <TrashIcon className="h-4 w-4 mr-1.5" />
                  Xóa thông báo
                </button>
              </div>
            </div>
          </div>
        </div>}
      {/* View Notification Modal */}
      {showViewNotificationModal && selectedNotification && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className={`text-white px-6 py-4 rounded-t-lg flex justify-between items-center
              ${selectedNotification.type === 'info' ? 'bg-blue-600' : selectedNotification.type === 'warning' ? 'bg-yellow-600' : selectedNotification.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
              <h2 className="text-xl font-semibold flex items-center">
                {selectedNotification.type === 'info' && <BellIcon className="h-5 w-5 mr-2" />}
                {selectedNotification.type === 'warning' && <AlertCircleIcon className="h-5 w-5 mr-2" />}
                {selectedNotification.type === 'success' && <CheckCircleIcon className="h-5 w-5 mr-2" />}
                {selectedNotification.type === 'error' && <XCircleIcon className="h-5 w-5 mr-2" />}
                {selectedNotification.title}
              </h2>
              <button onClick={() => setShowViewNotificationModal(false)} className="text-white hover:text-gray-200">
                <XCircleIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Người gửi:</p>
                  <p className="font-medium">{selectedNotification.sender}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Ngày tạo:</p>
                  <p className="font-medium">
                    {formatDate(selectedNotification.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Trạng thái:</p>
                  <div>{getStatusBadge(selectedNotification.status)}</div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Độ ưu tiên:</p>
                  <div>{getPriorityBadge(selectedNotification.priority)}</div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Phạm vi:</p>
                  <p className="font-medium">
                    {selectedNotification.scope === 'all' && 'Toàn hệ thống'}
                    {selectedNotification.scope === 'department' && `Phòng ban: ${selectedNotification.targetDepartment}`}
                    {selectedNotification.scope === 'user' && 'Người dùng cụ thể'}
                  </p>
                </div>
                {selectedNotification.expireAt && <div>
                    <p className="text-sm text-gray-500 mb-1">Hết hạn:</p>
                    <p className="font-medium">
                      {formatDate(selectedNotification.expireAt)}
                    </p>
                  </div>}
              </div>
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-1">
                  Nội dung thông báo:
                </p>
                <div className="p-3 bg-gray-50 rounded-md">
                  {selectedNotification.message}
                </div>
              </div>
              {selectedNotification.requiresAcknowledgment && <div className="mb-6">
                  <p className="text-sm text-gray-500 mb-1">Xác nhận đã đọc:</p>
                  <div className="p-3 bg-gray-50 rounded-md">
                    <p className="mb-2">
                      <span className="font-medium">Số người đã xác nhận:</span>{' '}
                      {selectedNotification.acknowledgments.length}
                    </p>
                    {selectedNotification.acknowledgments.length > 0 && <div className="flex flex-wrap gap-2">
                        {selectedNotification.acknowledgments.map((user, index) => <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <UserIcon className="h-3 w-3 mr-1" />
                              {user}
                            </span>)}
                      </div>}
                  </div>
                </div>}
              <div className="mt-6 flex justify-end space-x-3">
                <button onClick={() => setShowViewNotificationModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                  Đóng
                </button>
                {hasPermission('edit_notifications') && selectedNotification.status !== 'expired' && <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                      Chỉnh sửa
                    </button>}
                {hasPermission('delete_notifications') && <button onClick={() => {
              showDeleteConfirmation(selectedNotification.id);
              setShowViewNotificationModal(false);
            }} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
                    Xóa
                  </button>}
              </div>
            </div>
          </div>
        </div>}
      {/* New Notification Modal */}
      {showNewNotificationModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-semibold">Tạo thông báo mới</h2>
              <button onClick={() => setShowNewNotificationModal(false)} className="text-white hover:text-gray-200">
                <XCircleIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmitNewNotification}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tiêu đề thông báo:
                  </label>
                  <input type="text" name="title" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập tiêu đề thông báo..." required />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Loại thông báo:
                    </label>
                    <select name="type" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required>
                      <option value="">-- Chọn loại --</option>
                      <option value="info">Thông tin</option>
                      <option value="warning">Cảnh báo</option>
                      <option value="success">Thành công</option>
                      <option value="error">Lỗi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Độ ưu tiên:
                    </label>
                    <select name="priority" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required>
                      <option value="">-- Chọn độ ưu tiên --</option>
                      <option value="low">Thấp</option>
                      <option value="medium">Trung bình</option>
                      <option value="high">Cao</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phạm vi:
                    </label>
                    <select name="scope" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required id="notificationScope" onChange={e => {
                  // Show/hide department selection based on scope
                  const deptField = document.getElementById('departmentField');
                  if (deptField) {
                    deptField.style.display = e.target.value === 'department' ? 'block' : 'none';
                  }
                }}>
                      <option value="">-- Chọn phạm vi --</option>
                      <option value="all">Toàn hệ thống</option>
                      <option value="department">Phòng ban</option>
                      <option value="user">Người dùng cụ thể</option>
                    </select>
                  </div>
                  <div id="departmentField" style={{
                display: 'none'
              }}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Chọn phòng ban:
                    </label>
                    <select name="targetDepartment" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="">-- Chọn phòng ban --</option>
                      <option value="Kho vận">Kho vận</option>
                      <option value="Sản xuất">Sản xuất</option>
                      <option value="Kinh doanh">Kinh doanh</option>
                      <option value="IT">IT</option>
                      <option value="Nhân sự">Nhân sự</option>
                      <option value="Ban điều hành">Ban điều hành</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày hết hạn:
                    </label>
                    <input type="date" name="expireDate" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nội dung thông báo:
                  </label>
                  <textarea rows={4} name="message" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập nội dung thông báo..." required></textarea>
                </div>
                <div className="mb-4">
                  <div className="flex items-center">
                    <input type="checkbox" id="requireAcknowledgment" name="requireAcknowledgment" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" />
                    <label htmlFor="requireAcknowledgment" className="ml-2 block text-sm text-gray-900">
                      Yêu cầu xác nhận đã đọc
                    </label>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    File đính kèm (nếu có):
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                          <span>Tải tệp lên</span>
                          <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                        </label>
                        <p className="pl-1">hoặc kéo và thả</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, PDF tối đa 10MB
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                  <button type="button" onClick={() => setShowNewNotificationModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                    Hủy
                  </button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                    Tạo thông báo
                  </button>
                  <button type="button" className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600">
                    Lưu nháp
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>}
    </div>;
};
export default NotificationManagement;