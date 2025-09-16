import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3Icon, BoxIcon, ChevronLeftIcon, ClipboardListIcon, ClockIcon, FileTextIcon, GaugeIcon, HomeIcon, LayoutDashboardIcon, LineChartIcon, ListChecksIcon, PackageIcon, Settings2Icon, TruckIcon, UsersIcon, AlertCircleIcon, BellIcon, Search, User, CalendarIcon } from 'lucide-react';
type Role = 'admin' | 'warehouse' | 'sales' | 'team_leader';
const DemoPage: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<Role>('admin');
  const [selectedSection, setSelectedSection] = useState('dashboard');
  // Function to get navigation items based on role
  const getNavItems = (role: Role) => {
    const commonItems = [{
      id: 'dashboard',
      name: 'Tổng quan',
      icon: <LayoutDashboardIcon className="h-5 w-5" />
    }];
    const adminItems = [{
      id: 'warehouse',
      name: 'Quản lý kho',
      icon: <PackageIcon className="h-5 w-5" />
    }, {
      id: 'production',
      name: 'Sản xuất',
      icon: <TruckIcon className="h-5 w-5" />
    }, {
      id: 'employees',
      name: 'Nhân viên',
      icon: <UsersIcon className="h-5 w-5" />
    }, {
      id: 'reports',
      name: 'Báo cáo',
      icon: <BarChart3Icon className="h-5 w-5" />
    }, {
      id: 'inventory',
      name: 'Kiểm kê',
      icon: <ClipboardListIcon className="h-5 w-5" />
    }, {
      id: 'alerts',
      name: 'Cảnh báo',
      icon: <AlertCircleIcon className="h-5 w-5" />
    }, {
      id: 'settings',
      name: 'Cài đặt',
      icon: <Settings2Icon className="h-5 w-5" />
    }];
    const warehouseItems = [{
      id: 'warehouse',
      name: 'Quản lý kho',
      icon: <PackageIcon className="h-5 w-5" />
    }, {
      id: 'inventory',
      name: 'Kiểm kê',
      icon: <ClipboardListIcon className="h-5 w-5" />
    }, {
      id: 'alerts',
      name: 'Cảnh báo',
      icon: <AlertCircleIcon className="h-5 w-5" />
    }];
    const teamLeaderItems = [{
      id: 'employees',
      name: 'Nhân viên',
      icon: <UsersIcon className="h-5 w-5" />
    }, {
      id: 'reports',
      name: 'Báo cáo',
      icon: <BarChart3Icon className="h-5 w-5" />
    }, {
      id: 'warehouse',
      name: 'Quản lý kho',
      icon: <PackageIcon className="h-5 w-5" />
    }];
    const salesItems = [{
      id: 'warehouse',
      name: 'Tồn kho',
      icon: <PackageIcon className="h-5 w-5" />
    }, {
      id: 'inventory',
      name: 'Yêu cầu xuất',
      icon: <ClipboardListIcon className="h-5 w-5" />
    }, {
      id: 'reports',
      name: 'Báo cáo',
      icon: <BarChart3Icon className="h-5 w-5" />
    }];
    switch (role) {
      case 'admin':
        return [...commonItems, ...adminItems];
      case 'warehouse':
        return [...commonItems, ...warehouseItems];
      case 'team_leader':
        return [...commonItems, ...teamLeaderItems];
      case 'sales':
        return [...commonItems, ...salesItems];
      default:
        return commonItems;
    }
  };
  // Get navigation items for the current role
  const navItems = getNavItems(selectedRole);
  // Role information
  const roleInfo = {
    admin: {
      title: 'Quản trị viên',
      color: 'bg-red-600',
      description: 'Quản lý toàn bộ hệ thống với đầy đủ quyền hạn'
    },
    warehouse: {
      title: 'Nhân viên kho',
      color: 'bg-green-600',
      description: 'Quản lý nhập xuất và kiểm kê hàng hóa trong kho'
    },
    sales: {
      title: 'Nhân viên kinh doanh',
      color: 'bg-blue-600',
      description: 'Theo dõi tồn kho và yêu cầu xuất hàng cho khách hàng'
    },
    team_leader: {
      title: 'Tổ trưởng',
      color: 'bg-orange-600',
      description: 'Quản lý nhóm nhân viên và báo cáo hoạt động'
    }
  };
  return <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <ChevronLeftIcon className="h-5 w-5 text-gray-600 mr-2" />
              <span className="text-gray-600">Quay lại</span>
            </Link>
          </div>
          <div className="text-center flex-1">
            <h1 className="text-xl font-semibold text-gray-800">
              Phiên bản Demo - WMS System
            </h1>
          </div>
          <div>
            <div className="flex items-center">
              <div className="mr-2 text-sm text-gray-600">
                Đang xem với vai trò:
              </div>
              <select value={selectedRole} onChange={e => {
              setSelectedRole(e.target.value as Role);
              setSelectedSection('dashboard');
            }} className="border border-gray-300 rounded-md px-3 py-1 text-sm bg-white">
                <option value="admin">Quản trị viên</option>
                <option value="warehouse">Nhân viên kho</option>
                <option value="team_leader">Tổ trưởng</option>
                <option value="sales">Nhân viên kinh doanh</option>
              </select>
            </div>
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        {/* Sidebar */}
        <div className="bg-indigo-800 text-white w-64 flex-shrink-0">
          <div className="flex items-center justify-between p-4 border-b border-indigo-700">
            <div className="flex items-center">
              <PackageIcon className="h-8 w-8 text-white" />
              <span className="ml-2 text-lg font-semibold">WMS System</span>
            </div>
          </div>
          <div className="p-4 border-b border-indigo-700">
            <div className={`flex items-center p-3 rounded-lg ${roleInfo[selectedRole].color}`}>
              <User className="h-5 w-5 text-white" />
              <div className="ml-3">
                <div className="text-sm font-medium">
                  {roleInfo[selectedRole].title}
                </div>
                <div className="text-xs text-indigo-200">Phiên bản Demo</div>
              </div>
            </div>
          </div>
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1">
              {navItems.map(item => <li key={item.id}>
                  <button onClick={() => setSelectedSection(item.id)} className={`flex items-center w-full px-4 py-3 ${selectedSection === item.id ? 'bg-indigo-900 text-white' : 'text-indigo-200 hover:bg-indigo-700'}`}>
                    <span className="flex-shrink-0">{item.icon}</span>
                    <span className="ml-3">{item.name}</span>
                  </button>
                </li>)}
            </ul>
          </nav>
        </div>
        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          {/* Top Bar */}
          <div className="bg-white p-4 shadow flex items-center justify-between">
            <div className="flex items-center">
              <div className="relative">
                <Search className="h-5 w-5 mr-2" />
                <input type="text" placeholder="Tìm kiếm..." className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-500 hover:text-indigo-600 relative">
                <BellIcon className="h-6 w-6" />
                <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center space-x-2">
                <div className="bg-indigo-100 p-2 rounded-full">
                  <User className="h-6 w-6 text-indigo-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">
                    {selectedRole === 'admin' && 'Nguyễn Ngọc Luy'}
                    {selectedRole === 'warehouse' && 'Nguyễn Văn Kho'}
                    {selectedRole === 'team_leader' && 'Lê Văn Tổ Trưởng'}
                    {selectedRole === 'sales' && 'Trần Thị Kinh Doanh'}
                  </div>
                  <div className="text-xs text-gray-500">
                    {roleInfo[selectedRole].title}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Content Area */}
          <div className="p-6">
            {selectedSection === 'dashboard' && <DashboardContent role={selectedRole} />}
            {selectedSection === 'warehouse' && <WarehouseContent role={selectedRole} />}
            {selectedSection === 'production' && <ProductionContent />}
            {selectedSection === 'employees' && <EmployeesContent />}
            {selectedSection === 'reports' && <ReportsContent role={selectedRole} />}
            {selectedSection === 'inventory' && <InventoryContent role={selectedRole} />}
            {selectedSection === 'alerts' && <AlertsContent />}
            {selectedSection === 'settings' && <SettingsContent />}
          </div>
        </div>
      </div>
    </div>;
};
// Dashboard content based on role
const DashboardContent: React.FC<{
  role: Role;
}> = ({
  role
}) => {
  return <div>
      <h2 className="text-2xl font-semibold mb-6">Tổng quan hệ thống</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Tồn kho hiện tại</h3>
            <div className="bg-green-100 p-2 rounded-full">
              <PackageIcon className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800">3,245</div>
          <div className="text-sm text-gray-500 mt-1">Đơn vị sản phẩm</div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">+5.2%</span>
            <span className="text-gray-500 ml-2">so với tháng trước</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Nhập kho hôm nay</h3>
            <div className="bg-blue-100 p-2 rounded-full">
              <TruckIcon className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800">185</div>
          <div className="text-sm text-gray-500 mt-1">Đơn vị sản phẩm</div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-blue-600 font-medium">3 lô hàng</span>
            <span className="text-gray-500 ml-2">đã nhập thành công</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Xuất kho hôm nay</h3>
            <div className="bg-orange-100 p-2 rounded-full">
              <BoxIcon className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800">120</div>
          <div className="text-sm text-gray-500 mt-1">Đơn vị sản phẩm</div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-orange-600 font-medium">2 lô hàng</span>
            <span className="text-gray-500 ml-2">đã xuất thành công</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-gray-700">Hoạt động gần đây</h3>
            <button className="text-sm text-indigo-600 hover:text-indigo-800">
              Xem tất cả
            </button>
          </div>
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="bg-blue-100 p-2 rounded-full mr-3">
                <TruckIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-sm font-medium">
                  Nhập kho lô hàng #NK10052
                </div>
                <div className="text-xs text-gray-500">
                  Hôm nay, 10:25 AM - Nguyễn Văn Kho
                </div>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-orange-100 p-2 rounded-full mr-3">
                <BoxIcon className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="text-sm font-medium">
                  Xuất kho lô hàng #XK10035
                </div>
                <div className="text-xs text-gray-500">
                  Hôm nay, 09:15 AM - Trần Thị B
                </div>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-yellow-100 p-2 rounded-full mr-3">
                <ClipboardListIcon className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-sm font-medium">
                  Kiểm kê kho A hoàn thành
                </div>
                <div className="text-xs text-gray-500">
                  Hôm qua, 16:30 PM - Lê Văn C
                </div>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-red-100 p-2 rounded-full mr-3">
                <AlertCircleIcon className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <div className="text-sm font-medium">
                  Cảnh báo: Sản phẩm NPK sắp hết hàng
                </div>
                <div className="text-xs text-gray-500">
                  Hôm qua, 14:20 PM - Hệ thống
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Trạng thái kho</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium">Kho A</span>
                <span className="text-xs font-medium text-green-600">75%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{
                width: '75%'
              }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium">Kho B</span>
                <span className="text-xs font-medium text-yellow-600">82%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-yellow-600 h-2 rounded-full" style={{
                width: '82%'
              }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium">Kho C</span>
                <span className="text-xs font-medium text-red-600">92%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-red-600 h-2 rounded-full" style={{
                width: '92%'
              }}></div>
              </div>
            </div>
          </div>
          {role === 'admin' && <div className="mt-6">
              <h4 className="font-medium text-gray-700 mb-3">
                Phân bổ sản phẩm
              </h4>
              <div className="bg-gray-100 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">NPK</span>
                  <span className="text-xs font-medium">45%</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">Ure</span>
                  <span className="text-xs font-medium">30%</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">DAP</span>
                  <span className="text-xs font-medium">15%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Khác</span>
                  <span className="text-xs font-medium">10%</span>
                </div>
              </div>
            </div>}
        </div>
      </div>
      {role === 'admin' && <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">
            Tổng quan hệ thống
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <UsersIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Người dùng</span>
              </div>
              <div className="mt-2 text-2xl font-bold">24</div>
              <div className="text-xs text-gray-500">Người dùng hoạt động</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <BarChart3Icon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Sản phẩm</span>
              </div>
              <div className="mt-2 text-2xl font-bold">12</div>
              <div className="text-xs text-gray-500">Loại sản phẩm</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <GaugeIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Hiệu suất</span>
              </div>
              <div className="mt-2 text-2xl font-bold">98.2%</div>
              <div className="text-xs text-gray-500">Thời gian hoạt động</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <AlertCircleIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Cảnh báo</span>
              </div>
              <div className="mt-2 text-2xl font-bold">3</div>
              <div className="text-xs text-gray-500">Cần xử lý</div>
            </div>
          </div>
        </div>}
      {role === 'team_leader' && <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Quản lý nhân sự</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <UsersIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Nhân viên</span>
              </div>
              <div className="mt-2 text-2xl font-bold">8</div>
              <div className="text-xs text-gray-500">Trong nhóm của bạn</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <ClockIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Điểm danh</span>
              </div>
              <div className="mt-2 text-2xl font-bold">7/8</div>
              <div className="text-xs text-gray-500">Có mặt hôm nay</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <CalendarIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Nghỉ phép</span>
              </div>
              <div className="mt-2 text-2xl font-bold">1</div>
              <div className="text-xs text-gray-500">Đơn chờ duyệt</div>
            </div>
          </div>
        </div>}
    </div>;
};
// Warehouse content based on role
const WarehouseContent: React.FC<{
  role: Role;
}> = ({
  role
}) => {
  return <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Quản lý kho hàng</h2>
        <div className="flex space-x-2">
          {(role === 'admin' || role === 'warehouse') && <>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center">
                <TruckIcon className="h-5 w-5 mr-2" />
                Nhập kho
              </button>
              <button className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center">
                <BoxIcon className="h-5 w-5 mr-2" />
                Xuất kho
              </button>
            </>}
          <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center">
            <Search className="h-5 w-5 mr-2" />
            Tìm kiếm
          </button>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-medium">Danh sách sản phẩm trong kho</h3>
          <div className="flex space-x-2">
            <select className="border border-gray-300 rounded px-3 py-1 text-sm">
              <option>Tất cả kho</option>
              <option>Kho A</option>
              <option>Kho B</option>
              <option>Kho C</option>
            </select>
            <select className="border border-gray-300 rounded px-3 py-1 text-sm">
              <option>Tất cả sản phẩm</option>
              <option>NPK</option>
              <option>Ure</option>
              <option>DAP</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mã sản phẩm
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tên sản phẩm
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loại
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vị trí
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Số lượng
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Đơn vị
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
                <td className="px-6 py-4 whitespace-nowrap">SP001</td>
                <td className="px-6 py-4 whitespace-nowrap">NPK 16-16-8</td>
                <td className="px-6 py-4 whitespace-nowrap">Phân bón</td>
                <td className="px-6 py-4 whitespace-nowrap">Kho A - A1</td>
                <td className="px-6 py-4 whitespace-nowrap">1,200</td>
                <td className="px-6 py-4 whitespace-nowrap">Bao</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Còn hàng
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button className="mr-2">Chi tiết</button>
                  {(role === 'admin' || role === 'warehouse') && <button>Cập nhật</button>}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">SP002</td>
                <td className="px-6 py-4 whitespace-nowrap">Ure</td>
                <td className="px-6 py-4 whitespace-nowrap">Phân bón</td>
                <td className="px-6 py-4 whitespace-nowrap">Kho A - A2</td>
                <td className="px-6 py-4 whitespace-nowrap">850</td>
                <td className="px-6 py-4 whitespace-nowrap">Bao</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Còn hàng
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button className="mr-2">Chi tiết</button>
                  {(role === 'admin' || role === 'warehouse') && <button>Cập nhật</button>}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">SP003</td>
                <td className="px-6 py-4 whitespace-nowrap">DAP</td>
                <td className="px-6 py-4 whitespace-nowrap">Phân bón</td>
                <td className="px-6 py-4 whitespace-nowrap">Kho B - B1</td>
                <td className="px-6 py-4 whitespace-nowrap">320</td>
                <td className="px-6 py-4 whitespace-nowrap">Bao</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Sắp hết
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button className="mr-2">Chi tiết</button>
                  {(role === 'admin' || role === 'warehouse') && <button>Cập nhật</button>}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">SP004</td>
                <td className="px-6 py-4 whitespace-nowrap">Kali</td>
                <td className="px-6 py-4 whitespace-nowrap">Phân bón</td>
                <td className="px-6 py-4 whitespace-nowrap">Kho B - B2</td>
                <td className="px-6 py-4 whitespace-nowrap">0</td>
                <td className="px-6 py-4 whitespace-nowrap">Bao</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                    Hết hàng
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button className="mr-2">Chi tiết</button>
                  {(role === 'admin' || role === 'warehouse') && <button>Cập nhật</button>}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 sm:px-6 flex justify-between items-center">
          <div className="text-sm text-gray-700">
            Hiển thị <span className="font-medium">1</span> đến{' '}
            <span className="font-medium">4</span> của{' '}
            <span className="font-medium">12</span> sản phẩm
          </div>
          <div className="flex space-x-2">
            <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700">
              Trước
            </button>
            <button className="px-3 py-1 border border-gray-300 rounded-md bg-indigo-50 text-sm font-medium text-indigo-600">
              1
            </button>
            <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700">
              2
            </button>
            <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700">
              3
            </button>
            <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700">
              Sau
            </button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <h3 className="font-medium text-gray-700 mb-4">Sơ đồ kho</h3>
          <div className="border border-gray-200 rounded-lg p-4 h-64 bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="text-gray-400 mb-2">
                <PackageIcon className="h-12 w-12 mx-auto" />
              </div>
              <p className="text-gray-500">Sơ đồ kho sẽ hiển thị tại đây</p>
              <p className="text-sm text-gray-400 mt-1">
                Chọn kho để xem chi tiết
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-medium text-gray-700 mb-4">Thông tin kho</h3>
          <div className="space-y-4">
            <div>
              <div className="text-sm text-gray-500">Tổng số lượng kho:</div>
              <div className="font-medium">3 kho</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Tổng diện tích:</div>
              <div className="font-medium">5,000 m²</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Tổng sức chứa:</div>
              <div className="font-medium">10,000 đơn vị</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Đã sử dụng:</div>
              <div className="font-medium">6,420 đơn vị (64.2%)</div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Tình trạng sử dụng
            </h4>
            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
              <div className="bg-indigo-600 h-2.5 rounded-full" style={{
              width: '64.2%'
            }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
// Production content
const ProductionContent: React.FC = () => {
  return <div>
      <h2 className="text-2xl font-semibold mb-6">Quản lý sản xuất</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Kế hoạch sản xuất</h3>
            <div className="bg-blue-100 p-2 rounded-full">
              <ClipboardListIcon className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800">5</div>
          <div className="text-sm text-gray-500 mt-1">
            Kế hoạch đang thực hiện
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-blue-600 font-medium">85%</span>
            <span className="text-gray-500 ml-2">
              hoàn thành mục tiêu tháng
            </span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Đơn hàng sản xuất</h3>
            <div className="bg-green-100 p-2 rounded-full">
              <TruckIcon className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800">12</div>
          <div className="text-sm text-gray-500 mt-1">
            Đơn hàng đang thực hiện
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">3 đơn hàng</span>
            <span className="text-gray-500 ml-2">hoàn thành hôm nay</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Hiệu suất sản xuất</h3>
            <div className="bg-purple-100 p-2 rounded-full">
              <GaugeIcon className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800">92.5%</div>
          <div className="text-sm text-gray-500 mt-1">Hiệu suất trung bình</div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-purple-600 font-medium">+2.3%</span>
            <span className="text-gray-500 ml-2">so với tháng trước</span>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-medium">Lịch sản xuất</h3>
          <div className="flex space-x-2">
            <button className="bg-indigo-600 text-white px-3 py-1 rounded text-sm">
              Thêm kế hoạch
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mã KH
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sản phẩm
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Số lượng
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày bắt đầu
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dự kiến hoàn thành
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tiến độ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">KH001</td>
                <td className="px-6 py-4 whitespace-nowrap">NPK 16-16-8</td>
                <td className="px-6 py-4 whitespace-nowrap">2,000 bao</td>
                <td className="px-6 py-4 whitespace-nowrap">10/05/2023</td>
                <td className="px-6 py-4 whitespace-nowrap">15/05/2023</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Đang sản xuất
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-green-600 h-2.5 rounded-full" style={{
                    width: '70%'
                  }}></div>
                  </div>
                  <div className="text-xs mt-1 text-gray-500">
                    70% hoàn thành
                  </div>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">KH002</td>
                <td className="px-6 py-4 whitespace-nowrap">Ure</td>
                <td className="px-6 py-4 whitespace-nowrap">1,500 bao</td>
                <td className="px-6 py-4 whitespace-nowrap">08/05/2023</td>
                <td className="px-6 py-4 whitespace-nowrap">12/05/2023</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Đang sản xuất
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-green-600 h-2.5 rounded-full" style={{
                    width: '90%'
                  }}></div>
                  </div>
                  <div className="text-xs mt-1 text-gray-500">
                    90% hoàn thành
                  </div>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">KH003</td>
                <td className="px-6 py-4 whitespace-nowrap">DAP</td>
                <td className="px-6 py-4 whitespace-nowrap">1,000 bao</td>
                <td className="px-6 py-4 whitespace-nowrap">12/05/2023</td>
                <td className="px-6 py-4 whitespace-nowrap">18/05/2023</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Chuẩn bị
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-yellow-600 h-2.5 rounded-full" style={{
                    width: '10%'
                  }}></div>
                  </div>
                  <div className="text-xs mt-1 text-gray-500">
                    10% hoàn thành
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>;
};
// Employees content
const EmployeesContent: React.FC = () => {
  return <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Quản lý nhân viên</h2>
        <div className="flex space-x-2">
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center">
            <UsersIcon className="h-5 w-5 mr-2" />
            Thêm nhân viên
          </button>
          <button className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center">
            <ClockIcon className="h-5 w-5 mr-2" />
            Chấm công
          </button>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-medium">Danh sách nhân viên</h3>
          <div className="flex space-x-2">
            <select className="border border-gray-300 rounded px-3 py-1 text-sm">
              <option>Tất cả bộ phận</option>
              <option>Kho</option>
              <option>Sản xuất</option>
              <option>Kinh doanh</option>
            </select>
            <select className="border border-gray-300 rounded px-3 py-1 text-sm">
              <option>Tất cả trạng thái</option>
              <option>Có mặt</option>
              <option>Vắng mặt</option>
              <option>Đi trễ</option>
              <option>Nghỉ phép</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nhân viên
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bộ phận
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Chức vụ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Giờ vào
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Giờ ra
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
                    <div className="bg-gray-100 p-2 rounded-full">
                      <User className="h-5 w-5 text-gray-500" />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        Nguyễn Văn A
                      </div>
                      <div className="text-sm text-gray-500">NV1001</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">Kho</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">Nhân viên kho</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Có mặt
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  07:55
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  --:--
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button className="text-indigo-600 hover:text-indigo-900">
                    Chi tiết
                  </button>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="bg-gray-100 p-2 rounded-full">
                      <User className="h-5 w-5 text-gray-500" />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        Trần Thị B
                      </div>
                      <div className="text-sm text-gray-500">NV1002</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">Kho</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">Nhân viên kho</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Đi trễ
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  08:10
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  --:--
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button className="text-indigo-600 hover:text-indigo-900">
                    Chi tiết
                  </button>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="bg-gray-100 p-2 rounded-full">
                      <User className="h-5 w-5 text-gray-500" />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        Lê Văn C
                      </div>
                      <div className="text-sm text-gray-500">NV1003</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">Sản xuất</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">Công nhân</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                    Vắng mặt
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  --:--
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  --:--
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button className="text-indigo-600 hover:text-indigo-900">
                    Chi tiết
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <h3 className="font-medium text-gray-700 mb-4">Lịch làm việc</h3>
          <div className="border border-gray-200 rounded-lg p-4 h-64 bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="text-gray-400 mb-2">
                <CalendarIcon className="h-12 w-12 mx-auto" />
              </div>
              <p className="text-gray-500">Lịch làm việc sẽ hiển thị tại đây</p>
              <p className="text-sm text-gray-400 mt-1">
                Chọn ngày để xem chi tiết
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-medium text-gray-700 mb-4">Đơn xin nghỉ phép</h3>
          <div className="space-y-4">
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">Đỗ Thị F</div>
                  <div className="text-xs text-gray-500">Kinh doanh</div>
                </div>
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                  Đã duyệt
                </span>
              </div>
              <div className="mt-2">
                <div className="text-sm">
                  <span className="text-gray-500">Loại nghỉ:</span> Nghỉ phép
                  năm
                </div>
                <div className="text-sm">
                  <span className="text-gray-500">Thời gian:</span> 10/05/2023 -
                  12/05/2023 (3 ngày)
                </div>
              </div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">Lê Văn C</div>
                  <div className="text-xs text-gray-500">Sản xuất</div>
                </div>
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                  Đã duyệt
                </span>
              </div>
              <div className="mt-2">
                <div className="text-sm">
                  <span className="text-gray-500">Loại nghỉ:</span> Nghỉ ốm
                </div>
                <div className="text-sm">
                  <span className="text-gray-500">Thời gian:</span> 10/05/2023
                  (1 ngày)
                </div>
              </div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">Trần Thị B</div>
                  <div className="text-xs text-gray-500">Kho</div>
                </div>
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                  Đang chờ
                </span>
              </div>
              <div className="mt-2">
                <div className="text-sm">
                  <span className="text-gray-500">Loại nghỉ:</span> Nghỉ không
                  lương
                </div>
                <div className="text-sm">
                  <span className="text-gray-500">Thời gian:</span> 15/05/2023 -
                  16/05/2023 (2 ngày)
                </div>
              </div>
              <div className="mt-2 flex justify-end space-x-2">
                <button className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded hover:bg-green-200">
                  Duyệt
                </button>
                <button className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded hover:bg-red-200">
                  Từ chối
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
// Reports content based on role
const ReportsContent: React.FC<{
  role: Role;
}> = ({
  role
}) => {
  return <div>
      <h2 className="text-2xl font-semibold mb-6">Báo cáo</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Tồn kho</h3>
            <div className="bg-blue-100 p-2 rounded-full">
              <BarChart3Icon className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800">3,245</div>
          <div className="text-sm text-gray-500 mt-1">Đơn vị sản phẩm</div>
          <button className="mt-4 text-sm text-indigo-600 hover:underline">
            Xem chi tiết
          </button>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Nhập kho tháng này</h3>
            <div className="bg-green-100 p-2 rounded-full">
              <TruckIcon className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800">1,850</div>
          <div className="text-sm text-gray-500 mt-1">Đơn vị sản phẩm</div>
          <button className="mt-4 text-sm text-indigo-600 hover:underline">
            Xem chi tiết
          </button>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-700">Xuất kho tháng này</h3>
            <div className="bg-orange-100 p-2 rounded-full">
              <BoxIcon className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800">1,240</div>
          <div className="text-sm text-gray-500 mt-1">Đơn vị sản phẩm</div>
          <button className="mt-4 text-sm text-indigo-600 hover:underline">
            Xem chi tiết
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-gray-700">
              Biểu đồ nhập xuất tồn
            </h3>
            <div className="flex space-x-2">
              <select className="border border-gray-300 rounded px-3 py-1 text-sm">
                <option>Tháng này</option>
                <option>Quý này</option>
                <option>Năm nay</option>
              </select>
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 h-64 bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="text-gray-400 mb-2">
                <LineChartIcon className="h-12 w-12 mx-auto" />
              </div>
              <p className="text-gray-500">Biểu đồ sẽ hiển thị tại đây</p>
              <p className="text-sm text-gray-400 mt-1">
                Chọn khoảng thời gian để xem chi tiết
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Phân bố sản phẩm</h3>
          <div className="border border-gray-200 rounded-lg p-4 h-64 bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="text-gray-400 mb-2">
                <BarChart3Icon className="h-12 w-12 mx-auto" />
              </div>
              <p className="text-gray-500">Biểu đồ sẽ hiển thị tại đây</p>
            </div>
          </div>
        </div>
      </div>
      {role === 'admin' && <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">
            Báo cáo tài chính
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <LineChartIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Doanh thu</span>
              </div>
              <div className="mt-2 text-2xl font-bold">1.5 tỷ</div>
              <div className="text-xs text-gray-500">Tháng 5/2023</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <BarChart3Icon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Chi phí</span>
              </div>
              <div className="mt-2 text-2xl font-bold">850 triệu</div>
              <div className="text-xs text-gray-500">Tháng 5/2023</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <GaugeIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Lợi nhuận</span>
              </div>
              <div className="mt-2 text-2xl font-bold">650 triệu</div>
              <div className="text-xs text-gray-500">Tháng 5/2023</div>
            </div>
          </div>
        </div>}
      {role === 'team_leader' && <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Hiệu suất nhóm</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <UsersIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Số lượng nhân viên</span>
              </div>
              <div className="mt-2 text-2xl font-bold">8</div>
              <div className="text-xs text-gray-500">Trong nhóm</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <GaugeIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">Hiệu suất</span>
              </div>
              <div className="mt-2 text-2xl font-bold">92%</div>
              <div className="text-xs text-gray-500">Tháng 5/2023</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center">
                <ListChecksIcon className="h-5 w-5 text-indigo-600 mr-2" />
                <span className="text-sm font-medium">
                  Công việc hoàn thành
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold">45/48</div>
              <div className="text-xs text-gray-500">Tháng 5/2023</div>
            </div>
          </div>
        </div>}
    </div>;
};
// Inventory content based on role
const InventoryContent: React.FC<{
  role: Role;
}> = ({
  role
}) => {
  return <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Kiểm kê kho hàng</h2>
        <div className="flex space-x-2">
          {(role === 'admin' || role === 'warehouse') && <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center">
              <ClipboardListIcon className="h-5 w-5 mr-2" />
              Tạo phiếu kiểm kê
            </button>}
          <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center">
            <FileTextIcon className="h-5 w-5 mr-2" />
            Xuất báo cáo
          </button>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-medium">Phiếu kiểm kê gần đây</h3>
          <div className="flex space-x-2">
            <select className="border border-gray-300 rounded px-3 py-1 text-sm">
              <option>Tất cả kho</option>
              <option>Kho A</option>
              <option>Kho B</option>
              <option>Kho C</option>
            </select>
            <select className="border border-gray-300 rounded px-3 py-1 text-sm">
              <option>Tất cả trạng thái</option>
              <option>Đã hoàn thành</option>
              <option>Đang thực hiện</option>
              <option>Chờ xử lý</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mã phiếu
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kho
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày kiểm kê
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Người thực hiện
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Chênh lệch
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">KK001</td>
                <td className="px-6 py-4 whitespace-nowrap">Kho A</td>
                <td className="px-6 py-4 whitespace-nowrap">10/05/2023</td>
                <td className="px-6 py-4 whitespace-nowrap">Nguyễn Văn A</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Hoàn thành
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-green-600">+5</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button className="mr-2">Xem</button>
                  {(role === 'admin' || role === 'warehouse') && <button>Xuất báo cáo</button>}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">KK002</td>
                <td className="px-6 py-4 whitespace-nowrap">Kho B</td>
                <td className="px-6 py-4 whitespace-nowrap">08/05/2023</td>
                <td className="px-6 py-4 whitespace-nowrap">Trần Thị B</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Hoàn thành
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-red-600">-3</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button className="mr-2">Xem</button>
                  {(role === 'admin' || role === 'warehouse') && <button>Xuất báo cáo</button>}
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">KK003</td>
                <td className="px-6 py-4 whitespace-nowrap">Kho C</td>
                <td className="px-6 py-4 whitespace-nowrap">05/05/2023</td>
                <td className="px-6 py-4 whitespace-nowrap">Lê Văn C</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Đang thực hiện
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-gray-500">--</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button className="mr-2">Xem</button>
                  {(role === 'admin' || role === 'warehouse') && <button>Cập nhật</button>}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      {(role === 'admin' || role === 'warehouse' || role === 'sales') && <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
            <h3 className="font-medium text-gray-700 mb-4">
              Chênh lệch kiểm kê
            </h3>
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sản phẩm
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vị trí
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tồn hệ thống
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tồn thực tế
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Chênh lệch
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr>
                      <td className="px-4 py-3 whitespace-nowrap">
                        NPK 16-16-8
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        Kho A - A1
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">1,200</td>
                      <td className="px-4 py-3 whitespace-nowrap">1,205</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-green-600">+5</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 whitespace-nowrap">Ure</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        Kho A - A2
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">850</td>
                      <td className="px-4 py-3 whitespace-nowrap">850</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-gray-600">0</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 whitespace-nowrap">DAP</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        Kho B - B1
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">320</td>
                      <td className="px-4 py-3 whitespace-nowrap">317</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-red-600">-3</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-medium text-gray-700 mb-4">Thống kê kiểm kê</h3>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-500">
                  Tổng số phiếu kiểm kê:
                </div>
                <div className="font-medium">15 phiếu</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Đã hoàn thành:</div>
                <div className="font-medium">12 phiếu</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Đang thực hiện:</div>
                <div className="font-medium">3 phiếu</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">
                  Phát hiện chênh lệch:
                </div>
                <div className="font-medium">8 phiếu</div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Độ chính xác kiểm kê
              </h4>
              <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
                <div className="bg-green-600 h-2.5 rounded-full" style={{
              width: '98.5%'
            }}></div>
              </div>
              <div className="text-right text-xs text-gray-500">98.5%</div>
            </div>
          </div>
        </div>}
      {role === 'sales' && <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-700 mb-4">
            Yêu cầu xuất hàng
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mã yêu cầu
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Khách hàng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sản phẩm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Số lượng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày yêu cầu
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
                  <td className="px-6 py-4 whitespace-nowrap">YC001</td>
                  <td className="px-6 py-4 whitespace-nowrap">Công ty ABC</td>
                  <td className="px-6 py-4 whitespace-nowrap">NPK 16-16-8</td>
                  <td className="px-6 py-4 whitespace-nowrap">500 bao</td>
                  <td className="px-6 py-4 whitespace-nowrap">10/05/2023</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      Đã duyệt
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                    <button>Chi tiết</button>
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">YC002</td>
                  <td className="px-6 py-4 whitespace-nowrap">Công ty XYZ</td>
                  <td className="px-6 py-4 whitespace-nowrap">Ure</td>
                  <td className="px-6 py-4 whitespace-nowrap">300 bao</td>
                  <td className="px-6 py-4 whitespace-nowrap">09/05/2023</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      Chờ duyệt
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                    <button>Chi tiết</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-end">
            <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center">
              <ClipboardListIcon className="h-5 w-5 mr-2" />
              Tạo yêu cầu mới
            </button>
          </div>
        </div>}
    </div>;
};
// Alerts content
const AlertsContent: React.FC = () => {
  return <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Cảnh báo hệ thống</h2>
        <div className="flex space-x-2">
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center">
            <ListChecksIcon className="h-5 w-5 mr-2" />
            Đánh dấu đã đọc
          </button>
          <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg flex items-center">
            <Settings2Icon className="h-5 w-5 mr-2" />
            Cài đặt cảnh báo
          </button>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-medium">Cảnh báo gần đây</h3>
          <div className="flex space-x-2">
            <select className="border border-gray-300 rounded px-3 py-1 text-sm">
              <option>Tất cả loại</option>
              <option>Tồn kho</option>
              <option>Thiết bị</option>
              <option>Hệ thống</option>
            </select>
            <select className="border border-gray-300 rounded px-3 py-1 text-sm">
              <option>Tất cả mức độ</option>
              <option>Cao</option>
              <option>Trung bình</option>
              <option>Thấp</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loại
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nội dung
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Đối tượng
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thời gian
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mức độ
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
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Tồn kho
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm">Sản phẩm sắp hết hàng</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">DAP - Kho B</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  10/05/2023 14:20
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                    Cao
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                    Chưa xử lý
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button>Xử lý</button>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    Thiết bị
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm">Xe nâng cần bảo trì</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">Xe nâng XN001</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  09/05/2023 10:15
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Trung bình
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Đã xử lý
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button>Chi tiết</button>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                    Hệ thống
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm">Sao lưu dữ liệu thất bại</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">Máy chủ DB</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  08/05/2023 23:30
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                    Cao
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    Đã xử lý
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600">
                  <button>Chi tiết</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <h3 className="font-medium text-gray-700 mb-4">Thống kê cảnh báo</h3>
          <div className="border border-gray-200 rounded-lg p-4 h-64 bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="text-gray-400 mb-2">
                <BarChart3Icon className="h-12 w-12 mx-auto" />
              </div>
              <p className="text-gray-500">
                Biểu đồ cảnh báo sẽ hiển thị tại đây
              </p>
              <p className="text-sm text-gray-400 mt-1">
                Theo dõi xu hướng cảnh báo theo thời gian
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-medium text-gray-700 mb-4">Tóm tắt cảnh báo</h3>
          <div className="space-y-4">
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <div className="flex items-center justify-between">
                <div className="font-medium text-red-800">Mức độ cao</div>
                <div className="bg-red-100 p-1 rounded-full">
                  <span className="text-lg font-bold text-red-800">2</span>
                </div>
              </div>
              <div className="text-sm text-red-600 mt-1">
                1 cảnh báo chưa xử lý
              </div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              <div className="flex items-center justify-between">
                <div className="font-medium text-yellow-800">
                  Mức độ trung bình
                </div>
                <div className="bg-yellow-100 p-1 rounded-full">
                  <span className="text-lg font-bold text-yellow-800">5</span>
                </div>
              </div>
              <div className="text-sm text-yellow-600 mt-1">
                0 cảnh báo chưa xử lý
              </div>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <div className="font-medium text-blue-800">Mức độ thấp</div>
                <div className="bg-blue-100 p-1 rounded-full">
                  <span className="text-lg font-bold text-blue-800">8</span>
                </div>
              </div>
              <div className="text-sm text-blue-600 mt-1">
                0 cảnh báo chưa xử lý
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
// Settings content
const SettingsContent: React.FC = () => {
  return <div>
      <h2 className="text-2xl font-semibold mb-6">Cài đặt hệ thống</h2>
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-800">Cài đặt chung</h3>
          <p className="mt-1 text-sm text-gray-600">
            Cấu hình các thông số chung của hệ thống
          </p>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên công ty
              </label>
              <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value="Công ty Cổ Phần Hải Dương Dầu Tiếng" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email liên hệ
              </label>
              <input type="email" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value="contact@haiduong.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số điện thoại
              </label>
              <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value="028 1234 5678" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Địa chỉ
              </label>
              <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" value="Khu công nghiệp Dầu Tiếng, Bình Dương" />
            </div>
          </div>
          <div className="border-t border-gray-200 pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Logo công ty
            </label>
            <div className="flex items-center">
              <div className="bg-gray-100 p-4 rounded-lg mr-4">
                <div className="text-gray-400">
                  <PackageIcon className="h-12 w-12" />
                </div>
              </div>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm">
                Tải lên logo mới
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-800">
              Quản lý người dùng
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Cấu hình người dùng và phân quyền
            </p>
          </div>
          <div className="p-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Chế độ xác thực
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option>Xác thực nội bộ</option>
                <option>Xác thực LDAP</option>
                <option>Xác thực hai lớp</option>
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Thời gian hết hạn phiên
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option>30 phút</option>
                <option>1 giờ</option>
                <option>2 giờ</option>
                <option>8 giờ</option>
              </select>
            </div>
            <div className="flex items-center">
              <input type="checkbox" id="force_change" className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" checked />
              <label htmlFor="force_change" className="ml-2 text-sm text-gray-700">
                Yêu cầu đổi mật khẩu định kỳ
              </label>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-800">
              Cài đặt thông báo
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Cấu hình thông báo và cảnh báo
            </p>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Thông báo qua email</div>
                  <div className="text-sm text-gray-500">
                    Gửi thông báo qua email khi có cảnh báo
                  </div>
                </div>
                <div className="relative inline-block w-10 mr-2 align-middle select-none">
                  <input type="checkbox" id="toggle1" className="sr-only" checked />
                  <div className="block bg-gray-300 w-10 h-6 rounded-full"></div>
                  <div className="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition transform translate-x-4"></div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Thông báo trên trình duyệt</div>
                  <div className="text-sm text-gray-500">
                    Hiển thị thông báo trên trình duyệt
                  </div>
                </div>
                <div className="relative inline-block w-10 mr-2 align-middle select-none">
                  <input type="checkbox" id="toggle2" className="sr-only" checked />
                  <div className="block bg-gray-300 w-10 h-6 rounded-full"></div>
                  <div className="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition transform translate-x-4"></div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Thông báo SMS</div>
                  <div className="text-sm text-gray-500">
                    Gửi thông báo qua SMS cho cảnh báo khẩn cấp
                  </div>
                </div>
                <div className="relative inline-block w-10 mr-2 align-middle select-none">
                  <input type="checkbox" id="toggle3" className="sr-only" />
                  <div className="block bg-gray-300 w-10 h-6 rounded-full"></div>
                  <div className="dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg mr-3">
          Hủy
        </button>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg">
          Lưu thay đổi
        </button>
      </div>
    </div>;
};
export default DemoPage;