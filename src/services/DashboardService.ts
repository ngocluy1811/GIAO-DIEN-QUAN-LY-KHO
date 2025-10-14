import apiService from './ApiService';

export interface OverviewData {
  totalProducts: {
    value: number;
    growth: string;
    trend: string;
  };
  inventory: {
    value: string;
    growth: string;
    trend: string;
  };
  totalOrders: {
    value: number;
    growth: string;
    trend: string;
  };
  totalEmployees: {
    value: number;
    growth: string;
    trend: string;
  };
}

export interface RecentActivity {
  type: string;
  description: string;
  user: string;
  date: string;
}

export interface Alert {
  productName: string;
  currentStock?: number;
  unit?: string;
  expiryDate?: string;
  alertType: string;
}

export interface BestSellingProduct {
  rank: number;
  productName: string;
  productId: number;
  revenue: string;
  growth: string;
  totalQuantity: number;
}

export interface SalesAnalytics {
  currentMonthRevenue: string;
  lastMonthRevenue: string;
  growth: string;
  trend: string;
}

class DashboardService {
  // Lấy dữ liệu tổng quan
  async getOverview(): Promise<OverviewData> {
    try {
      const response = await apiService.get('/dashboard/overview') as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch overview data');
      }
    } catch (error) {
      console.error('Error fetching overview data:', error);
      throw error;
    }
  }

  // Lấy hoạt động gần đây
  async getRecentActivities(): Promise<RecentActivity[]> {
    try {
      const response = await apiService.get('/dashboard/recent-activities') as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch recent activities');
      }
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      throw error;
    }
  }

  // Lấy cảnh báo
  async getAlerts(): Promise<Alert[]> {
    try {
      const response = await apiService.get('/dashboard/alerts') as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch alerts');
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
      throw error;
    }
  }

  // Lấy sản phẩm bán chạy
  async getBestSellingProducts(): Promise<BestSellingProduct[]> {
    try {
      const response = await apiService.get('/dashboard/best-selling-products') as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch best selling products');
      }
    } catch (error) {
      console.error('Error fetching best selling products:', error);
      throw error;
    }
  }

  // Lấy phân tích bán hàng
  async getSalesAnalytics(): Promise<SalesAnalytics> {
    try {
      const response = await apiService.get('/dashboard/sales-analytics') as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch sales analytics');
      }
    } catch (error) {
      console.error('Error fetching sales analytics:', error);
      throw error;
    }
  }
}

export default new DashboardService();