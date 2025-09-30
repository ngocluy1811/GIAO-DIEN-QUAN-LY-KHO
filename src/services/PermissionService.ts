import { apiService } from './ApiService';

export interface Permission {
  id: number;
  name: string;
  description: string;
  category: string;
  isActive: boolean;
}

export interface UserPermission {
  permissionId: number;
  isGranted: boolean;
  grantedAt: string;
  grantedBy: number | null;
}

export interface UpdateUserPermissionsRequest {
  permissionIds: number[];
}

class PermissionService {
  private baseUrl = '/permissions';

  // Get all permissions
  async getPermissions(): Promise<Permission[]> {
    try {
      const response = await apiService.get<Permission[]>(this.baseUrl);
      return response;
    } catch (error) {
      console.error('Error fetching permissions:', error);
      return [];
    }
  }

  // Get user permissions
  async getUserPermissions(userId: number): Promise<UserPermission[]> {
    try {
      const response = await apiService.get<UserPermission[]>(`${this.baseUrl}/user/${userId}`);
      return response;
    } catch (error) {
      console.error('Error fetching user permissions:', error);
      return [];
    }
  }

  // Update user permissions
  async updateUserPermissions(userId: number, permissionIds: number[]): Promise<void> {
    try {
      const request: UpdateUserPermissionsRequest = {
        permissionIds
      };
      await apiService.put(`${this.baseUrl}/user/${userId}`, request);
    } catch (error) {
      console.error('Error updating user permissions:', error);
      throw error;
    }
  }

  // Seed permissions (for development)
  async seedPermissions(): Promise<void> {
    try {
      await apiService.post(`${this.baseUrl}/seed`);
    } catch (error) {
      console.error('Error seeding permissions:', error);
      throw error;
    }
  }
}

export const permissionService = new PermissionService();
