import React, { useEffect, useState } from 'react';
import { XIcon, BellIcon, CheckIcon, TrashIcon, AlertCircleIcon, CheckCircleIcon, ClockIcon, FilterIcon, Search, BellOffIcon, SettingsIcon, RefreshCwIcon } from 'lucide-react';
import { toast } from 'sonner';
interface NotificationManagementModalProps {
  onClose: () => void;
}
const NotificationManagementModal: React.FC<NotificationManagementModalProps> = ({
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'settings'>('all');
  const [notifications, setNotifications] = useState<Array<{
    id: number;
    title: string;
    message: string;
    time: string;
    read: boolean;
    type: 'warning' | 'info' | 'success' | 'error';
  }>>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'warning' | 'info' | 'success' | 'error'>('all');
  // Notification settings
  const [emailFrequency, setEmailFrequency] = useState('immediate');
  const [notificationSound, setNotificationSound] = useState(true);
  const [desktopNotifications, setDesktopNotifications] = useState(true);
  const [autoMarkRead, setAutoMarkRead] = useState(false);
  // Load mock notifications
  useEffect(() => {
    // In a real app, this would be an API call
    const mockNotifications = [{
      id: 1,
      title: 'Cảnh báo tồn kho',
      message: 'Sản phẩm A sắp hết hàng. Hiện chỉ còn 5 đơn vị trong kho.',
      time: '10 phút trước',
      read: false,
      type: 'warning' as const
    }, {
      id: 2,
      title: 'Đơn hàng mới',
      message: 'Đơn hàng #12345 vừa được tạo bởi khách hàng Công ty XYZ.',
      time: '30 phút trước',
      read: false,
      type: 'info' as const
    }, {
      id: 3,
      title: 'Nhập kho hoàn tất',
      message: 'Đơn nhập kho #NH001 đã hoàn tất. 500 đơn vị đã được nhập vào kho A.',
      time: '2 giờ trước',
      read: true,
      type: 'success' as const
    }, {
      id: 4,
      title: 'Bảo trì hệ thống',
      message: 'Hệ thống sẽ bảo trì lúc 22:00 tối nay. Thời gian dự kiến là 30 phút.',
      time: 'Hôm qua',
      read: true,
      type: 'info' as const
    }, {
      id: 5,
      title: 'Lỗi đồng bộ dữ liệu',
      message: 'Đã xảy ra lỗi khi đồng bộ dữ liệu với hệ thống kế toán. Vui lòng kiểm tra lại.',
      time: 'Hôm qua',
      read: true,
      type: 'error' as const
    }, {
      id: 6,
      title: 'Yêu cầu xuất kho mới',
      message: 'Phòng kinh doanh đã tạo yêu cầu xuất kho #XK123 cho khách hàng ABC.',
      time: '2 ngày trước',
      read: true,
      type: 'info' as const
    }, {
      id: 7,
      title: 'Kiểm kê hoàn tất',
      message: 'Đợt kiểm kê quý 2 đã hoàn tất. Báo cáo đã được gửi tới ban quản lý.',
      time: '3 ngày trước',
      read: true,
      type: 'success' as const
    }, {
      id: 8,
      title: 'Cảnh báo hết hàng',
      message: 'Sản phẩm B đã hết hàng trong kho. Vui lòng tạo đơn nhập kho mới.',
      time: '4 ngày trước',
      read: true,
      type: 'warning' as const
    }];
    setNotifications(mockNotifications);
  }, []);
  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    // Filter by search term
    if (searchTerm && !notification.title.toLowerCase().includes(searchTerm.toLowerCase()) && !notification.message.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    // Filter by tab
    if (activeTab === 'unread' && notification.read) {
      return false;
    }
    // Filter by type
    if (filterType !== 'all' && notification.type !== filterType) {
      return false;
    }
    return true;
  });
  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notification => ({
      ...notification,
      read: true
    })));
    toast.success('Đã đánh dấu tất cả thông báo là đã đọc');
  };
  const markAsRead = (id: number) => {
    setNotifications(prev => prev.map(notification => notification.id === id ? {
      ...notification,
      read: true
    } : notification));
    toast.success('Đã đánh dấu thông báo là đã đọc');
  };
  const deleteNotification = (id: number) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
    toast.success('Đã xóa thông báo');
  };
  const clearAllNotifications = () => {
    setNotifications([]);
    toast.success('Đã xóa tất cả thông báo');
  };
  const saveNotificationSettings = () => {
    // In a real app, this would send data to the server
    toast.success('Đã lưu cài đặt thông báo');
  };
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
            <AlertCircleIcon className="h-4 w-4 text-yellow-600" />
          </div>;
      case 'success':
        return <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircleIcon className="h-4 w-4 text-green-600" />
          </div>;
      case 'error':
        return <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
            <AlertCircleIcon className="h-4 w-4 text-red-600" />
          </div>;
      default:
        return <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
            <BellIcon className="h-4 w-4 text-blue-600" />
          </div>;
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-indigo-600 p-4 text-white flex justify-between items-center">
          <h2 className="text-lg font-semibold flex items-center">
            <BellIcon className="h-5 w-5 mr-2" />
            Quản lý thông báo
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          <button className={`px-6 py-3 font-medium text-sm flex items-center ${activeTab === 'all' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('all')}>
            <BellIcon className="h-4 w-4 mr-2" />
            Tất cả
          </button>
          <button className={`px-6 py-3 font-medium text-sm flex items-center ${activeTab === 'unread' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('unread')}>
            <BellOffIcon className="h-4 w-4 mr-2" />
            Chưa đọc
            {notifications.filter(n => !n.read).length > 0 && <span className="ml-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {notifications.filter(n => !n.read).length}
              </span>}
          </button>
          <button className={`px-6 py-3 font-medium text-sm flex items-center ${activeTab === 'settings' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('settings')}>
            <SettingsIcon className="h-4 w-4 mr-2" />
            Cài đặt
          </button>
        </div>

        {activeTab !== 'settings' && <div className="p-4 border-b flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
            {/* Search */}
            <div className="relative flex-1">
              <input type="text" placeholder="Tìm kiếm thông báo..." className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>

            {/* Filter */}
            <div className="relative">
              <select className="pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white" value={filterType} onChange={e => setFilterType(e.target.value as any)}>
                <option value="all">Tất cả loại</option>
                <option value="info">Thông tin</option>
                <option value="warning">Cảnh báo</option>
                <option value="success">Thành công</option>
                <option value="error">Lỗi</option>
              </select>
              <FilterIcon className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>

            {/* Actions */}
            <div className="flex space-x-1">
              <button className="px-3 py-2 bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-100 flex items-center" onClick={markAllAsRead}>
                <CheckIcon className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Đọc tất cả</span>
              </button>
              <button className="px-3 py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 flex items-center" onClick={clearAllNotifications}>
                <TrashIcon className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Xóa tất cả</span>
              </button>
            </div>
          </div>}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab !== 'settings' ? <>
              {filteredNotifications.length === 0 ? <div className="p-8 text-center text-gray-500">
                  <BellOffIcon className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-lg font-medium">Không có thông báo</p>
                  <p className="text-sm">
                    Bạn sẽ thấy thông báo mới xuất hiện ở đây
                  </p>
                </div> : <div className="divide-y divide-gray-100">
                  {filteredNotifications.map(notification => <div key={notification.id} className={`p-4 hover:bg-gray-50 ${!notification.read ? 'bg-blue-50' : ''}`}>
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mr-3">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <p className={`text-sm font-medium ${!notification.read ? 'text-indigo-800' : 'text-gray-800'}`}>
                              {notification.title}
                            </p>
                            <span className="text-xs text-gray-500 flex items-center">
                              <ClockIcon className="h-3 w-3 mr-1" />
                              {notification.time}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {notification.message}
                          </p>
                          <div className="flex mt-2 justify-end">
                            {!notification.read && <button className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center mr-3" onClick={() => markAsRead(notification.id)}>
                                <CheckIcon className="h-3 w-3 mr-1" />
                                Đánh dấu đã đọc
                              </button>}
                            <button className="text-xs text-red-600 hover:text-red-800 flex items-center" onClick={() => deleteNotification(notification.id)}>
                              <TrashIcon className="h-3 w-3 mr-1" />
                              Xóa
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>)}
                </div>}
            </> : <div className="p-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4">
                Cài đặt thông báo
              </h3>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">
                    Tần suất email thông báo
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <input type="radio" id="immediate" name="emailFrequency" value="immediate" checked={emailFrequency === 'immediate'} onChange={() => setEmailFrequency('immediate')} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                      <label htmlFor="immediate" className="ml-2 text-sm text-gray-700">
                        Ngay lập tức
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input type="radio" id="daily" name="emailFrequency" value="daily" checked={emailFrequency === 'daily'} onChange={() => setEmailFrequency('daily')} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                      <label htmlFor="daily" className="ml-2 text-sm text-gray-700">
                        Hàng ngày (tóm tắt)
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input type="radio" id="weekly" name="emailFrequency" value="weekly" checked={emailFrequency === 'weekly'} onChange={() => setEmailFrequency('weekly')} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                      <label htmlFor="weekly" className="ml-2 text-sm text-gray-700">
                        Hàng tuần (tóm tắt)
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input type="radio" id="none" name="emailFrequency" value="none" checked={emailFrequency === 'none'} onChange={() => setEmailFrequency('none')} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                      <label htmlFor="none" className="ml-2 text-sm text-gray-700">
                        Không nhận email
                      </label>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Âm thanh thông báo</p>
                      <p className="text-xs text-gray-500">
                        Phát âm thanh khi có thông báo mới
                      </p>
                    </div>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" id="sound-toggle" className="sr-only" checked={notificationSound} onChange={() => setNotificationSound(!notificationSound)} />
                      <label htmlFor="sound-toggle" className={`block h-6 w-10 rounded-full cursor-pointer ${notificationSound ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                        <span className={`absolute left-0.5 top-0.5 bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform transform ${notificationSound ? 'translate-x-4' : ''}`}></span>
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Thông báo máy tính</p>
                      <p className="text-xs text-gray-500">
                        Hiển thị thông báo trên máy tính
                      </p>
                    </div>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" id="desktop-toggle" className="sr-only" checked={desktopNotifications} onChange={() => setDesktopNotifications(!desktopNotifications)} />
                      <label htmlFor="desktop-toggle" className={`block h-6 w-10 rounded-full cursor-pointer ${desktopNotifications ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                        <span className={`absolute left-0.5 top-0.5 bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform transform ${desktopNotifications ? 'translate-x-4' : ''}`}></span>
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        Tự động đánh dấu đã đọc
                      </p>
                      <p className="text-xs text-gray-500">
                        Tự động đánh dấu thông báo là đã đọc khi mở
                      </p>
                    </div>
                    <div className="relative inline-block w-10 mr-2 align-middle select-none">
                      <input type="checkbox" id="autoread-toggle" className="sr-only" checked={autoMarkRead} onChange={() => setAutoMarkRead(!autoMarkRead)} />
                      <label htmlFor="autoread-toggle" className={`block h-6 w-10 rounded-full cursor-pointer ${autoMarkRead ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                        <span className={`absolute left-0.5 top-0.5 bg-white border border-gray-300 rounded-full h-5 w-5 transition-transform transform ${autoMarkRead ? 'translate-x-4' : ''}`}></span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center" onClick={saveNotificationSettings}>
                  <CheckIcon className="h-4 w-4 mr-2" />
                  Lưu cài đặt
                </button>
              </div>
            </div>}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
          <div className="text-sm text-gray-500">
            {filteredNotifications.length} thông báo
          </div>
          <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 flex items-center" onClick={onClose}>
            <XIcon className="h-4 w-4 mr-2" />
            Đóng
          </button>
        </div>
      </div>
    </div>;
};
export default NotificationManagementModal;