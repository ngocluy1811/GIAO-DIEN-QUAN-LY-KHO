// API Service for connecting to backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://backend-quanlykho-fnov.onrender.com/api';

class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('token');
  }

  // Set authentication token
  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  // Clear authentication token
  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  // Get headers with authentication
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Generic request method
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    // console.log('🌐 Making request to:', url);
    // console.log('📤 Request options:', options);
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      // console.log('📥 Response status:', response.status);
      // console.log('📥 Response headers:', [...response.headers.entries()]);
      
      if (!response.ok) {
        let errorData;
        try {
          const errorText = await response.text();
          if (errorText && errorText.trim()) {
            // Check if response is JSON
            if (errorText.trim().startsWith('{') || errorText.trim().startsWith('[')) {
              errorData = JSON.parse(errorText);
            } else {
              errorData = { message: errorText };
            }
            // console.error('❌ Response error:', errorData);
          } else {
            errorData = { message: `HTTP ${response.status}: ${response.statusText}` };
            // console.error('❌ Response error (empty body):', errorData);
          }
        } catch (parseError) {
          errorData = { message: `HTTP ${response.status}: ${response.statusText}` };
          // console.error('❌ Response error (parse failed):', parseError);
        }
        
        if (response.status === 401) {
          // Don't clear token automatically - let the calling component handle it
          // Only clear token if it's explicitly a login request
          if (endpoint.includes('/auth/login')) {
            this.clearToken();
          }
          // Don't redirect, just return error response
          return {
            success: false,
            message: 'Unauthorized',
            token: null,
            user: null
          } as T;
        }
        
        // Throw error with response data for proper error handling
        const error = new Error(errorData.message || `HTTP error! status: ${response.status}`);
        (error as any).response = {
          status: response.status,
          data: errorData
        };
        throw error;
      }

      // Check if response has content before parsing JSON
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        // console.log('📥 Response data:', data);
        return data;
      } else {
        // If not JSON, return text response
        const text = await response.text();
        console.log('📥 Response text:', text);
        return { success: true, data: text } as T;
      }
    } catch (error) {
      console.error('💥 API request failed:', error);
      
      // Handle 429 Too Many Requests with retry
      if ((error as any).response?.status === 429) {
        console.log('🔄 Rate limited, retrying in 1 second...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        return this.request<T>(url, options);
      }
      
      // Return error response instead of throwing
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Network error',
        token: null,
        user: null
      } as T;
    }
  }

  // GET request
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  // POST request
  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PUT request
  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE request
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Authentication endpoints
  async login(credentials: { username: string; password: string }) {
    try {
      // console.log('🔐 Attempting login with credentials:', { username: credentials.username, password: '***' });
      // console.log('🌐 API Base URL:', this.baseURL);
      // console.log('🌐 Full login URL:', `${this.baseURL}/auth/login`);
      
      const response = await this.post<{
        success: boolean;
        message: string;
        token: string;
        user: {
          id: number;
          username: string;
          fullName: string;
          email: string;
          role: string;
          departmentName: string;
          department: string;
        };
      }>('/auth/login', credentials);
      
      // console.log('📥 Raw login response:', response);
      // console.log('📥 Response type:', typeof response);
      // console.log('📥 Response keys:', Object.keys(response || {}));
      
      // Check if response has success property
      if (response && typeof response === 'object' && 'success' in response) {
        if (!response.success) {
          // console.error('❌ Login failed:', response.message);
          return response; // Return response instead of throwing error
        }
        
        // Set token for future requests
        if (response.token) {
          this.setToken(response.token);
        }
        
        // console.log('✅ Login successful!');
        return {
          success: true,
          message: response.message,
          token: response.token,
          user: {
            id: response.user?.id || 0,
            username: response.user?.username || '',
            fullName: response.user?.fullName || '',
            email: response.user?.email || '',
            role: response.user?.role || '',
            departmentName: response.user?.departmentName || '',
            department: response.user?.departmentName || response.user?.department || ''
          }
        };
      } else {
        // Handle case where response doesn't have expected structure
        // console.error('❌ Unexpected response format:', response);
        return {
          success: false,
          message: 'Invalid response format from server',
          token: null,
          user: null
        };
      }
    } catch (error) {
      // console.error('💥 Login error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Network error',
        token: null,
        user: null
      };
    }
  }

  async register(userData: {
    username: string;
    password: string;
    fullName: string;
    email: string;
    phone?: string;
    role: string;
  }) {
    const response = await this.post<{
      message: string;
      userId: number;
    }>('/auth/register', userData);
    
    return response;
  }

  async changePassword(data: { currentPassword: string; newPassword: string; confirmPassword: string }) {
    return this.post('/auth/change-password', data);
  }

  async updateProfile(data: { fullName?: string; email?: string; phone?: string }) {
    return this.put('/auth/profile', data);
  }

  async getProfile() {
    return this.get('/auth/profile');
  }

  // Products endpoints
  async getProducts() {
    return this.get('/products');
  }

  async getProduct(id: number) {
    return this.get(`/products/${id}`);
  }

  async createProduct(productData: any) {
    return this.post('/products', productData);
  }

  async updateProduct(id: number, productData: any) {
    return this.put(`/products/${id}`, productData);
  }

  async deleteProduct(id: number) {
    return this.delete(`/products/${id}`);
  }

  // Warehouse endpoints
  async getWarehouses() {
    return this.get('/warehouses');
  }

  async getWarehouse(id: number) {
    return this.get(`/warehouses/${id}`);
  }

  async createWarehouse(warehouseData: any) {
    return this.post('/warehouses', warehouseData);
  }

  async updateWarehouse(id: number, warehouseData: any) {
    return this.put(`/warehouses/${id}`, warehouseData);
  }

  async deleteWarehouse(id: number) {
    return this.delete(`/warehouses/${id}`);
  }

  // Production endpoints
  async getProductionOrders() {
    return this.get('/production/orders');
  }

  async getProductionFormulas() {
    return this.get('/production/formulas');
  }

  async getProductionMachines() {
    return this.get('/production/machines');
  }

  async getMaterialInventory() {
    return this.get('/production/materials');
  }

  async getProductionHistory() {
    return this.get('/production/history');
  }

  // Employee endpoints
  async getEmployees() {
    return this.get('/employees');
  }

  async getEmployee(id: number) {
    return this.get(`/employees/${id}`);
  }

  async createEmployee(employeeData: any) {
    return this.post('/employees', employeeData);
  }

  async updateEmployee(id: number, employeeData: any) {
    return this.put(`/employees/${id}`, employeeData);
  }

  async deleteEmployee(id: number) {
    return this.delete(`/employees/${id}`);
  }

  // Attendance endpoints
  async getAttendance() {
    return this.get('/attendance');
  }

  async getAttendanceByEmployee(employeeId: number) {
    return this.get(`/attendance/employee/${employeeId}`);
  }

  async createAttendance(attendanceData: any) {
    return this.post('/attendance', attendanceData);
  }

  async updateAttendance(id: number, attendanceData: any) {
    return this.put(`/attendance/${id}`, attendanceData);
  }

  async getAttendanceStats() {
    return this.get('/attendance/stats');
  }

  // Leave Requests endpoints
  async getLeaveRequests() {
    return this.get('/leave-requests');
  }

  async getLeaveRequest(id: number) {
    return this.get(`/leave-requests/${id}`);
  }

  async createLeaveRequest(leaveData: any) {
    return this.post('/leave-requests', leaveData);
  }

  async updateLeaveRequest(id: number, leaveData: any) {
    return this.put(`/leave-requests/${id}`, leaveData);
  }

  async approveLeaveRequest(id: number, approvalData: any) {
    return this.post(`/leave-requests/${id}/approve`, approvalData);
  }

  // Reports endpoints
  async getReports() {
    return this.get('/reports');
  }

  async generateReport(reportData: any) {
    return this.post('/reports/generate', reportData);
  }

  // Dashboard endpoints
  async getDashboardStats() {
    return this.get<{
      totalProducts: number;
      totalUsers: number;
      totalWarehouses: number;
      activeProducts: number;
      activeUsers: number;
      totalStockValue: number;
      lowStockProducts: number;
      recentActivities: any[];
      alerts: any[];
      monthlySales: any[];
      topProducts: any[];
      warehouseUtilization: any[];
    }>('/dashboard/summary');
  }

  async getRecentActivities() {
    return this.get('/dashboard/recent-activities');
  }

  // Notifications endpoints
  async getNotifications() {
    return this.get('/notifications');
  }

  async markNotificationAsRead(id: number) {
    return this.post(`/notifications/${id}/read`);
  }

  async markAllNotificationsAsRead() {
    return this.post('/notifications/read-all');
  }

  // Suppliers endpoints
  async getSuppliers() {
    return this.get('/suppliers');
  }

  async getSupplier(id: number) {
    return this.get(`/suppliers/${id}`);
  }

  async createSupplier(supplierData: any) {
    return this.post('/suppliers', supplierData);
  }

  async updateSupplier(id: number, supplierData: any) {
    return this.put(`/suppliers/${id}`, supplierData);
  }

  async deleteSupplier(id: number) {
    return this.delete(`/suppliers/${id}`);
  }

  // Stock endpoints
  async getStockMovements() {
    return this.get('/stock-movements');
  }

  async getStockTakes() {
    return this.get('/stock-takes');
  }

  async createStockTake(stockTakeData: any) {
    return this.post('/stock-takes', stockTakeData);
  }

  async updateStockTake(id: number, stockTakeData: any) {
    return this.put(`/stock-takes/${id}`, stockTakeData);
  }

  // Companies endpoints
  async getCompanies() {
    return this.get('/companies');
  }

  async getCompany(id: number) {
    return this.get(`/companies/${id}`);
  }

  async createCompany(companyData: any) {
    return this.post('/companies', companyData);
  }

  async updateCompany(id: number, companyData: any) {
    return this.put(`/companies/${id}`, companyData);
  }

  async deleteCompany(id: number) {
    return this.delete(`/companies/${id}`);
  }

  // Departments endpoints
  async getDepartments() {
    return this.get('/departments');
  }

  async getDepartment(id: number) {
    return this.get(`/departments/${id}`);
  }

  async createDepartment(departmentData: any) {
    return this.post('/departments', departmentData);
  }

  async updateDepartment(id: number, departmentData: any) {
    return this.put(`/departments/${id}`, departmentData);
  }

  async deleteDepartment(id: number) {
    return this.delete(`/departments/${id}`);
  }

  // Create Admin endpoint
  async createAdmin(adminData: {
    username: string;
    password: string;
    fullName?: string;
    email?: string;
    phone?: string;
    companyName?: string;
    companyAddress?: string;
    companyPhone?: string;
    companyEmail?: string;
  }) {
    return this.post('/auth/create-admin', adminData);
  }

  // Reset Database endpoint
  async resetDatabase(adminData: {
    username: string;
    password: string;
    fullName?: string;
    email?: string;
    phone?: string;
    companyName?: string;
    companyAddress?: string;
    companyPhone?: string;
    companyEmail?: string;
  }) {
    return this.post('/auth/reset-database', adminData);
  }

  // Test Database Connection
  async testDatabase() {
    return this.get('/auth/test-db');
  }

  // Check Admin User Status
  async checkAdmin() {
    return this.get('/auth/check-admin');
  }

  // Unlock Admin User
  async unlockAdmin() {
    return this.post('/auth/unlock-admin', {});
  }

  // Permission endpoints
  async getRoles() {
    return this.get('/permission/roles');
  }

  async getPermissionGroups() {
    return this.get('/permission/permissions');
  }

  async getUserPermissions(userId: number) {
    return this.get(`/permission/user-permissions/${userId}`);
  }

  async assignPermissions(data: { roleId: string; permissions: string[] }) {
    return this.post('/permission/assign-permissions', data);
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
