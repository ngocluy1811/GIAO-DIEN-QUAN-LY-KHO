import React from 'react';
import { useUser } from '../context/UserContext';
import { BarChart3Icon, PackageIcon, TruckIcon, UsersIcon, AlertCircleIcon, ClipboardListIcon, ArrowUpIcon, ArrowDownIcon, LayoutDashboardIcon, CalendarIcon, PieChartIcon, TrendingUpIcon, ClockIcon, InfoIcon, User } from 'lucide-react';
const Dashboard: React.FC = () => {
  const {
    currentUser
  } = useUser();
  // Different dashboard content based on user role
  const renderDashboardContent = () => {
    switch (currentUser?.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'warehouse':
        return <WarehouseStaffDashboard />;
      case 'team_leader':
        return <TeamLeaderDashboard />;
      case 'sales':
        return <SalesDashboard />;
      default:
        return <div>Vui lòng đăng nhập để xem nội dung</div>;
    }
  };
  return <div className="w-full">
      <h1 className="text-2xl font-semibold mb-6">Bảng điều khiển</h1>
      {renderDashboardContent()}
    </div>;
};
const AdminDashboard: React.FC = () => {
  // Mock data for admin dashboard
  const stats = [{
    title: 'Tổng sản phẩm',
    value: '1,245',
    icon: <PackageIcon />,
    change: '+12%',
    changeType: 'increase',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-600'
  }, {
    title: 'Tồn kho',
    value: '8,532 tấn',
    icon: <BarChart3Icon />,
    change: '-3%',
    changeType: 'decrease',
    bgColor: 'bg-green-100',
    textColor: 'text-green-600'
  }, {
    title: 'Đơn hàng',
    value: '245',
    icon: <ClipboardListIcon />,
    change: '+18%',
    changeType: 'increase',
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-600'
  }, {
    title: 'Nhân viên',
    value: '64',
    icon: <UsersIcon />,
    change: '+2',
    changeType: 'increase',
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-600'
  }];
  const alerts = [{
    title: 'Vị trí A12 đã đầy',
    severity: 'high',
    time: '15 phút trước'
  }, {
    title: 'Lô NPK-001 sắp hết hạn',
    severity: 'medium',
    time: '2 giờ trước'
  }, {
    title: 'Máy đóng gói số 3 cần bảo trì',
    severity: 'low',
    time: '1 ngày trước'
  }];
  const recentActivities = [{
    action: 'Nhập kho',
    description: 'NPK 16-16-8',
    quantity: '15 tấn',
    user: 'Nguyễn Văn A',
    time: '10:30 AM'
  }, {
    action: 'Xuất kho',
    description: 'Ure',
    quantity: '8 tấn',
    user: 'Trần Thị B',
    time: '09:15 AM'
  }, {
    action: 'Kiểm kê',
    description: 'Kho A - Dãy B',
    quantity: '-',
    user: 'Lê Văn C',
    time: '08:45 AM'
  }, {
    action: 'Điều chuyển',
    description: 'DAP từ Kho A sang Kho B',
    quantity: '5 tấn',
    user: 'Phạm Thị D',
    time: 'Hôm qua'
  }];
  const inventoryStatus = [{
    name: 'NPK 16-16-8',
    quantity: '2,450 tấn',
    status: 'normal'
  }, {
    name: 'Ure',
    quantity: '980 tấn',
    status: 'warning'
  }, {
    name: 'DAP',
    quantity: '1,200 tấn',
    status: 'normal'
  }, {
    name: 'Kali',
    quantity: '750 tấn',
    status: 'low'
  }, {
    name: 'NPK 20-20-15',
    quantity: '1,800 tấn',
    status: 'normal'
  }];
  return <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat, index) => <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{stat.title}</p>
                <p className="text-2xl font-semibold mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full ${stat.bgColor} ${stat.textColor}`}>
                {stat.icon}
              </div>
            </div>
            <div className="flex items-center mt-4">
              <span className={`text-sm ${stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                {stat.changeType === 'increase' ? <ArrowUpIcon className="h-3 w-3 inline" /> : <ArrowDownIcon className="h-3 w-3 inline" />}{' '}
                {stat.change}
              </span>
              <span className="text-gray-500 text-sm ml-2">
                so với tháng trước
              </span>
            </div>
          </div>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Tổng quan kho hàng</h2>
            <div className="flex space-x-2">
              <button className="text-sm text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100">
                Tuần này
              </button>
              <button className="text-sm text-indigo-600 px-2 py-1 rounded bg-indigo-50">
                Tháng này
              </button>
              <button className="text-sm text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100">
                Quý này
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
              <div className="w-full px-8">
                <div className="flex justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-indigo-500 mr-2"></div>
                    <span className="text-sm text-gray-600">Nhập kho</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                    <span className="text-sm text-gray-600">Xuất kho</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-orange-500 mr-2"></div>
                    <span className="text-sm text-gray-600">Tồn kho</span>
                  </div>
                </div>
                <div className="relative h-40">
                  {/* Chart bars */}
                  <div className="absolute bottom-0 left-0 w-full h-full flex items-end justify-between">
                    {[35, 55, 45, 60, 75, 65, 40, 50, 60, 45, 70, 55].map((height, i) => <div key={i} className="flex flex-col items-center">
                          <div className="relative w-6 bg-indigo-100 rounded-t-sm" style={{
                      height: `${height}%`
                    }}>
                            <div className="absolute bottom-0 left-0 w-full bg-indigo-500 rounded-t-sm" style={{
                        height: `${height * 0.6}%`
                      }}></div>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {i + 1}
                          </div>
                        </div>)}
                  </div>
                  {/* Chart grid lines */}
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[0, 1, 2, 3, 4].map((_, i) => <div key={i} className="w-full border-t border-gray-200 h-0"></div>)}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-between mt-4">
              <div>
                <p className="text-sm text-gray-500">Tổng nhập</p>
                <p className="text-lg font-semibold text-indigo-600">
                  245.5 tấn
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Tổng xuất</p>
                <p className="text-lg font-semibold text-green-600">
                  187.2 tấn
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Tồn kho hiện tại</p>
                <p className="text-lg font-semibold text-orange-600">
                  8,532 tấn
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Cảnh báo mới nhất</h2>
            <button className="text-xs text-indigo-600 hover:text-indigo-800">
              Xem tất cả
            </button>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {alerts.map((alert, index) => <div key={index} className="flex items-start">
                  <div className={`mt-1 p-1 rounded-full flex-shrink-0 ${alert.severity === 'high' ? 'bg-red-100' : alert.severity === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'}`}>
                    <AlertCircleIcon className={`h-4 w-4 ${alert.severity === 'high' ? 'text-red-600' : alert.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'}`} />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="text-xs text-gray-500">{alert.time}</p>
                  </div>
                </div>)}
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <div className="p-1 rounded-full bg-yellow-100">
                    <InfoIcon className="h-4 w-4 text-yellow-600" />
                  </div>
                  <span className="ml-2 text-sm font-medium">
                    Nhiệm vụ hôm nay
                  </span>
                </div>
                <span className="text-sm font-medium text-indigo-600">3/7</span>
              </div>
              <div className="mt-3 w-full bg-gray-200 rounded-full h-1.5">
                <div className="bg-indigo-600 h-1.5 rounded-full w-5/12"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Hoạt động gần đây</h2>
            <button className="text-xs text-indigo-600 hover:text-indigo-800">
              Xem tất cả
            </button>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivities.map((activity, index) => <div key={index} className="flex items-start">
                  <div className="relative">
                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                      {activity.action === 'Nhập kho' && <ArrowDownIcon className="h-5 w-5 text-indigo-600" />}
                      {activity.action === 'Xuất kho' && <ArrowUpIcon className="h-5 w-5 text-green-600" />}
                      {activity.action === 'Kiểm kê' && <ClipboardListIcon className="h-5 w-5 text-blue-600" />}
                      {activity.action === 'Điều chuyển' && <TruckIcon className="h-5 w-5 text-orange-600" />}
                    </div>
                    {index < recentActivities.length - 1 && <div className="absolute top-10 left-1/2 transform -translate-x-1/2 w-0.5 h-full bg-gray-200"></div>}
                  </div>
                  <div className="ml-4 flex-1">
                    <div className="flex justify-between">
                      <p className="text-sm font-medium">
                        {activity.action}: {activity.description}
                      </p>
                      <span className="text-xs text-gray-500">
                        {activity.time}
                      </span>
                    </div>
                    <div className="flex justify-between mt-1">
                      <p className="text-xs text-gray-500">
                        {activity.quantity !== '-' && <>Số lượng: {activity.quantity}</>}
                      </p>
                      <p className="text-xs text-gray-500">
                        Thực hiện: {activity.user}
                      </p>
                    </div>
                  </div>
                </div>)}
            </div>
          </div>
        </div>
        <div className="lg:col-span-2 bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Tình trạng tồn kho</h2>
            <div className="flex space-x-2">
              <button className="text-sm text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100 flex items-center">
                <TrendingUpIcon className="h-4 w-4 mr-1" /> Xu hướng
              </button>
              <button className="text-sm text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100 flex items-center">
                <PieChartIcon className="h-4 w-4 mr-1" /> Phân bổ
              </button>
            </div>
          </div>
          <div className="p-6">
            <table className="min-w-full">
              <thead>
                <tr>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider pb-3">
                    Sản phẩm
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider pb-3">
                    Số lượng
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider pb-3">
                    Trạng thái
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider pb-3">
                    Mức độ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {inventoryStatus.map((item, index) => <tr key={index}>
                    <td className="py-3">
                      <span className="text-sm font-medium text-gray-900">
                        {item.name}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="text-sm text-gray-500">
                        {item.quantity}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${item.status === 'normal' ? 'bg-green-100 text-green-800' : item.status === 'warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                        {item.status === 'normal' ? 'Đủ hàng' : item.status === 'warning' ? 'Cần nhập thêm' : 'Sắp hết'}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className={`h-2 rounded-full ${item.status === 'normal' ? 'bg-green-500' : item.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'}`} style={{
                      width: `${item.status === 'normal' ? '75%' : item.status === 'warning' ? '45%' : '15%'}`
                    }}></div>
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
            <div className="mt-4 pt-4 border-t flex justify-between">
              <button className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center">
                <ClipboardListIcon className="h-4 w-4 mr-1" />
                Xuất báo cáo tồn kho
              </button>
              <button className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center">
                <CalendarIcon className="h-4 w-4 mr-1" />
                Lịch sử kiểm kê
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
const WarehouseStaffDashboard: React.FC = () => {
  const pendingTasks = [{
    id: 'NK-2023-0058',
    type: 'Phiếu nhập',
    product: 'NPK 16-16-8',
    quantity: '15 tấn',
    status: 'pending',
    time: '10:15'
  }, {
    id: 'NK-2023-0057',
    type: 'Phiếu nhập',
    product: 'Ure',
    quantity: '8 tấn',
    status: 'processing',
    time: '09:30'
  }, {
    id: 'XK-2023-0124',
    type: 'Phiếu xuất',
    product: 'DAP',
    quantity: '5 tấn',
    status: 'pending',
    time: '11:00'
  }, {
    id: 'XK-2023-0123',
    type: 'Phiếu xuất',
    product: 'NPK 20-20-15',
    quantity: '10 tấn',
    status: 'ready',
    time: '13:30'
  }];
  const warehouseLocations = [{
    id: 'A12',
    product: 'NPK 16-16-8',
    status: 'full',
    capacity: '100%'
  }, {
    id: 'B05',
    product: 'Ure',
    status: 'almostFull',
    capacity: '85%'
  }, {
    id: 'C18',
    product: 'DAP',
    status: 'expiringSoon',
    capacity: '45%'
  }, {
    id: 'D23',
    product: 'NPK 20-20-15',
    status: 'normal',
    capacity: '60%'
  }, {
    id: 'E07',
    product: 'Kali',
    status: 'low',
    capacity: '20%'
  }];
  return <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Phiếu nhập chờ xử lý</p>
              <p className="text-2xl font-semibold mt-1">8</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <ArrowDownIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <span className="text-sm text-yellow-600">
              <ClockIcon className="h-3 w-3 inline mr-1" />2 phiếu cần xử lý gấp
            </span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Phiếu xuất chờ xử lý</p>
              <p className="text-2xl font-semibold mt-1">12</p>
            </div>
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <ArrowUpIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <span className="text-sm text-indigo-600">
              <TruckIcon className="h-3 w-3 inline mr-1" />5 đơn đang chuẩn bị
            </span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Kiểm kê hôm nay</p>
              <p className="text-2xl font-semibold mt-1">3/24</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <ClipboardListIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-1.5">
            <div className="bg-purple-600 h-1.5 rounded-full w-1/8"></div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Phiếu chờ xử lý</h2>
            <div className="flex space-x-2">
              <button className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                Tất cả
              </button>
              <button className="text-xs text-gray-500 hover:bg-gray-100 px-2 py-1 rounded">
                Nhập kho
              </button>
              <button className="text-xs text-gray-500 hover:bg-gray-100 px-2 py-1 rounded">
                Xuất kho
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {pendingTasks.map(task => <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
                  <div className="flex items-center">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${task.type === 'Phiếu nhập' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                      {task.type === 'Phiếu nhập' ? <ArrowDownIcon className="h-5 w-5" /> : <ArrowUpIcon className="h-5 w-5" />}
                    </div>
                    <div className="ml-3">
                      <div className="flex items-center">
                        <p className="text-sm font-medium">{task.id}</p>
                        <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${task.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : task.status === 'processing' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                          {task.status === 'pending' ? 'Chờ xử lý' : task.status === 'processing' ? 'Đang xử lý' : 'Sẵn sàng'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {task.product} - {task.quantity}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="text-xs text-gray-500 mr-3">
                      {task.time}
                    </span>
                    <button className="px-3 py-1 text-xs bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100">
                      Xử lý
                    </button>
                  </div>
                </div>)}
            </div>
            <div className="mt-4 text-center">
              <button className="text-indigo-600 text-sm hover:text-indigo-800">
                Xem tất cả phiếu
              </button>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold">Vị trí kho cần chú ý</h2>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vị trí
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sản phẩm
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tình trạng
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dung lượng
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {warehouseLocations.map(location => <tr key={location.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {location.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {location.product}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${location.status === 'full' ? 'bg-red-100 text-red-800' : location.status === 'almostFull' ? 'bg-yellow-100 text-yellow-800' : location.status === 'expiringSoon' ? 'bg-yellow-100 text-yellow-800' : location.status === 'low' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                          {location.status === 'full' ? 'Đầy' : location.status === 'almostFull' ? 'Gần đầy' : location.status === 'expiringSoon' ? 'Gần hết hạn' : location.status === 'low' ? 'Sắp trống' : 'Bình thường'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div className={`h-2 rounded-full ${parseInt(location.capacity) > 80 ? 'bg-red-500' : parseInt(location.capacity) > 60 ? 'bg-yellow-500' : parseInt(location.capacity) < 30 ? 'bg-blue-500' : 'bg-green-500'}`} style={{
                          width: location.capacity
                        }}></div>
                          </div>
                          <span className="text-xs">{location.capacity}</span>
                        </div>
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-center">
              <button className="text-indigo-600 text-sm hover:text-indigo-800">
                Xem bản đồ kho
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold">Lịch kiểm kê hôm nay</h2>
          <button className="text-xs text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full hover:bg-indigo-100">
            + Thêm nhiệm vụ
          </button>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium">Kiểm kê Khu A</span>
                <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded-full">
                  Hoàn thành
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">Khu vực: Dãy A1-A10</p>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">
                  Người thực hiện: Nguyễn Văn A
                </span>
                <span className="text-gray-500">09:30</span>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium">Kiểm kê Khu B</span>
                <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded-full">
                  Hoàn thành
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">Khu vực: Dãy B1-B8</p>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">
                  Người thực hiện: Trần Thị B
                </span>
                <span className="text-gray-500">10:15</span>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium">Kiểm kê Khu C</span>
                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full">
                  Đang thực hiện
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">Khu vực: Dãy C1-C12</p>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Người thực hiện: Lê Văn C</span>
                <span className="text-gray-500">11:00 - 12:30</span>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">Lịch kiểm kê sắp tới</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                <div>
                  <p className="text-sm font-medium">Kiểm kê Khu D</p>
                  <p className="text-xs text-gray-500">
                    Dãy D1-D15 - Phạm Thị D
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm">14:00 - 15:30</p>
                  <button className="text-xs text-indigo-600">Bắt đầu</button>
                </div>
              </div>
              <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                <div>
                  <p className="text-sm font-medium">Kiểm kê Khu E</p>
                  <p className="text-xs text-gray-500">
                    Dãy E1-E10 - Hoàng Văn E
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm">15:30 - 17:00</p>
                  <button className="text-xs text-indigo-600">Bắt đầu</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
const TeamLeaderDashboard: React.FC = () => {
  return <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Nhân viên có mặt</p>
              <p className="text-2xl font-semibold mt-1">18/24</p>
            </div>
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <UsersIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-1.5">
            <div className="bg-green-600 h-1.5 rounded-full w-3/4"></div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Tăng ca hôm nay</p>
              <p className="text-2xl font-semibold mt-1">6</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <UsersIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <span className="text-sm text-purple-600">
              <ClockIcon className="h-3 w-3 inline mr-1" />
              18:00 - 20:00
            </span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Yêu cầu chờ duyệt</p>
              <p className="text-2xl font-semibold mt-1">3</p>
            </div>
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <ClipboardListIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <span className="text-sm text-yellow-600">
              <InfoIcon className="h-3 w-3 inline mr-1" />
              Cần duyệt trong hôm nay
            </span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Năng suất tổ</p>
              <p className="text-2xl font-semibold mt-1">92%</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <BarChart3Icon className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <span className="text-sm text-green-600">
              <ArrowUpIcon className="h-3 w-3 inline" /> +5%
            </span>
            <span className="text-gray-500 text-sm ml-2">
              so với tuần trước
            </span>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold">Điểm danh hôm nay</h2>
          <div className="flex space-x-2">
            <button className="text-xs text-gray-500 hover:bg-gray-100 px-2 py-1 rounded">
              Xuất báo cáo
            </button>
            <button className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
              + Thêm nhân viên
            </button>
          </div>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nhân viên
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Giờ vào
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Giờ ra
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tăng ca
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ghi chú
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                        <User className="h-4 w-4" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium">Nguyễn Văn A</p>
                        <p className="text-xs text-gray-500">Nhân viên kho</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">07:55</td>
                  <td className="px-6 py-4 whitespace-nowrap">--:--</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      Có mặt
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input type="checkbox" className="form-checkbox h-5 w-5 text-indigo-600" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-gray-400 hover:text-gray-600">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                        <User className="h-4 w-4" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium">Trần Thị B</p>
                        <p className="text-xs text-gray-500">Nhân viên kho</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">08:10</td>
                  <td className="px-6 py-4 whitespace-nowrap">--:--</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      Đi trễ
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input type="checkbox" className="form-checkbox h-5 w-5 text-indigo-600" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-gray-400 hover:text-gray-600">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                        <User className="h-4 w-4" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium">Lê Văn C</p>
                        <p className="text-xs text-gray-500">Nhân viên kho</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">--:--</td>
                  <td className="px-6 py-4 whitespace-nowrap">--:--</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                      Vắng
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input type="checkbox" className="form-checkbox h-5 w-5 text-indigo-600" disabled />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button className="text-gray-400 hover:text-gray-600">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-between">
            <div className="flex space-x-4">
              <div className="flex items-center">
                <div className="h-3 w-3 bg-green-500 rounded-full mr-1"></div>
                <span className="text-xs text-gray-500">Có mặt: 18</span>
              </div>
              <div className="flex items-center">
                <div className="h-3 w-3 bg-yellow-500 rounded-full mr-1"></div>
                <span className="text-xs text-gray-500">Đi trễ: 3</span>
              </div>
              <div className="flex items-center">
                <div className="h-3 w-3 bg-red-500 rounded-full mr-1"></div>
                <span className="text-xs text-gray-500">Vắng: 3</span>
              </div>
            </div>
            <button className="text-sm text-indigo-600">Xem tất cả</button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Lịch làm việc hôm nay</h2>
            <button className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
              Xem lịch tuần
            </button>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mr-3">
                  <UsersIcon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <p className="text-sm font-medium">Họp đầu ca</p>
                    <span className="text-xs text-gray-500">07:30 - 08:00</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Phòng họp A - Tất cả nhân viên
                  </p>
                </div>
              </div>
              <div className="flex items-center p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3">
                  <ClipboardListIcon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <p className="text-sm font-medium">Kiểm kê kho A</p>
                    <span className="text-xs text-gray-500">09:00 - 11:30</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Nhóm 1 - Trưởng nhóm: Nguyễn Văn A
                  </p>
                </div>
              </div>
              <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                <div className="h-10 w-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                  <TruckIcon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <p className="text-sm font-medium">
                      Nhận hàng từ nhà cung cấp
                    </p>
                    <span className="text-xs text-gray-500">13:30 - 15:00</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Nhóm 2 - Trưởng nhóm: Trần Thị B
                  </p>
                </div>
              </div>
              <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                <div className="h-10 w-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mr-3">
                  <UsersIcon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <p className="text-sm font-medium">Họp cuối ngày</p>
                    <span className="text-xs text-gray-500">17:30 - 18:00</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Phòng họp A - Tất cả trưởng nhóm
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Hiệu suất nhóm</h2>
            <div className="flex space-x-2">
              <button className="text-xs text-gray-500 hover:bg-gray-100 px-2 py-1 rounded">
                Tuần này
              </button>
              <button className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                Tháng này
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center">
                    <span className="text-sm font-medium">Nhóm 1</span>
                    <span className="ml-2 text-xs text-gray-500">
                      (Nguyễn Văn A)
                    </span>
                  </div>
                  <span className="text-sm font-medium">92%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full w-[92%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center">
                    <span className="text-sm font-medium">Nhóm 2</span>
                    <span className="ml-2 text-xs text-gray-500">
                      (Trần Thị B)
                    </span>
                  </div>
                  <span className="text-sm font-medium">87%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full w-[87%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center">
                    <span className="text-sm font-medium">Nhóm 3</span>
                    <span className="ml-2 text-xs text-gray-500">
                      (Lê Văn C)
                    </span>
                  </div>
                  <span className="text-sm font-medium">78%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full w-[78%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center">
                    <span className="text-sm font-medium">Nhóm 4</span>
                    <span className="ml-2 text-xs text-gray-500">
                      (Phạm Thị D)
                    </span>
                  </div>
                  <span className="text-sm font-medium">95%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full w-[95%]"></div>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t">
              <h3 className="text-sm font-medium mb-3">Thống kê chung</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <p className="text-xs text-gray-500">Tổng nhiệm vụ</p>
                  <p className="text-lg font-semibold text-indigo-600">42</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <p className="text-xs text-gray-500">Hoàn thành</p>
                  <p className="text-lg font-semibold text-green-600">38</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <p className="text-xs text-gray-500">Đúng hạn</p>
                  <p className="text-lg font-semibold text-blue-600">90%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
const SalesDashboard: React.FC = () => {
  return <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Đơn hàng tháng này</p>
              <p className="text-2xl font-semibold mt-1">124</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <ClipboardListIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <span className="text-sm text-green-600">
              <ArrowUpIcon className="h-3 w-3 inline" /> +18%
            </span>
            <span className="text-gray-500 text-sm ml-2">
              so với tháng trước
            </span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Yêu cầu xuất hàng</p>
              <p className="text-2xl font-semibold mt-1">8</p>
            </div>
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <TruckIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <span className="text-sm text-yellow-600">Đang xử lý: 5</span>
            <span className="text-sm text-green-600 ml-2">Đã duyệt: 3</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Tồn kho hết hạn</p>
              <p className="text-2xl font-semibold mt-1">3 lô</p>
            </div>
            <div className="p-3 rounded-full bg-red-100 text-red-600">
              <AlertCircleIcon className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <span className="text-sm text-red-600">
              Cần xử lý trong 30 ngày
            </span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Đơn hàng gần đây</h2>
            <button className="text-xs text-indigo-600 bg-indigo-50 px-3 py-1 rounded hover:bg-indigo-100">
              + Tạo đơn mới
            </button>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <ClipboardListIcon className="h-5 w-5" />
                  </div>
                  <div className="ml-3">
                    <div className="flex items-center">
                      <p className="text-sm font-medium">ĐH-2023-0124</p>
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-800">
                        Đã duyệt
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Khách hàng: Công ty TNHH ABC
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">2,500,000 đ</p>
                  <p className="text-xs text-gray-500">10/05/2023</p>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <ClipboardListIcon className="h-5 w-5" />
                  </div>
                  <div className="ml-3">
                    <div className="flex items-center">
                      <p className="text-sm font-medium">ĐH-2023-0123</p>
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-yellow-100 text-yellow-800">
                        Đang xử lý
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Khách hàng: Công ty XYZ
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">1,800,000 đ</p>
                  <p className="text-xs text-gray-500">09/05/2023</p>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <ClipboardListIcon className="h-5 w-5" />
                  </div>
                  <div className="ml-3">
                    <div className="flex items-center">
                      <p className="text-sm font-medium">ĐH-2023-0122</p>
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-800">
                        Đã xuất hàng
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Khách hàng: Công ty DEF
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">3,200,000 đ</p>
                  <p className="text-xs text-gray-500">08/05/2023</p>
                </div>
              </div>
            </div>
            <div className="mt-4 text-center">
              <button className="text-indigo-600 text-sm hover:text-indigo-800">
                Xem tất cả đơn hàng
              </button>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Tồn kho sản phẩm</h2>
            <button className="text-xs text-indigo-600 bg-indigo-50 px-3 py-1 rounded hover:bg-indigo-100">
              Yêu cầu nhập hàng
            </button>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sản phẩm
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tồn kho
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 bg-gray-100 rounded-md flex items-center justify-center text-gray-500">
                          <PackageIcon className="h-4 w-4" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium">NPK 16-16-8</p>
                          <p className="text-xs text-gray-500">Mã: NPK168</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm">2,450 tấn</p>
                      <div className="w-24 bg-gray-200 rounded-full h-1.5 mt-1">
                        <div className="bg-green-500 h-1.5 rounded-full w-3/4"></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Đủ hàng
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button className="text-indigo-600 hover:text-indigo-900">
                        Yêu cầu xuất
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 bg-gray-100 rounded-md flex items-center justify-center text-gray-500">
                          <PackageIcon className="h-4 w-4" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium">Ure</p>
                          <p className="text-xs text-gray-500">Mã: URE46</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm">980 tấn</p>
                      <div className="w-24 bg-gray-200 rounded-full h-1.5 mt-1">
                        <div className="bg-yellow-500 h-1.5 rounded-full w-2/5"></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        Cần nhập thêm
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button className="text-indigo-600 hover:text-indigo-900">
                        Yêu cầu nhập
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-8 w-8 bg-gray-100 rounded-md flex items-center justify-center text-gray-500">
                          <PackageIcon className="h-4 w-4" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium">DAP</p>
                          <p className="text-xs text-gray-500">Mã: DAP1846</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm">1,200 tấn</p>
                      <div className="w-24 bg-gray-200 rounded-full h-1.5 mt-1">
                        <div className="bg-green-500 h-1.5 rounded-full w-3/5"></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        Đủ hàng
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button className="text-indigo-600 hover:text-indigo-900">
                        Yêu cầu xuất
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Doanh số theo sản phẩm</h2>
            <div className="flex space-x-2">
              <button className="text-xs text-gray-500 hover:bg-gray-100 px-2 py-1 rounded">
                7 ngày
              </button>
              <button className="text-xs text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                30 ngày
              </button>
              <button className="text-xs text-gray-500 hover:bg-gray-100 px-2 py-1 rounded">
                3 tháng
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
              <div className="w-full px-8">
                <div className="flex justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-indigo-500 mr-2"></div>
                    <span className="text-sm text-gray-600">NPK 16-16-8</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                    <span className="text-sm text-gray-600">Ure</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
                    <span className="text-sm text-gray-600">DAP</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-purple-500 mr-2"></div>
                    <span className="text-sm text-gray-600">Khác</span>
                  </div>
                </div>
                <div className="relative h-40">
                  {/* Chart bars */}
                  <div className="absolute bottom-0 left-0 w-full h-full flex items-end justify-between">
                    {[{
                    a: 40,
                    b: 25,
                    c: 20,
                    d: 15
                  }, {
                    a: 45,
                    b: 30,
                    c: 15,
                    d: 10
                  }, {
                    a: 35,
                    b: 35,
                    c: 20,
                    d: 10
                  }, {
                    a: 50,
                    b: 20,
                    c: 20,
                    d: 10
                  }, {
                    a: 45,
                    b: 25,
                    c: 15,
                    d: 15
                  }, {
                    a: 40,
                    b: 30,
                    c: 20,
                    d: 10
                  }].map((data, i) => <div key={i} className="flex flex-col items-center">
                        <div className="w-8 flex flex-col-reverse">
                          <div className="bg-indigo-500 rounded-t-sm" style={{
                        height: `${data.a}%`
                      }}></div>
                          <div className="bg-green-500" style={{
                        height: `${data.b}%`
                      }}></div>
                          <div className="bg-yellow-500" style={{
                        height: `${data.c}%`
                      }}></div>
                          <div className="bg-purple-500 rounded-b-sm" style={{
                        height: `${data.d}%`
                      }}></div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {i + 1}
                        </div>
                      </div>)}
                  </div>
                  {/* Chart grid lines */}
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[0, 1, 2, 3, 4].map((_, i) => <div key={i} className="w-full border-t border-gray-200 h-0"></div>)}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500">NPK 16-16-8</p>
                <p className="text-lg font-semibold text-indigo-600">42.5%</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Ure</p>
                <p className="text-lg font-semibold text-green-600">27.5%</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">DAP</p>
                <p className="text-lg font-semibold text-yellow-600">18.3%</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Khác</p>
                <p className="text-lg font-semibold text-purple-600">11.7%</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold">Yêu cầu xuất hàng gần đây</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between">
                  <p className="text-sm font-medium">YC-2023-0124</p>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-800">
                    Đã duyệt
                  </span>
                </div>
                <div className="mt-2 flex justify-between text-xs text-gray-500">
                  <span>NPK 16-16-8 (25 tấn)</span>
                  <span>10/05/2023</span>
                </div>
                <div className="mt-2 flex justify-between text-xs">
                  <span className="text-gray-500">Công ty TNHH ABC</span>
                  <button className="text-indigo-600">Chi tiết</button>
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between">
                  <p className="text-sm font-medium">YC-2023-0123</p>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-100 text-yellow-800">
                    Đang xử lý
                  </span>
                </div>
                <div className="mt-2 flex justify-between text-xs text-gray-500">
                  <span>Ure (18 tấn)</span>
                  <span>09/05/2023</span>
                </div>
                <div className="mt-2 flex justify-between text-xs">
                  <span className="text-gray-500">Công ty XYZ</span>
                  <button className="text-indigo-600">Chi tiết</button>
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between">
                  <p className="text-sm font-medium">YC-2023-0122</p>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-800">
                    Đã xuất hàng
                  </span>
                </div>
                <div className="mt-2 flex justify-between text-xs text-gray-500">
                  <span>DAP (15 tấn)</span>
                  <span>08/05/2023</span>
                </div>
                <div className="mt-2 flex justify-between text-xs">
                  <span className="text-gray-500">Công ty DEF</span>
                  <button className="text-indigo-600">Chi tiết</button>
                </div>
              </div>
            </div>
            <div className="mt-4 text-center">
              <button className="text-indigo-600 text-sm hover:text-indigo-800">
                Xem tất cả yêu cầu
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
export default Dashboard;