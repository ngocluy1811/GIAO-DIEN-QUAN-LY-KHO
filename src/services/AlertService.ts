import apiService from './ApiService';

export interface Alert {
  id: string;
  type: string;
  title: string;
  message: string;
  priority: string;
  productId?: number;
  productName?: string;
  currentStock?: number;
  unit?: string;
  threshold?: number;
  expiryDate?: string;
  daysUntilExpiry?: number;
  daysOverdue?: number;
  taskId?: number;
  cellId?: number;
  cellName?: string;
  scheduledDate?: string;
  daysUntilMaintenance?: number;
  checkId?: number;
  warehouseName?: string;
  daysUntilCheck?: number;
  createdAt: string;
  isResolved: boolean;
}

export interface AlertStats {
  total: number;
  lowStock: number;
  expiry: number;
  expired: number;
  maintenance: number;
  inventoryCheck: number;
  critical: number;
  high: number;
  medium: number;
}

export interface ResolveAlertRequest {
  alertId: string;
  alertType: string;
  resolvedBy: string;
  resolution: string;
}

export interface AlertResolution {
  id: number;
  alertId: string;
  alertType: string;
  resolvedBy: string;
  resolution: string;
  resolvedAt: string;
  createdAt: string;
}

class AlertService {
  // Lấy tất cả cảnh báo
  async getAllAlerts(): Promise<Alert[]> {
    try {
      const response = await apiService.get('/alert/all') as any;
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

  // Lấy thống kê cảnh báo
  async getAlertStats(): Promise<AlertStats> {
    try {
      const response = await apiService.get('/alert/stats') as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch alert stats');
      }
    } catch (error) {
      console.error('Error fetching alert stats:', error);
      throw error;
    }
  }

  // Giải quyết cảnh báo
  async resolveAlert(request: ResolveAlertRequest): Promise<void> {
    try {
      const response = await apiService.post('/alert/resolve', request) as any;
      if (!response.success) {
        throw new Error(response.message || 'Failed to resolve alert');
      }
    } catch (error) {
      console.error('Error resolving alert:', error);
      throw error;
    }
  }

  // Lấy danh sách giải quyết cảnh báo
  async getAlertResolutions(): Promise<AlertResolution[]> {
    try {
      const response = await apiService.get('/alert/resolutions') as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch alert resolutions');
      }
    } catch (error) {
      console.error('Error fetching alert resolutions:', error);
      throw error;
    }
  }

  // Lọc cảnh báo theo loại
  filterAlertsByType(alerts: Alert[], type: string): Alert[] {
    return alerts.filter(alert => alert.type === type);
  }

  // Lọc cảnh báo theo mức độ ưu tiên
  filterAlertsByPriority(alerts: Alert[], priority: string): Alert[] {
    return alerts.filter(alert => alert.priority === priority);
  }

  // Lấy cảnh báo chưa giải quyết
  getUnresolvedAlerts(alerts: Alert[]): Alert[] {
    return alerts.filter(alert => !alert.isResolved);
  }

  // Sắp xếp cảnh báo theo mức độ ưu tiên
  sortAlertsByPriority(alerts: Alert[]): Alert[] {
    const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    return alerts.sort((a, b) => {
      const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
      const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 0;
      return bPriority - aPriority;
    });
  }
}

export default new AlertService();
