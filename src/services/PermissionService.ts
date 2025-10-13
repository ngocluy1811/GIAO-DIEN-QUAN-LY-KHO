import { apiService } from './ApiService';

export interface UserPermissions {
  userId: number;
  role: string;
  permissions: string[];
}

export interface RoleInfo {
  id: string;
  name: string;
  description: string;
  color: string;
}

class PermissionService {
  private permissions: string[] = [];
  private userRole: string = '';
  private userId: number = 0;

  // Initialize permissions from API
  async initializePermissions(): Promise<void> {
    try {
      // Check if token exists
      const token = localStorage.getItem('token');
      if (!token) {
        this.permissions = ['all']; // Admin has all permissions
        this.userRole = 'admin';
        return;
      }

      const response = await apiService.get('/permissions/user-permissions') as any;
      
      if (response.success) {
        // Ensure permissions is always an array
        this.permissions = Array.isArray(response.data.permissions) ? response.data.permissions : [];
        this.userRole = response.data.role || 'admin';
        this.userId = response.data.userId || 1;
        
        // Admin should get permissions from database, not hardcoded
        if ((this.userRole === 'admin' || this.userRole === 'Admin')) {
          // Get actual permissions from database for admin
          try {
            const adminPermissions = await apiService.get('/permissions/role-permissions/admin') as any;
            if (adminPermissions.success && adminPermissions.data) {
              // Check if permissions is directly an array
              if (Array.isArray(adminPermissions.data.permissions)) {
                this.permissions = adminPermissions.data.permissions;
              } else if (Array.isArray(adminPermissions.data)) {
                this.permissions = adminPermissions.data;
              } else {
                this.permissions = [];
              }
              // console.log('Admin permissions loaded from database:', this.permissions);
              
              // Only give 'all' if admin truly has no permissions in database
              if (this.permissions.length === 0) {
                this.permissions = ['all'];
                console.log('Admin has no permissions, granting all permissions');
              } else {
                // Admin has specific permissions from database, use them
                // console.log('Admin using database permissions:', this.permissions);
              }
            } else {
              // If API fails, give admin all permissions
              this.permissions = ['all'];
              console.log('Admin API failed, granting all permissions');
            }
          } catch (error) {
            console.error('Error getting admin permissions from database:', error);
            // If error, give admin all permissions
            this.permissions = ['all'];
            console.log('Admin error, granting all permissions');
          }
        }
        
        // console.log('Permissions initialized:', {
        //   role: this.userRole,
        //   permissions: this.permissions
        // });
      } else {
        console.warn('Failed to get permissions from API, using admin permissions');
        this.permissions = ['all']; // Admin has all permissions
        this.userRole = 'admin';
        this.userId = 1;
        console.log('API failed, fallback permissions set:', this.permissions);
      }
    } catch (error) {
      console.error('❌ Failed to initialize permissions:', error);
      // Fallback to admin permissions for development
      this.permissions = ['all'];
      this.userRole = 'admin';
      this.userId = 1;
      console.log('✅ Fallback permissions set:', this.permissions);
    }
  }

  // Check if user has specific permission
  hasPermission(permission: string): boolean {
    if (!permission) return false;
    
    // Debug logging - disabled for production
    // console.log(`🔍 Checking permission "${permission}" for role "${this.userRole}" with permissions:`, this.permissions);
    
    // Ensure permissions is an array
    if (!Array.isArray(this.permissions)) {
      this.permissions = [];
      return false;
    }
    
    // For TeamLeader role, give team leader permissions
    if (this.userRole === 'TeamLeader' || this.userRole === 'team_leader' || this.userRole === 'Team_Leader') {
      console.log(`🔍 TeamLeader role detected for permission "${permission}"`);
      const teamLeaderPermissions = [
        // Chấm công (có thể quản lý)
        'view_attendance', 'create_attendance', 'edit_attendance', 
        'approve_attendance', 'reject_attendance', 'menu_attendance',
        
        // Quản lý nhân viên (có thể xem và quản lý)
        'view_employees', 'view_employee_performance', 'assign_staff',
        
        // Báo cáo (có thể xem và xuất)
        'view_reports', 'export_reports', 'print_reports',
        
        // Quản lý thông báo (có thể tạo và quản lý)
        'view_notifications', 'create_notifications', 'edit_notifications',
        
        // Dashboard (chỉ xem)
        'view_dashboard',
        
        // Menu permissions
        'menu_employees', 'menu_reports', 'menu_notifications', 'menu_dashboard'
      ];
      const hasPermission = teamLeaderPermissions.includes(permission);
      console.log(`🔍 TeamLeader permission "${permission}": ${hasPermission}`);
      return hasPermission;
    }
    
    // For warehouse role, give warehouse permissions
    if (this.userRole === 'warehouse' || this.userRole === 'Warehouse') {
      const warehousePermissions = [
        // Warehouse management (không có delete_warehouse, không có customize_dashboard)
        'view_warehouse', 'edit_warehouse', 'view_cell_details', 'use_warehouse_filters',
        'drag_drop_position', 'transfer_goods', 'manage_clusters', 'create_cluster', 'empty_cell',
        
        // Products management
        'view_products', 'manage_products', 'edit_products', 'import_products', 'export_products',
        'view_categories', 'manage_categories', 'edit_categories',
        
        // Reports
        'view_reports', 'export_reports', 'print_reports',
        
        // Inventory check (kiểm kê)
        'inventory_check', 'initiate_inventory_check', 'perform_inventory_check',
        
        // Import/Export orders (nhập hàng, xuất hàng)
        'view_import_export_orders', 'create_import_orders', 'create_export_orders',
        'edit_import_export_orders', 'print_import_export_orders',
        
        // Batches (lô hàng)
        'view_batches', 'manage_batches', 'edit_batches',
        
        // Customers (khách hàng)
        'view_customers', 'manage_customers', 'edit_customers',
        
        // Suppliers (nhà cung cấp)
        'view_suppliers', 'manage_suppliers', 'edit_suppliers',
        
        // Notifications
        'view_notifications', 'create_notifications', 'edit_notifications',
        
        // Alerts (cảnh báo)
        'view_alerts', 'manage_alerts', 'create_alert',
        
        // Leave requests (đơn xin phép)
        'view_leave_requests', 'create_leave_requests', 'edit_leave_requests',
        
        // Maintenance (bảo trì)
        'view_maintenance_schedule', 'create_maintenance_task', 'assign_maintenance_task',
        'mark_task_complete', 'maintenance',
        
        // Dashboard (chỉ xem, không có customize)
        'view_dashboard'
      ];
      const hasPermission = warehousePermissions.includes(permission);
      return hasPermission;
    }
    
    // For sales role, give sales permissions (chỉ xem cơ bản)
    if (this.userRole === 'sales' || this.userRole === 'Sales') {
      const salesPermissions = [
        // Chỉ xem kho (không có chức năng nút)
        'view_warehouse',
        
        // Đơn xin phép (có thể tạo và xem)
        'view_leave_requests', 'create_leave_requests', 'edit_leave_requests',
        
        // Báo cáo (chỉ xem)
        'view_reports', 'export_reports', 'print_reports',
        
        // Thông báo (có thể quản lý)
        'view_notifications', 'create_notifications', 'edit_notifications',
        
        // Dashboard (chỉ xem)
        'view_dashboard'
      ];
      return salesPermissions.includes(permission);
    }
    
    // For specific permissions like view_dashboard, check database first
    if (permission === 'view_dashboard') {
      return this.permissions.includes(permission);
    }
    
    // Check if user has 'all' permission (for other permissions)
    if (this.permissions.includes('all')) {
      return true;
    }
    
    // Check specific permission
    return this.permissions.includes(permission);
  }

  // Check if user can access specific route
  canAccessRoute(route: string): boolean {
    // Debug logging for route access
    console.log(`🔍 Checking route access for "${route}" with role "${this.userRole}"`);
    
    const routePermissions: { [key: string]: string[] } = {
      // Form lớn - Routes
      '/dashboard': ['view_dashboard'],
      '/warehouse': ['view_warehouse'],
      '/warehouse-management': ['view_warehouse'],
      '/production': ['view_production'],
      '/employees': ['view_employees'],
      '/reports': ['view_reports'],
      '/products': ['view_products'],
      '/categories': ['view_categories'],
      '/suppliers': ['view_suppliers'],
      '/batches': ['view_batches'],
      '/import-export': ['view_import_export_orders'],
      '/inventory': ['inventory_check'],
      '/leave-requests': ['view_leave_requests'],
      '/notifications': ['view_notifications'],
      '/attendance': ['view_attendance'],
      '/alerts': ['view_alerts'],
      '/settings': ['manage_settings'],
      '/permissions': ['manage_permissions'],
      '/maintenance': ['maintenance']
    };

    const requiredPermissions = routePermissions[route] || [];
    if (requiredPermissions.length === 0) return true;

    const hasAccess = requiredPermissions.some(permission => this.hasPermission(permission));
    console.log(`🔍 Route "${route}" access result: ${hasAccess} (required: ${requiredPermissions.join(', ')})`);
    return hasAccess;
  }

  // Check if button should be visible
  isButtonVisible(buttonId: string): boolean {
    // Ensure permissions is an array
    if (!Array.isArray(this.permissions)) {
      console.warn('Permissions is not an array:', this.permissions);
      this.permissions = [];
      return false;
    }
    
    // Check if user has 'all' permission
    if (this.permissions.includes('all')) {
      return true;
    }
    
    const buttonPermissions: { [key: string]: string[] } = {
      // Warehouse management buttons
      'btn_warehouse_config': ['warehouse_config'],
      'btn_permissions': ['manage_permissions'],
      'btn_warehouse_management': ['view_warehouse'],
      'btn_import_warehouse': ['create_import_orders'],
      'btn_export_warehouse': ['create_export_orders'],
      'btn_inventory_check': ['inventory_check'],
      'btn_maintenance': ['maintenance'],
      'btn_production': ['manage_production'],
      'btn_import': ['import_products'],
      'btn_export': ['export_products'],
      'btn_filter': ['use_warehouse_filters'],
      'btn_inventory': ['inventory_detail'],
      'btn_refresh': ['view_warehouse'],
      'btn_drag_position': ['drag_drop_position'],
      'btn_transfer': ['transfer_goods'],
      'btn_manage_cluster': ['manage_clusters'],
      'btn_create_cluster': ['create_cluster'],
      'btn_empty_cell': ['empty_cell'],
      
      // Dashboard control buttons (ẩn cho warehouse)
      'btn_toggle_dashboard': ['customize_dashboard'],
      'btn_customize_dashboard': ['customize_dashboard'],
      
      // Warehouse delete button (ẩn cho warehouse)
      'btn_delete_warehouse': ['delete_warehouse'],
      
      // Sidebar menu items - Form lớn
      'menu_dashboard': ['view_dashboard'],
      'menu_warehouse': ['view_warehouse'],
      'menu_production': ['view_production'],
      'menu_employees': ['view_employees'],
      'menu_reports': ['view_reports'],
      'menu_products': ['view_products'],
      'menu_categories': ['view_categories'],
      'menu_suppliers': ['view_suppliers'],
      'menu_batches': ['view_batches'],
      'menu_import_export': ['view_import_export_orders'],
      'menu_inventory': ['view_products'], // Changed from inventory_check to view_products for warehouse role
      'menu_leave_requests': ['view_leave_requests'],
      'menu_notifications': ['view_notifications'],
      'menu_attendance': ['view_attendance'],
      'menu_alerts': ['view_alerts'],
      'menu_settings': ['manage_settings'],
      'menu_maintenance': ['maintenance'],
      
      // Leave Request buttons
      'btn_create_leave_request': ['create_leave_requests'],
      'btn_approve_leave_request': ['approve_leave_requests'],
      'btn_reject_leave_request': ['reject_leave_requests'],
      'btn_delete_leave_request': ['delete_leave_requests'],
      
      // Notification buttons
      'btn_create_notification': ['create_notifications'],
      'btn_edit_notification': ['edit_notifications'],
      'btn_delete_notification': ['delete_notifications'],
      'btn_send_notification': ['send_notifications'],
      
      // Import/Export Management buttons
      'btn_add_import_order': ['create_import_orders'],
      'btn_add_export_order': ['create_export_orders'],
      'btn_view_order': ['view_import_export_orders'],
      'btn_edit_order': ['edit_import_export_orders'],
      'btn_delete_order': ['delete_import_export_orders'],
      'btn_print_order': ['print_import_export_orders'],
      'btn_refresh_orders': ['view_import_export_orders'],
      
      // Product Management buttons
      'btn_add_product': ['manage_products'],
      'btn_edit_product': ['edit_products'],
      'btn_delete_product': ['delete_products'],
      'btn_import_product': ['import_products'],
      'btn_export_product': ['export_products'],
      'btn_refresh_products': ['view_products'],
      
      // Supplier Management buttons
      'btn_add_supplier': ['manage_suppliers'],
      'btn_edit_supplier': ['edit_suppliers'],
      'btn_delete_supplier': ['delete_suppliers'],
      'btn_view_supplier': ['view_suppliers'],
      'btn_refresh_suppliers': ['view_suppliers'],
      
      // Category Management buttons
      'btn_add_category': ['manage_categories'],
      'btn_edit_category': ['edit_categories'],
      'btn_delete_category': ['delete_categories'],
      'btn_view_category': ['view_categories'],
      'btn_refresh_categories': ['view_categories'],
      
      // Employee Management buttons
      'btn_add_employee': ['manage_users'],
      'btn_edit_employee': ['edit_users'],
      'btn_delete_employee': ['delete_users'],
      'btn_view_employee': ['view_employees'],
      'btn_refresh_employees': ['view_employees'],
      
      // Settings buttons
      'btn_save_settings': ['manage_settings'],
      'btn_reset_settings': ['manage_settings'],
      'btn_export_settings': ['manage_settings'],
      'btn_import_settings': ['manage_settings'],
      
      // Reports buttons
      'btn_generate_report': ['view_reports'],
      'btn_export_report': ['export_reports'],
      'btn_print_report': ['print_reports'],
      'btn_schedule_report': ['schedule_reports'],
      
      // Dashboard buttons
      'btn_refresh_dashboard': ['view_dashboard'],
      'btn_export_dashboard': ['export_dashboard'],
      
      // Production Management buttons
      'btn_add_production_order': ['create_production_order'],
      'btn_edit_production_order': ['edit_production_order'],
      'btn_delete_production_order': ['delete_production_order'],
      'btn_start_production': ['manage_production'],
      'btn_stop_production': ['manage_production'],
      'btn_schedule_production': ['manage_production_schedule'],
      
      // Alerts Management buttons
      'btn_add_alert': ['create_alert'],
      'btn_edit_alert': ['manage_alerts'],
      'btn_delete_alert': ['delete_alert'],
      'btn_mark_alert_read': ['manage_alerts'],
      'btn_acknowledge_alert': ['manage_alerts'],
      
      
      // Attendance Management buttons
      'btn_clock_in': ['create_attendance'],
      'btn_clock_out': ['create_attendance'],
      'btn_edit_attendance': ['edit_attendance'],
      'btn_approve_attendance': ['approve_attendance'],
      'btn_reject_attendance': ['reject_attendance'],
      
      // Warehouse Cell Details buttons
      'btn_import_to_cell': ['import_products'],
      'btn_export_from_cell': ['export_products'],
      'btn_edit_cell': ['edit_warehouse'],
      'btn_delete_cell': ['delete_warehouse'],
      'btn_transfer_from_cell': ['transfer_goods'],
      
      // Cell detail management buttons (cho warehouse)
      'btn_import_to_cell_detail': ['create_import_orders'],
      'btn_export_from_cell_detail': ['create_export_orders'],
      'btn_maintenance_cell': ['maintenance'],
      'btn_inventory_check_cell': ['inventory_check'],
      'btn_manage_inventory_check': ['initiate_inventory_check'],
      
      // Warehouse management buttons (trong trang quản lý kho)
      'btn_warehouse_inventory_check': ['inventory_check'],
      'btn_warehouse_manage_inventory_check': ['initiate_inventory_check'],
      
      // Cell detail import/export buttons (trong chi tiết ô kho)
      'btn_cell_import': ['create_import_orders'],
      'btn_cell_export': ['create_export_orders'],
      
      // Sales role restrictions (ẩn tất cả nút chức năng trong kho)
      'btn_sales_warehouse_restricted': ['edit_warehouse', 'create_import_orders', 'create_export_orders', 
                                        'inventory_check', 'maintenance', 'drag_drop_position', 
                                        'transfer_goods', 'manage_clusters', 'create_cluster', 'empty_cell'],
      
      // Inventory Check buttons
      'btn_start_inventory_check': ['initiate_inventory_check'],
      'btn_save_inventory_check': ['perform_inventory_check'],
      'btn_approve_inventory_check': ['approve_inventory_adjustments'],
      'btn_reject_inventory_check': ['reject_inventory_adjustments'],
      'btn_export_inventory_report': ['export_reports'],
      'btn_print_inventory_report': ['print_reports'],
      
      // Maintenance buttons
      'btn_schedule_maintenance': ['create_maintenance_task'],
      'btn_complete_maintenance': ['mark_task_complete'],
      'btn_assign_maintenance': ['assign_maintenance_task'],
      'btn_cancel_maintenance': ['cancel_maintenance_task'],
      
      // General action buttons
      'btn_save': ['all'],
      'btn_cancel': ['all'],
      'btn_delete': ['all'],
      'btn_edit': ['all'],
      'btn_view': ['all'],
      'btn_add': ['all'],
      'btn_remove': ['all'],
      'btn_confirm': ['all'],
      'btn_close': ['all'],
      'btn_back': ['all'],
      'btn_next': ['all'],
      'btn_previous': ['all'],
      'btn_finish': ['all'],
      'btn_submit': ['all'],
      'btn_reset': ['all'],
      'btn_clear': ['all'],
      'btn_search': ['all'],
      'btn_sort': ['all'],
      'btn_print': ['all'],
      'btn_download': ['all'],
      'btn_upload': ['all']
    };

    const requiredPermissions = buttonPermissions[buttonId] || [];
    if (requiredPermissions.length === 0) return true;

    return requiredPermissions.some(permission => this.hasPermission(permission));
  }

  // Get all user permissions
  getPermissions(): string[] {
    return [...this.permissions];
  }

  // Get user role
  getUserRole(): string {
    return this.userRole;
  }

  // Get user ID
  getUserId(): number {
    return this.userId;
  }

  // Check multiple permissions (all must be true)
  hasAllPermissions(permissions: string[]): boolean {
    return permissions.every(permission => this.hasPermission(permission));
  }

  // Check multiple permissions (any can be true)
  hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(permission => this.hasPermission(permission));
  }

  // Get all roles from API
  async getAllRoles(): Promise<RoleInfo[]> {
    try {
      const response = await apiService.get('/permissions/all-roles') as any;
      if (response.success) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('Failed to get roles:', error);
      return [];
    }
  }

  // Get role permissions from API
  async getRolePermissions(role: string): Promise<string[]> {
    try {
      const response = await apiService.get(`/permissions/role-permissions/${role}`) as any;
      if (response.success) {
        return response.data.permissions;
      }
      return [];
    } catch (error) {
      console.error('Failed to get role permissions:', error);
      return [];
    }
  }

  // Check specific permission via API
  async checkPermission(permission: string): Promise<boolean> {
    try {
      const response = await apiService.get(`/permissions/check-permission/${permission}`) as any;
      if (response.success) {
        return response.data.hasPermission;
      }
      return false;
    } catch (error) {
      console.error('Failed to check permission:', error);
      return false;
    }
  }

  // Reload permissions from API (useful after saving changes)
  async reloadPermissions(): Promise<void> {
    try {
      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
      await this.initializePermissions();
      console.log('Permissions reloaded:', {
        role: this.userRole,
        permissions: this.permissions
      });
    } catch (error) {
      console.error('Failed to reload permissions:', error);
    }
  }

  // Save permissions to API
  async savePermissions(role: string, permissions: string[]): Promise<boolean> {
    try {
      const { apiService } = await import('./ApiService');
      
      console.log('Saving permissions for role', role, ':', permissions);
      
      const response = await apiService.post('/permissions/save-permissions', {
        role: role,
        permissions: permissions
      }) as any;
      
      console.log('Save response:', response);
      
      if (response.success) {
        // Reload permissions after saving
        await this.reloadPermissions();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to save permissions:', error);
      return false;
    }
  }

  // Toggle a specific permission
  async togglePermission(role: string, permissionKey: string, isEnabled: boolean): Promise<boolean> {
    try {
      const { apiService } = await import('./ApiService');
      const response = await apiService.post('/permissions/toggle-permission', {
        role: role,
        permissionKey: permissionKey,
        isEnabled: isEnabled
      }) as any;

      if (response.success) {
        // Reload permissions after successful toggle
        await this.reloadPermissions();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error toggling permission:', error);
      return false;
    }
  }

}

// Export singleton instance
export const permissionService = new PermissionService();
export default permissionService;