import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  DollarSign, 
  ShoppingCart, 
  Users,
  AlertTriangle,
  Activity,
  BarChart3
} from 'lucide-react';
import DashboardService, { 
  OverviewData, 
  RecentActivity, 
  Alert, 
  BestSellingProduct, 
  SalesAnalytics 
} from '../services/DashboardService';

const Dashboard: React.FC = () => {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [bestSellingProducts, setBestSellingProducts] = useState<BestSellingProduct[]>([]);
  const [salesAnalytics, setSalesAnalytics] = useState<SalesAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [overviewData, activitiesData, alertsData, bestSellingData, salesData] = await Promise.all([
        DashboardService.getOverview(),
        DashboardService.getRecentActivities(),
        DashboardService.getAlerts(),
        DashboardService.getBestSellingProducts(),
        DashboardService.getSalesAnalytics()
      ]);

      setOverview(overviewData);
      setRecentActivities(activitiesData);
      setAlerts(alertsData);
      setBestSellingProducts(bestSellingData);
      setSalesAnalytics(salesData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    return trend === 'up' ? (
      <TrendingUp className="w-4 h-4 text-green-500" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-500" />
    );
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'Nhập kho':
        return <Package className="w-4 h-4 text-blue-500" />;
      case 'Xuất kho':
        return <ShoppingCart className="w-4 h-4 text-green-500" />;
      case 'Kiểm kê':
        return <BarChart3 className="w-4 h-4 text-purple-500" />;
      case 'Chấm công':
        return <Users className="w-4 h-4 text-orange-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Tổng quan</h1>
        <p className="text-gray-600">Bảng điều khiển</p>
      </div>

      {/* Overview Cards */}
      {overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tổng sản phẩm</p>
                <p className="text-2xl font-bold text-gray-900">{overview.totalProducts.value}</p>
                <div className="flex items-center mt-2">
                  {getTrendIcon(overview.totalProducts.trend)}
                  <span className="text-sm text-green-600 ml-1">{overview.totalProducts.growth}</span>
                </div>
              </div>
              <Package className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tồn kho</p>
                <p className="text-2xl font-bold text-gray-900">{overview.inventory.value}</p>
                <div className="flex items-center mt-2">
                  {getTrendIcon(overview.inventory.trend)}
                  <span className="text-sm text-red-600 ml-1">{overview.inventory.growth}</span>
                </div>
              </div>
              <BarChart3 className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Đơn hàng</p>
                <p className="text-2xl font-bold text-gray-900">{overview.totalOrders.value}</p>
                <div className="flex items-center mt-2">
                  {getTrendIcon(overview.totalOrders.trend)}
                  <span className="text-sm text-green-600 ml-1">{overview.totalOrders.growth}</span>
                </div>
              </div>
              <ShoppingCart className="w-8 h-8 text-purple-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Nhân viên</p>
                <p className="text-2xl font-bold text-gray-900">{overview.totalEmployees.value}</p>
                <div className="flex items-center mt-2">
                  {getTrendIcon(overview.totalEmployees.trend)}
                  <span className="text-sm text-green-600 ml-1">{overview.totalEmployees.growth}</span>
                </div>
              </div>
              <Users className="w-8 h-8 text-orange-500" />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Hoạt động gần đây</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3">
                  {getActivityIcon(activity.type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.type}</p>
                    <p className="text-sm text-gray-500">{activity.description}</p>
                    <p className="text-xs text-gray-400">by {activity.user} • {activity.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Cảnh báo</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {alerts.map((alert, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-red-900">{alert.productName}</p>
                    {alert.alertType === 'LowStock' && (
                      <p className="text-sm text-red-700">
                        Tồn kho thấp: {alert.currentStock} {alert.unit}
                      </p>
                    )}
                    {alert.alertType === 'Expiry' && (
                      <p className="text-sm text-red-700">
                        Hết hạn: {alert.expiryDate}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Best Selling Products */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Sản phẩm bán chạy</h3>
        </div>
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sản phẩm</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doanh thu</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tăng trưởng</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bestSellingProducts.map((product) => (
                  <tr key={product.rank}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{product.rank}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{product.productName}</div>
                        <div className="text-sm text-gray-500">ID: {product.productId}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.revenue}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getTrendIcon('up')}
                        <span className="text-sm text-green-600 ml-1">{product.growth}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Sales Analytics */}
      {salesAnalytics && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Phân tích bán hàng</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">Doanh thu tháng này</p>
                <p className="text-2xl font-bold text-gray-900">{salesAnalytics.currentMonthRevenue}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Doanh thu tháng trước</p>
                <p className="text-2xl font-bold text-gray-900">{salesAnalytics.lastMonthRevenue}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Tăng trưởng</p>
                <div className="flex items-center justify-center">
                  {getTrendIcon(salesAnalytics.trend)}
                  <span className="text-2xl font-bold text-green-600 ml-2">{salesAnalytics.growth}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;