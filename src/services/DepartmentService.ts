import { apiService } from './ApiService';

export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string;
  managerId?: number;
  companyId?: number;
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  managerName?: string;
  companyName?: string;
  userCount: number;
}

export interface CreateDepartmentRequest {
  name: string;
  code: string;
  description?: string;
  companyId?: number;
  status: string;
  isActive: boolean;
}

export interface UpdateDepartmentRequest {
  name: string;
  code: string;
  description?: string;
  companyId?: number;
  status: string;
  isActive: boolean;
}

class DepartmentService {
  private baseUrl = '/departments';

  // Get all departments
  async getDepartments(): Promise<Department[]> {
    try {
      const response = await apiService.get<any>(this.baseUrl);
      return response;
    } catch (error) {
      console.error('Error fetching departments:', error);
      throw error;
    }
  }

  // Get department by ID
  async getDepartment(id: number): Promise<Department> {
    try {
      const response = await apiService.get<any>(`${this.baseUrl}/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching department:', error);
      throw error;
    }
  }

  // Create department
  async createDepartment(data: CreateDepartmentRequest): Promise<Department> {
    try {
      const response = await apiService.post<any>(this.baseUrl, data);
      return response;
    } catch (error) {
      console.error('Error creating department:', error);
      throw error;
    }
  }

  // Update department
  async updateDepartment(id: number, data: UpdateDepartmentRequest): Promise<Department> {
    try {
      const response = await apiService.put<any>(`${this.baseUrl}/${id}`, data);
      return response;
    } catch (error) {
      console.error('Error updating department:', error);
      throw error;
    }
  }

  // Delete department
  async deleteDepartment(id: number): Promise<void> {
    try {
      await apiService.delete(`${this.baseUrl}/${id}`);
    } catch (error) {
      console.error('Error deleting department:', error);
      throw error;
    }
  }
}

export const departmentService = new DepartmentService();
