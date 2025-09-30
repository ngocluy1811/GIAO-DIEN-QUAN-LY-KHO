import { apiService } from './ApiService';

export interface User {
  id: number;
  username: string;
  fullName: string;
  email?: string;
  phone?: string;
  role: string;
  roleName: string;
  companyId?: number;
  companyName?: string;
  departmentId?: number;
  departmentName?: string;
  isActive: boolean;
  createdAt: string;
  lastActive?: string;
  status: 'active' | 'inactive' | 'pending';
  permissions?: Record<string, boolean>;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  password: string;
  role: string;
  companyId?: number;
  departmentId?: number;
  // Additional fields from Users table
  level?: number;
  mustChangePassword?: boolean;
  twoFactorEnabled?: boolean;
  lockedUntil?: string;
  passwordExpiresAt?: string;
  lastLoginAt?: string;
}

export interface UpdateUserRequest {
  id: number;
  username?: string;
  email?: string;
  fullName?: string;
  phone?: string;
  role?: string;
  companyId?: number;
  departmentId?: number;
  isActive?: boolean;
  // Additional fields from Users table
  level?: number;
  mustChangePassword?: boolean;
  twoFactorEnabled?: boolean;
  lockedUntil?: string;
  passwordExpiresAt?: string;
  lastLoginAt?: string;
}

class UserService {
  private baseUrl = '/employees';

  // Get all users
  async getUsers(): Promise<User[]> {
    try {
      const response = await apiService.get<any>(this.baseUrl);
      
      // Check if response indicates error
      if (response && response.success === false) {
        console.error('API returned error:', response.message);
        return [];
      }
      
      // Check if response is an array or has a data property
      let users: any[] = [];
      if (Array.isArray(response)) {
        users = response;
      } else if (response && Array.isArray(response.data)) {
        users = response.data;
      } else if (response && response.success && Array.isArray(response.data)) {
        users = response.data;
      } else {
        console.error('Unexpected response format:', response);
        return [];
      }
      
      const mappedUsers = users.map(user => {
        
        // Use isActive to determine status
        let status: 'active' | 'inactive' | 'pending' = 'pending';
        if (user.isActive === true) {
          status = 'active';
        } else if (user.isActive === false) {
          status = 'inactive';
        } else {
          status = 'pending'; // Default for new users
        }
        
        return {
          ...user,
          status,
          lastActive: user.lastActive || 'Chưa đăng nhập'
        };
      });
      
      return mappedUsers;
    } catch (error) {
      console.error('Error fetching users:', error);
      // Return empty array instead of throwing to prevent UI crash
      return [];
    }
  }

  // Get user by ID
  async getUserById(id: number): Promise<User> {
    try {
      const response = await apiService.get<User>(`${this.baseUrl}/${id}`);
      return {
        ...response,
        status: (response.isActive ? 'active' : 'inactive') as 'active' | 'inactive' | 'pending',
        lastActive: response.lastActive || 'Chưa đăng nhập'
      };
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  }

  // Create new user
  async createUser(userData: CreateUserRequest): Promise<User> {
    try {
      const response = await apiService.post<User>(this.baseUrl, userData);
      return {
        ...response,
        status: (response.isActive ? 'active' : 'inactive') as 'active' | 'inactive' | 'pending',
        lastActive: response.lastActive || 'Chưa đăng nhập'
      };
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Update user
  async updateUser(id: number, userData: UpdateUserRequest): Promise<User> {
    try {
      const response = await apiService.put<User>(`${this.baseUrl}/${id}`, userData);
      return {
        ...response,
        status: (response.isActive ? 'active' : 'inactive') as 'active' | 'inactive' | 'pending',
        lastActive: response.lastActive || 'Chưa đăng nhập'
      };
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  // Delete user (soft delete)
  async deleteUser(id: number): Promise<void> {
    try {
      await apiService.delete(`${this.baseUrl}/${id}`);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  // Update user status
  async updateUserStatus(id: number, isActive: boolean): Promise<User> {
    try {
      const response = await apiService.put<User>(`${this.baseUrl}/${id}/status`, { isActive });
      return {
        ...response,
        status: (response.isActive ? 'active' : 'inactive') as 'active' | 'inactive' | 'pending',
        lastActive: response.lastActive || 'Chưa đăng nhập'
      };
    } catch (error) {
      console.error('Error updating user status:', error);
      throw error;
    }
  }

  // Update user role
  async updateUserRole(id: number, role: string): Promise<User> {
    try {
      const response = await apiService.put<User>(`${this.baseUrl}/${id}/role`, { role });
      return {
        ...response,
        status: (response.isActive ? 'active' : 'inactive') as 'active' | 'inactive' | 'pending',
        lastActive: response.lastActive || 'Chưa đăng nhập'
      };
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  }
}

export const userService = new UserService();
