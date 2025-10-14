import apiService from './ApiService';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  priority: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
  userId?: number;
  userName: string;
}

export interface CreateNotificationRequest {
  title: string;
  message: string;
  type?: string;
  priority?: string;
  userId?: number;
}

export interface NotificationStats {
  total: number;
  unread: number;
  today: number;
  byType: Array<{ type: string; count: number }>;
  byPriority: Array<{ priority: string; count: number }>;
}

class NotificationService {
  // Lấy tất cả thông báo
  async getAllNotifications(): Promise<Notification[]> {
    try {
      const response = await apiService.get('/notification/all') as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch notifications');
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  // Lấy thông báo của user
  async getUserNotifications(userId: number): Promise<Notification[]> {
    try {
      const response = await apiService.get(`/notification/user/${userId}`) as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch user notifications');
      }
    } catch (error) {
      console.error('Error fetching user notifications:', error);
      throw error;
    }
  }

  // Tạo thông báo mới
  async createNotification(request: CreateNotificationRequest): Promise<{ id: number }> {
    try {
      const response = await apiService.post('/notification/create', request) as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to create notification');
      }
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Đánh dấu đã đọc
  async markAsRead(id: number): Promise<void> {
    try {
      const response = await apiService.put(`/notification/${id}/read`, {}) as any;
      if (!response.success) {
        throw new Error(response.message || 'Failed to mark notification as read');
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  // Đánh dấu chưa đọc
  async markAsUnread(id: number): Promise<void> {
    try {
      const response = await apiService.put(`/notification/${id}/unread`, {}) as any;
      if (!response.success) {
        throw new Error(response.message || 'Failed to mark notification as unread');
      }
    } catch (error) {
      console.error('Error marking notification as unread:', error);
      throw error;
    }
  }

  // Xóa thông báo
  async deleteNotification(id: number): Promise<void> {
    try {
      const response = await apiService.delete(`/notification/${id}`) as any;
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete notification');
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  // Đánh dấu tất cả đã đọc
  async markAllAsRead(userId?: number): Promise<void> {
    try {
      const response = await apiService.put('/notification/mark-all-read', { userId }) as any;
      if (!response.success) {
        throw new Error(response.message || 'Failed to mark all notifications as read');
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  // Lấy thống kê thông báo
  async getNotificationStats(): Promise<NotificationStats> {
    try {
      const response = await apiService.get('/notification/stats') as any;
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch notification stats');
      }
    } catch (error) {
      console.error('Error fetching notification stats:', error);
      throw error;
    }
  }
}

export default new NotificationService();
