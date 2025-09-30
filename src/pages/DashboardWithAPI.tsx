import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { BarChart3Icon, PackageIcon, TruckIcon, UsersIcon, AlertCircleIcon, ClipboardListIcon, ArrowUpIcon, ArrowDownIcon, LayoutDashboardIcon, CalendarIcon, PieChartIcon, TrendingUpIcon, ClockIcon, InfoIcon, User, RefreshCwIcon } from 'lucide-react';
import { apiService } from '../services/ApiService';
import { toast } from 'sonner';

// Types for dashboard data
interface DashboardStats {
  totalProducts: number;
  totalUsers: number;
  totalWarehouses: number;
  activeProducts: number;
  activeUsers: number;
  totalStockValue: number;
  lowStockProducts: number;
  recentActivities: Activity[];
  alerts: Alert[];
  monthlySales: MonthlySales[];
  topProducts: TopProduct[];
  warehouseUtilization: WarehouseUtilization[];
}

interface Activity {
  id: number;
  action: string;
  description: string;
  quantity: string;
  user: string;
  time: string;
  type: string;
}

interface Alert {
  id: number;
  alertType: string;
  message: string;
  severity: string;
  entityType: string;
  createdAt: string;
  isRead: boolean;
}

interface MonthlySales {
  month: string;
  sales: number;
  orders: number;
  growth: number;
}

interface TopProduct {
  rank: number;
  productName: string;
  productCode: string;
  sales: number;
  growth: number;
}

interface WarehouseUtilization {
  warehouseName: string;
  capacity: number;
  used: number;
  available: number;
  status: string;
}

const Dashboard: React.FC = () => {
  const { currentUser } = useUser();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.getDashboardStats();
      setStats(response);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Không thể tải dữ liệu dashboard');
      setStats(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchDashboardData();
  };

  // Different dashboard content based on user role
  const renderDashboardContent = () => {
    switch (currentUser?.role) {
      case 'admin':
        return <AdminDashboard stats={stats} isLoading={isLoading} />;
      case 'warehouse':
        return <WarehouseStaffDashboard stats={stats} isLoading={isLoading} />;
      case 'team_leader':
        return <TeamLeaderDashboard stats={stats} isLoading={isLoading} />;
      case 'sales':
        return <SalesDashboard stats={stats} isLoading={isLoading} />;
      default:
        return <div>Vui lòng đăng nhập để xem nội dung</div>;
    }
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Bảng điều khiển</h1>
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
        >
          <RefreshCwIcon className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>
      {renderDashboardContent()}
    </div>
  );
};

const AdminDashboard: React.FC<{ stats: DashboardStats | null; isLoading: boolean }> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCwIcon className="h-8 w-8 animate-spin text-gray-500" />
        <span className="ml-2 text-gray-500">Đang tải dữ liệu...</span>
      </div>
    );
  }

  if (!stats) {
    return <div>Không có dữ liệu</div>;
  }

  const statsCards = [
    {
      title: 'Tổng sản phẩm',
      value: stats?.totalProducts?.toLocaleString() || '0',
      icon: <PackageIcon />,
      change: '+12%',
      changeType: 'increase',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-600'
    },
    {
      title: 'Tồn kho',
      value: `${((stats?.totalStockValue || 0) / 1000000).toFixed(1)}M VNĐ`,
      icon: <BarChart3Icon />,
      change: '-3%',
      changeType: 'decrease',
      bgColor: 'bg-green-100',
      textColor: 'text-green-600'
    },
    {
      title: 'Đơn hàng',
      value: '245',
      icon: <ClipboardListIcon />,
      change: '+18%',
      changeType: 'increase',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-600'
    },
    {
      title: 'Nhân viên',
      value: stats?.totalUsers?.toString() || '0',
      icon: <UsersIcon />,
      change: '+2',
      changeType: 'increase',
      bgColor: 'bg-orange-100',
      textColor: 'text-orange-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <div className="flex items-center mt-2">
                  {stat.changeType === 'increase' ? (
                    <ArrowUpIcon className="h-4 w-4 text-green-500" />
                  ) : (
                    <ArrowDownIcon className="h-4 w-4 text-red-500" />
                  )}
                  <span className={`text-sm ml-1 ${stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </span>
                </div>
              </div>
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <div className={stat.textColor}>
                  {stat.icon}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Hoạt động gần đây</h3>
          <div className="space-y-4">
            {stats?.recentActivities?.slice(0, 5).map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                    <ClockIcon className="h-4 w-4 text-indigo-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                  <p className="text-sm text-gray-500">{activity.description}</p>
                  <p className="text-xs text-gray-400">{activity.user} • {activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cảnh báo</h3>
          <div className="space-y-3">
            {stats?.alerts?.slice(0, 5).map((alert) => (
              <div key={alert.id} className={`p-3 rounded-lg border-l-4 ${
                alert.severity === 'High' ? 'border-red-500 bg-red-50' :
                alert.severity === 'Medium' ? 'border-yellow-500 bg-yellow-50' :
                'border-blue-500 bg-blue-50'
              }`}>
                <p className="text-sm font-medium text-gray-900">{alert.alertType}</p>
                <p className="text-sm text-gray-600">{alert.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(alert.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sản phẩm bán chạy</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Xếp hạng</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sản phẩm</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doanh thu</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tăng trưởng</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stats?.topProducts?.map((product) => (
                <tr key={product.rank}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{product.rank}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>
                      <div className="font-medium">{product.productName}</div>
                      <div className="text-gray-500">{product.productCode}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {product.sales.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      product.growth >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {product.growth >= 0 ? '+' : ''}{product.growth}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const WarehouseStaffDashboard: React.FC<{ stats: DashboardStats | null; isLoading: boolean }> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCwIcon className="h-8 w-8 animate-spin text-gray-500" />
        <span className="ml-2 text-gray-500">Đang tải dữ liệu...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Dashboard Nhân viên kho</h3>
        <p className="text-gray-600">Chào mừng bạn đến với hệ thống quản lý kho!</p>
      </div>
    </div>
  );
};

const TeamLeaderDashboard: React.FC<{ stats: DashboardStats | null; isLoading: boolean }> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCwIcon className="h-8 w-8 animate-spin text-gray-500" />
        <span className="ml-2 text-gray-500">Đang tải dữ liệu...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Dashboard Tổ trưởng</h3>
        <p className="text-gray-600">Chào mừng bạn đến với hệ thống quản lý kho!</p>
      </div>
    </div>
  );
};

const SalesDashboard: React.FC<{ stats: DashboardStats | null; isLoading: boolean }> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCwIcon className="h-8 w-8 animate-spin text-gray-500" />
        <span className="ml-2 text-gray-500">Đang tải dữ liệu...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Dashboard Nhân viên kinh doanh</h3>
        <p className="text-gray-600">Chào mừng bạn đến với hệ thống quản lý kho!</p>
      </div>
    </div>
  );
};

export default Dashboard;
