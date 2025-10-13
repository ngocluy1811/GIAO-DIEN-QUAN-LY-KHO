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
  username?: string;
  email?: string;
  fullName?: string;
  phone?: string;
  password?: string; // Add password field for updates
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
        
        // Convert numeric role to string role
        const roleMapping: { [key: number]: string } = {
          1: 'admin',
          2: 'warehouse',
          3: 'team_leader',
          4: 'sales'
        };
        
        const stringRole = roleMapping[user.role as any] || user.role;
        
        // Debug logging for user data
        // if (user.id === 6) { // Log for specific user being tested
        //   console.log('Raw user data from API:', user);
        //   console.log('twoFactorEnabled raw:', (user as any).twoFactorEnabled);
        //   console.log('mustChangePassword raw:', (user as any).mustChangePassword);
        // }
        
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
          role: stringRole,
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
      
      // Convert numeric role to string role
      const roleMapping: { [key: number]: string } = {
        1: 'admin',
        2: 'warehouse',
        3: 'team_leader',
        4: 'sales'
      };
      
      const stringRole = roleMapping[response.role as any] || response.role;
      
      return {
        ...response,
        role: stringRole,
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
      // Convert datetime-local format to ISO string for backend
      const processedData = { ...userData };
      if (processedData.lockedUntil) {
        processedData.lockedUntil = new Date(processedData.lockedUntil).toISOString();
      }
      if (processedData.passwordExpiresAt) {
        processedData.passwordExpiresAt = new Date(processedData.passwordExpiresAt).toISOString();
      }
      
      const response = await apiService.post<User>(this.baseUrl, processedData);
      
      // Convert numeric role to string role
      const roleMapping: { [key: number]: string } = {
        1: 'admin',
        2: 'warehouse',
        3: 'team_leader',
        4: 'sales'
      };
      
      const stringRole = roleMapping[response.role as any] || response.role;
      
      return {
        ...response,
        role: stringRole,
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
      // Convert datetime-local format to ISO string for backend
      const processedData = { ...userData };
      
      // Remove id from processedData to avoid validation issues
      delete (processedData as any).id;
      
      // Handle datetime fields
      if (processedData.lockedUntil) {
        processedData.lockedUntil = new Date(processedData.lockedUntil).toISOString();
      }
      if (processedData.passwordExpiresAt && processedData.passwordExpiresAt.trim() !== '') {
        processedData.passwordExpiresAt = new Date(processedData.passwordExpiresAt).toISOString();
      } else {
        // Remove empty passwordExpiresAt to avoid validation issues
        delete processedData.passwordExpiresAt;
      }
      
      // Ensure role is properly formatted
      if (processedData.role) {
        const roleMapping: { [key: string | number]: string } = {
          'admin': 'admin',
          'warehouse': 'warehouse', 
          'team_leader': 'team_leader',
          'teamleader': 'team_leader',
          'sales': 'sales',
          'employee': 'sales',
          // Numeric role mappings
          1: 'admin',
          2: 'warehouse',
          3: 'team_leader',
          4: 'sales'
        };
        processedData.role = roleMapping[processedData.role] || processedData.role;
      }
      
      // console.log('Sending user data to backend:', processedData);
      // console.log('User ID:', id);
      
      const response = await apiService.put<User>(`${this.baseUrl}/${id}`, processedData);
      
      // Convert numeric role to string role
      const roleMapping: { [key: number]: string } = {
        1: 'admin',
        2: 'warehouse',
        3: 'team_leader',
        4: 'sales'
      };
      
      const stringRole = roleMapping[response.role as any] || response.role;
      
      return {
        ...response,
        role: stringRole,
        status: (response.isActive ? 'active' : 'inactive') as 'active' | 'inactive' | 'pending',
        lastActive: response.lastActive || 'Chưa đăng nhập'
      };
    } catch (error) {
      console.error('Error updating user:', error);
      
      // Enhanced error logging
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
      }
      
      // Try to extract more detailed error information
      if (error && typeof error === 'object' && 'response' in error) {
        const responseError = error as any;
        console.error('Response error:', responseError.response);
        if (responseError.response?.data) {
          console.error('Response data:', responseError.response.data);
        }
      }
      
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

  // Reset user password to default
  async resetUserPassword(userId: number): Promise<void> {
    try {
      await apiService.post('/auth/reset-user-password', {
        userId: userId,
        newPassword: 'defaultPassword123'
      });
    } catch (error) {
      console.error('Error resetting user password:', error);
      throw error;
    }
  }

  // Update user status
  async updateUserStatus(id: number, isActive: boolean): Promise<User> {
    try {
      const response = await apiService.put<User>(`${this.baseUrl}/${id}/status`, { isActive });
      
      // Convert numeric role to string role
      const roleMapping: { [key: number]: string } = {
        1: 'admin',
        2: 'warehouse',
        3: 'team_leader',
        4: 'sales'
      };
      
      const stringRole = roleMapping[response.role as any] || response.role;
      
      return {
        ...response,
        role: stringRole,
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
      
      // Convert numeric role to string role
      const roleMapping: { [key: number]: string } = {
        1: 'admin',
        2: 'warehouse',
        3: 'team_leader',
        4: 'sales'
      };
      
      const stringRole = roleMapping[response.role as any] || response.role;
      
      return {
        ...response,
        role: stringRole,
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
