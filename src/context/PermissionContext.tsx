import React, { useEffect, useState, createContext, useContext } from 'react';
import { useUser } from './UserContext';
import { permissionService } from '../services/PermissionService';
// Define types
type User = {
  id: number;
  username: string;
  fullName: string;
  email?: string;
  role: string;
  department: string;
  lastActive?: string;
  status: 'active' | 'inactive' | 'pending';
  isActive?: boolean;
  permissions?: Record<string, boolean>;
  phone?: string;
};
type Role = {
  id: string;
  name: string;
  description: string;
  color: string;
  users: number;
  permissions: string[];
};
type Permission = {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
};
type PermissionGroup = {
  id: string;
  name: string;
  permissions: Permission[];
};
type PermissionContextType = {
  users: User[];
  roles: Role[];
  currentUserRole: string | null;
  permissionsLoaded: boolean;
  hasPermission: (permission: string) => boolean;
  isButtonVisible: (buttonId: string) => boolean;
  canUserAccessRoute: (route: string) => boolean;
  addUser: (user: User) => void;
  updateUser: (user: User) => void;
  removeUser: (userId: number) => void;
  addRole: (role: Role) => void;
  updateRole: (role: Role) => void;
  removeRole: (roleId: string) => void;
  getPermissionGroups: () => PermissionGroup[];
  isWarehouseHidden: boolean;
  toggleWarehousePermissions: () => void;
  isProductionHidden: boolean;
  toggleProductionPermissions: () => void;
  isDashboardHidden: boolean;
  toggleDashboardPermissions: () => void;
  isEmployeesHidden: boolean;
  toggleEmployeesPermissions: () => void;
  isReportsHidden: boolean;
  toggleReportsPermissions: () => void;
  isInventoryHidden: boolean;
  toggleInventoryPermissions: () => void;
  isAlertsHidden: boolean;
  toggleAlertsPermissions: () => void;
  isSettingsHidden: boolean;
  toggleSettingsPermissions: () => void;
  isProductsHidden: boolean;
  toggleProductsPermissions: () => void;
  isLeaveRequestsHidden: boolean;
  toggleLeaveRequestsPermissions: () => void;
  isNotificationsHidden: boolean;
  toggleNotificationsPermissions: () => void;
  isAttendanceHidden: boolean;
  toggleAttendancePermissions: () => void;
  reloadPermissions: () => Promise<void>;
};
// Create context
const PermissionContext = createContext<PermissionContextType>({
  users: [],
  roles: [],
  currentUserRole: null,
  permissionsLoaded: false,
  hasPermission: () => false,
  isButtonVisible: () => true,
  canUserAccessRoute: () => true,
  addUser: () => {},
  updateUser: () => {},
  removeUser: () => {},
  addRole: () => {},
  updateRole: () => {},
  removeRole: () => {},
  getPermissionGroups: () => [],
  isWarehouseHidden: false,
  toggleWarehousePermissions: () => {},
  isProductionHidden: false,
  toggleProductionPermissions: () => {},
  isDashboardHidden: false,
  toggleDashboardPermissions: () => {},
  isEmployeesHidden: false,
  toggleEmployeesPermissions: () => {},
  isReportsHidden: false,
  toggleReportsPermissions: () => {},
  isInventoryHidden: false,
  toggleInventoryPermissions: () => {},
  isAlertsHidden: false,
  toggleAlertsPermissions: () => {},
  isSettingsHidden: false,
  toggleSettingsPermissions: () => {},
  isProductsHidden: false,
  toggleProductsPermissions: () => {},
  isLeaveRequestsHidden: false,
  toggleLeaveRequestsPermissions: () => {},
  isNotificationsHidden: false,
  toggleNotificationsPermissions: () => {},
  isAttendanceHidden: false,
  toggleAttendancePermissions: () => {},
  reloadPermissions: async () => {}
});
// Default roles - Updated to have only the 4 specified roles
const defaultRoles: Role[] = [{
  id: 'admin',
  name: 'Quản trị viên',
  description: 'Có tất cả quyền trong hệ thống',
  color: '#ef4444',
  users: 1,
  permissions: ['all']
}, {
  id: 'warehouse',
  name: 'Nhân viên kho',
  description: 'Nhân viên làm việc tại kho',
  color: '#10b981',
  users: 5,
  permissions: ['view_warehouse', 'view_cell_details', 'use_warehouse_filters', 'view_products', 'import_products', 'export_products', 'track_products', 'manage_inventory', 'view_dashboard', 'perform_inventory_check', 'view_inventory_check_history', 'view_leave_requests', 'create_leave_requests', 'view_notifications']
}, {
  id: 'team_leader',
  name: 'Tổ trưởng',
  description: 'Quản lý nhóm nhân viên',
  color: '#3b82f6',
  users: 3,
  permissions: ['view_warehouse', 'edit_warehouse', 'manage_locations', 'view_products', 'edit_products', 'manage_products', 'view_employees', 'view_employee_performance', 'view_reports', 'view_dashboard', 'view_production', 'manage_production', 'customize_warehouse', 'warehouse_config', 'view_maintenance_schedule', 'create_maintenance_task', 'initiate_inventory_check', 'approve_inventory_adjustments', 'view_alerts', 'view_leave_requests', 'create_leave_requests', 'approve_leave_requests', 'reject_leave_requests', 'view_notifications', 'create_notifications', 'edit_notifications', 'delete_notifications']
}, {
  id: 'sales',
  name: 'Nhân viên kinh doanh',
  description: 'Nhân viên phụ trách kinh doanh và bán hàng',
  color: '#8b5cf6',
  users: 2,
  permissions: ['view_products', 'view_warehouse', 'export_products', 'view_reports', 'view_dashboard', 'view_alerts', 'view_leave_requests', 'create_leave_requests', 'view_notifications']
}];
// Default users - Empty array, users will be loaded from API
const defaultUsers: User[] = [];
// Permission groups data - Reorganized based on sidebar structure
const permissionGroupsData: PermissionGroup[] = [{
  id: 'dashboard',
  name: 'Tổng quan',
  permissions: [{
    id: 'view_dashboard',
    name: 'Xem tổng quan',
    description: 'Xem trang tổng quan',
    enabled: true
  }, {
    id: 'customize_dashboard',
    name: 'Tùy chỉnh tổng quan',
    description: 'Tùy chỉnh trang tổng quan',
    enabled: true
  }, {
    id: 'view_analytics',
    name: 'Xem phân tích',
    description: 'Xem dữ liệu phân tích nâng cao',
    enabled: true
  }]
}, {
  id: 'warehouse',
  name: 'Quản lý kho',
  permissions: [{
    id: 'view_warehouse',
    name: 'Xem thông tin kho',
    description: 'Xem cơ bản về thông tin kho',
    enabled: true
  }, {
    id: 'edit_warehouse',
    name: 'Chỉnh sửa kho',
    description: 'Thay đổi cấu trúc kho',
    enabled: true
  }, {
    id: 'view_cell_details',
    name: 'Xem chi tiết ô',
    description: 'Xem thông tin chi tiết của ô trong kho',
    enabled: true
  }, {
    id: 'manage_locations',
    name: 'Quản lý vị trí',
    description: 'Quản lý các vị trí trong kho',
    enabled: true
  }, {
    id: 'customize_warehouse',
    name: 'Tùy chỉnh kho',
    description: 'Truy cập chức năng tùy chỉnh kho',
    enabled: true
  }, {
    id: 'warehouse_config',
    name: 'Cấu hình kho',
    description: 'Truy cập chức năng cấu hình kho',
    enabled: true
  }, {
    id: 'use_warehouse_filters',
    name: 'Sử dụng bộ lọc kho',
    description: 'Sử dụng các bộ lọc để tìm kiếm trong kho',
    enabled: true
  }, {
    id: 'drag_drop_position',
    name: 'Kéo thả vị trí',
    description: 'Thay đổi vị trí các ô bằng kéo thả',
    enabled: true
  }, {
    id: 'transfer_goods',
    name: 'Chuyển hàng giữa các ô',
    description: 'Chuyển sản phẩm từ ô này sang ô khác',
    enabled: true
  }, {
    id: 'empty_cell',
    name: 'Làm trống ô',
    description: 'Làm trống nội dung của một ô trong kho',
    enabled: true
  }, {
    id: 'manage_clusters',
    name: 'Quản lý cụm',
    description: 'Quản lý các cụm trong kho',
    enabled: true
  }, {
    id: 'create_cluster',
    name: 'Tạo cụm mới',
    description: 'Tạo cụm mới trong kho',
    enabled: true
  }]
}, {
  id: 'production',
  name: 'Quản lý sản xuất',
  permissions: [{
    id: 'view_production',
    name: 'Xem thông tin sản xuất',
    description: 'Xem thông tin về quy trình sản xuất',
    enabled: true
  }, {
    id: 'manage_production',
    name: 'Quản lý sản xuất',
    description: 'Quản lý quy trình sản xuất',
    enabled: true
  }, {
    id: 'create_production_order',
    name: 'Tạo lệnh sản xuất',
    description: 'Tạo mới lệnh sản xuất',
    enabled: true
  }, {
    id: 'edit_production_order',
    name: 'Sửa lệnh sản xuất',
    description: 'Chỉnh sửa lệnh sản xuất',
    enabled: true
  }, {
    id: 'delete_production_order',
    name: 'Xóa lệnh sản xuất',
    description: 'Xóa lệnh sản xuất',
    enabled: true
  }, {
    id: 'manage_machines',
    name: 'Quản lý máy móc',
    description: 'Quản lý máy móc sản xuất',
    enabled: true
  }, {
    id: 'manage_production_schedule',
    name: 'Quản lý lịch sản xuất',
    description: 'Quản lý lịch trình sản xuất',
    enabled: true
  }]
}, {
  id: 'employees',
  name: 'Quản lý nhân viên',
  permissions: [{
    id: 'view_employees',
    name: 'Xem nhân viên',
    description: 'Xem danh sách và thông tin nhân viên',
    enabled: true
  }, {
    id: 'view_employee_performance',
    name: 'Xem hiệu suất',
    description: 'Xem thông tin hiệu suất làm việc của nhân viên',
    enabled: true
  }, {
    id: 'assign_staff',
    name: 'Phân công nhân viên',
    description: 'Phân công nhân viên cho các vị trí',
    enabled: true
  }, {
    id: 'manage_permissions',
    name: 'Quản lý quyền',
    description: 'Truy cập chức năng phân quyền',
    enabled: true
  }, {
    id: 'manage_users',
    name: 'Quản lý người dùng',
    description: 'Quản lý người dùng trong hệ thống',
    enabled: true
  }, {
    id: 'view_staff_info',
    name: 'Xem thông tin nhân viên',
    description: 'Xem thông tin chi tiết nhân viên',
    enabled: true
  }]
}, {
  id: 'reports',
  name: 'Báo cáo',
  permissions: [{
    id: 'view_reports',
    name: 'Xem báo cáo',
    description: 'Xem các báo cáo trong hệ thống',
    enabled: true
  }, {
    id: 'export_reports',
    name: 'Xuất báo cáo',
    description: 'Xuất báo cáo ra file',
    enabled: true
  }, {
    id: 'view_activities',
    name: 'Xem hoạt động',
    description: 'Xem lịch sử hoạt động',
    enabled: true
  }]
}, {
  id: 'inventory_check',
  name: 'Kiểm kê',
  permissions: [{
    id: 'inventory_check',
    name: 'Truy cập chức năng kiểm kê',
    description: 'Truy cập vào trang kiểm kê',
    enabled: true
  }, {
    id: 'initiate_inventory_check',
    name: 'Khởi tạo kiểm kê',
    description: 'Bắt đầu quy trình kiểm kê mới',
    enabled: true
  }, {
    id: 'perform_inventory_check',
    name: 'Thực hiện kiểm kê',
    description: 'Thực hiện kiểm kê kho hàng',
    enabled: true
  }, {
    id: 'verify_inventory_check',
    name: 'Xác minh kiểm kê',
    description: 'Xác minh kết quả kiểm kê',
    enabled: true
  }, {
    id: 'approve_inventory_adjustments',
    name: 'Duyệt điều chỉnh kiểm kê',
    description: 'Phê duyệt các điều chỉnh sau kiểm kê',
    enabled: true
  }, {
    id: 'view_inventory_check_history',
    name: 'Xem lịch sử kiểm kê',
    description: 'Xem lịch sử các đợt kiểm kê',
    enabled: true
  }, {
    id: 'inventory_detail',
    name: 'Xem chi tiết kiểm kê',
    description: 'Xem chi tiết các đợt kiểm kê',
    enabled: true
  }]
}, {
  id: 'alerts',
  name: 'Cảnh báo',
  permissions: [{
    id: 'view_alerts',
    name: 'Xem cảnh báo',
    description: 'Xem các cảnh báo trong hệ thống',
    enabled: true
  }, {
    id: 'manage_alerts',
    name: 'Quản lý cảnh báo',
    description: 'Quản lý và xử lý các cảnh báo',
    enabled: true
  }, {
    id: 'create_alert',
    name: 'Tạo cảnh báo',
    description: 'Tạo cảnh báo mới',
    enabled: true
  }, {
    id: 'delete_alert',
    name: 'Xóa cảnh báo',
    description: 'Xóa cảnh báo khỏi hệ thống',
    enabled: true
  }]
}, {
  id: 'settings',
  name: 'Cài đặt',
  permissions: [{
    id: 'manage_settings',
    name: 'Quản lý cài đặt',
    description: 'Quản lý cài đặt hệ thống',
    enabled: true
  }, {
    id: 'all',
    name: 'Tất cả quyền',
    description: 'Có tất cả các quyền trong hệ thống',
    enabled: true
  }]
}, {
  id: 'products',
  name: 'Sản phẩm',
  permissions: [{
    id: 'view_products',
    name: 'Xem sản phẩm',
    description: 'Xem danh sách và thông tin sản phẩm',
    enabled: true
  }, {
    id: 'edit_products',
    name: 'Chỉnh sửa sản phẩm',
    description: 'Thêm, sửa, đổi thông tin sản phẩm',
    enabled: true
  }, {
    id: 'delete_products',
    name: 'Xóa sản phẩm',
    description: 'Xóa sản phẩm khỏi hệ thống',
    enabled: true
  }, {
    id: 'import_products',
    name: 'Nhập sản phẩm',
    description: 'Nhập sản phẩm từ file',
    enabled: true
  }, {
    id: 'export_products',
    name: 'Xuất sản phẩm',
    description: 'Xuất danh sách sản phẩm ra file',
    enabled: true
  }, {
    id: 'track_products',
    name: 'Theo dõi sản phẩm',
    description: 'Theo dõi vị trí và trạng thái sản phẩm',
    enabled: true
  }, {
    id: 'manage_products',
    name: 'Quản lý sản phẩm',
    description: 'Quản lý toàn bộ sản phẩm',
    enabled: true
  }, {
    id: 'manage_inventory',
    name: 'Quản lý tồn kho',
    description: 'Quản lý tồn kho sản phẩm',
    enabled: true
  }]
}, {
  id: 'maintenance',
  name: 'Bảo trì',
  permissions: [{
    id: 'view_maintenance_schedule',
    name: 'Xem lịch bảo trì',
    description: 'Xem lịch bảo trì thiết bị và kho',
    enabled: true
  }, {
    id: 'create_maintenance_task',
    name: 'Tạo nhiệm vụ bảo trì',
    description: 'Tạo nhiệm vụ bảo trì mới',
    enabled: true
  }, {
    id: 'assign_maintenance_task',
    name: 'Giao nhiệm vụ bảo trì',
    description: 'Giao nhiệm vụ bảo trì cho nhân viên',
    enabled: true
  }, {
    id: 'mark_task_complete',
    name: 'Đánh dấu hoàn thành',
    description: 'Đánh dấu nhiệm vụ bảo trì đã hoàn thành',
    enabled: true
  }, {
    id: 'maintenance',
    name: 'Truy cập chức năng bảo trì',
    description: 'Truy cập vào chức năng bảo trì kho',
    enabled: true
  }]
}, {
  id: 'leave_requests',
  name: 'Đơn xin phép',
  permissions: [{
    id: 'view_leave_requests',
    name: 'Xem đơn xin phép',
    description: 'Xem danh sách đơn xin phép',
    enabled: true
  }, {
    id: 'manage_leave_requests',
    name: 'Quản lý đơn xin phép',
    description: 'Quản lý đơn xin phép của nhân viên',
    enabled: true
  }]
}, {
  id: 'notifications',
  name: 'Thông báo',
  permissions: [{
    id: 'view_notifications',
    name: 'Xem thông báo',
    description: 'Xem danh sách thông báo',
    enabled: true
  }, {
    id: 'manage_notifications',
    name: 'Quản lý thông báo',
    description: 'Quản lý thông báo hệ thống',
    enabled: true
  }]
}, {
  id: 'attendance',
  name: 'Chấm công',
  permissions: [{
    id: 'view_attendance',
    name: 'Xem chấm công',
    description: 'Xem danh sách và thông tin chấm công',
    enabled: true
  }, {
    id: 'manage_attendance',
    name: 'Quản lý chấm công',
    description: 'Quản lý chấm công nhân viên',
    enabled: true
  }]
}, {
  id: 'import_export_management',
  name: 'Quản lý nhập xuất',
  permissions: [{
    id: 'view_import_export_orders',
    name: 'Xem đơn nhập xuất',
    description: 'Xem danh sách đơn nhập xuất',
    enabled: true
  }, {
    id: 'create_import_orders',
    name: 'Tạo đơn nhập',
    description: 'Tạo đơn nhập hàng mới',
    enabled: true
  }, {
    id: 'create_export_orders',
    name: 'Tạo đơn xuất',
    description: 'Tạo đơn xuất hàng mới',
    enabled: true
  }, {
    id: 'edit_import_export_orders',
    name: 'Sửa đơn nhập xuất',
    description: 'Chỉnh sửa đơn nhập xuất',
    enabled: true
  }, {
    id: 'delete_import_export_orders',
    name: 'Xóa đơn nhập xuất',
    description: 'Xóa đơn nhập xuất',
    enabled: true
  }, {
    id: 'print_import_export_orders',
    name: 'In đơn nhập xuất',
    description: 'In phiếu nhập xuất',
    enabled: true
  }]
}, {
  id: 'supplier_management',
  name: 'Quản lý nhà cung cấp',
  permissions: [{
    id: 'view_suppliers',
    name: 'Xem nhà cung cấp',
    description: 'Xem danh sách nhà cung cấp',
    enabled: true
  }, {
    id: 'manage_suppliers',
    name: 'Quản lý nhà cung cấp',
    description: 'Quản lý thông tin nhà cung cấp',
    enabled: true
  }, {
    id: 'edit_suppliers',
    name: 'Sửa nhà cung cấp',
    description: 'Chỉnh sửa thông tin nhà cung cấp',
    enabled: true
  }, {
    id: 'delete_suppliers',
    name: 'Xóa nhà cung cấp',
    description: 'Xóa nhà cung cấp',
    enabled: true
  }]
}, {
  id: 'category_management',
  name: 'Quản lý danh mục',
  permissions: [{
    id: 'view_categories',
    name: 'Xem danh mục',
    description: 'Xem danh sách danh mục',
    enabled: true
  }, {
    id: 'manage_categories',
    name: 'Quản lý danh mục',
    description: 'Quản lý danh mục sản phẩm',
    enabled: true
  }, {
    id: 'edit_categories',
    name: 'Sửa danh mục',
    description: 'Chỉnh sửa danh mục',
    enabled: true
  }, {
    id: 'delete_categories',
    name: 'Xóa danh mục',
    description: 'Xóa danh mục',
    enabled: true
  }]
}, {
  id: 'user_management',
  name: 'Quản lý người dùng',
  permissions: [{
    id: 'view_users',
    name: 'Xem người dùng',
    description: 'Xem danh sách người dùng',
    enabled: true
  }, {
    id: 'manage_users',
    name: 'Quản lý người dùng',
    description: 'Quản lý thông tin người dùng',
    enabled: true
  }, {
    id: 'edit_users',
    name: 'Sửa người dùng',
    description: 'Chỉnh sửa thông tin người dùng',
    enabled: true
  }, {
    id: 'delete_users',
    name: 'Xóa người dùng',
    description: 'Xóa người dùng',
    enabled: true
  }]
}, {
  id: 'reports_advanced',
  name: 'Báo cáo nâng cao',
  permissions: [{
    id: 'print_reports',
    name: 'In báo cáo',
    description: 'In báo cáo ra giấy',
    enabled: true
  }, {
    id: 'schedule_reports',
    name: 'Lên lịch báo cáo',
    description: 'Tự động tạo báo cáo theo lịch',
    enabled: true
  }]
}, {
  id: 'dashboard_advanced',
  name: 'Dashboard nâng cao',
  permissions: [{
    id: 'customize_dashboard',
    name: 'Tùy chỉnh dashboard',
    description: 'Tùy chỉnh giao diện dashboard',
    enabled: true
  }, {
    id: 'export_dashboard',
    name: 'Xuất dashboard',
    description: 'Xuất dashboard ra file',
    enabled: true
  }]
}];
// Button visibility mapping - maps button IDs to permissions
const buttonVisibilityMap: Record<string, string[]> = {
  // Sidebar and section buttons
  section_staff_info: ['view_staff_info'],
  section_activities: ['view_activities'],
  // Warehouse management buttons
  btn_warehouse_config: ['customize_warehouse', 'warehouse_config'],
  btn_permissions: ['manage_permissions'],
  btn_production: ['manage_production'],
  btn_import: ['import_products'],
  btn_export: ['export_products'],
  btn_filter: ['use_warehouse_filters'],
  btn_maintenance: ['maintenance'],
  btn_inventory: ['inventory_detail'],
  btn_refresh: ['view_warehouse'],
  btn_drag_position: ['drag_drop_position'],
  btn_transfer: ['transfer_goods'],
  btn_manage_cluster: ['manage_clusters'],
  btn_create_cluster: ['create_cluster'],
  btn_empty_cell: ['empty_cell'],
  // Menu items
  menu_dashboard: ['view_dashboard'],
  menu_warehouse: ['view_warehouse'],
  menu_production: ['view_production'],
  menu_employees: ['view_employees'],
  menu_reports: ['view_reports'],
  menu_inventory: ['inventory_check'],
  menu_alerts: ['view_alerts'],
  menu_settings: ['manage_settings'],
  menu_products: ['view_products'],
  menu_leave_requests: ['view_leave_requests'],
  menu_notifications: ['view_notifications'],
  menu_attendance: ['view_attendance'],
  // Attendance buttons
  btn_create_attendance: ['create_attendance'],
  btn_edit_attendance: ['edit_attendance'],
  btn_delete_attendance: ['delete_attendance'],
  btn_export_attendance: ['export_attendance'],
  // Form buttons - Import Modal
  form_import: ['import_products'],
  btn_import_save: ['import_products'],
  btn_import_cancel: ['import_products'],
  btn_import_add_item: ['import_products'],
  btn_import_remove_item: ['import_products'],
  // Form buttons - Export Modal
  form_export: ['export_products'],
  btn_export_save: ['export_products'],
  btn_export_cancel: ['export_products'],
  btn_export_add_item: ['export_products'],
  btn_export_remove_item: ['export_products'],
  // Form buttons - Maintenance Modal
  form_maintenance: ['maintenance'],
  btn_maintenance_save: ['maintenance'],
  btn_maintenance_cancel: ['maintenance'],
  btn_maintenance_schedule: ['maintenance', 'create_maintenance_task'],
  btn_maintenance_complete: ['maintenance', 'mark_task_complete'],
  // Form buttons - Inventory Check Modal
  form_inventory_check: ['inventory_detail', 'perform_inventory_check'],
  btn_inventory_check_start: ['initiate_inventory_check'],
  btn_inventory_check_cancel: ['inventory_detail'],
  btn_inventory_check_save: ['perform_inventory_check'],
  btn_inventory_check_approve: ['approve_inventory_adjustments'],
  btn_inventory_check_history: ['view_inventory_check_history'],
  // Form buttons - Warehouse Config Modal
  form_warehouse_config: ['warehouse_config', 'customize_warehouse'],
  btn_warehouse_config_save: ['warehouse_config', 'customize_warehouse'],
  btn_warehouse_config_cancel: ['warehouse_config', 'customize_warehouse'],
  btn_warehouse_config_apply: ['warehouse_config', 'customize_warehouse'],
  // Form buttons - Permissions Modal
  form_permissions: ['manage_permissions'],
  btn_permissions_save: ['manage_permissions'],
  btn_permissions_cancel: ['manage_permissions'],
  btn_permissions_add_role: ['manage_permissions'],
  btn_permissions_edit_role: ['manage_permissions'],
  btn_permissions_delete_role: ['manage_permissions'],
  // Form buttons - Production Control Modal
  form_production_control: ['manage_production'],
  btn_production_control_save: ['manage_production'],
  btn_production_control_cancel: ['manage_production'],
  btn_production_control_start: ['manage_production'],
  btn_production_control_stop: ['manage_production'],
  btn_production_control_schedule: ['manage_production', 'manage_production_schedule'],
  // Form buttons - Cluster Manager
  form_cluster_manager: ['manage_clusters'],
  btn_cluster_manager_save: ['manage_clusters'],
  btn_cluster_manager_cancel: ['manage_clusters'],
  btn_cluster_manager_add: ['create_cluster'],
  btn_cluster_manager_edit: ['manage_clusters'],
  btn_cluster_manager_delete: ['manage_clusters'],
  // Form buttons - Create Cluster Modal
  form_create_cluster: ['create_cluster'],
  btn_create_cluster_save: ['create_cluster'],
  btn_create_cluster_cancel: ['create_cluster'],
  // Form buttons - Transfer Goods Modal
  form_transfer_goods: ['transfer_goods'],
  btn_transfer_goods_save: ['transfer_goods'],
  btn_transfer_goods_cancel: ['transfer_goods'],
  // Toggle permissions buttons
  btn_toggle_warehouse: ['all'],
  btn_toggle_production: ['all'],
  btn_toggle_dashboard: ['all'],
  btn_toggle_employees: ['all'],
  btn_toggle_reports: ['all'],
  btn_toggle_inventory: ['all'],
  btn_toggle_alerts: ['all'],
  btn_toggle_settings: ['all'],
  btn_toggle_products: ['all'],
  btn_toggle_leave_requests: ['all'],
  btn_toggle_notifications: ['all'],
  // Leave Request buttons
  btn_create_leave_request: ['create_leave_requests'],
  btn_approve_leave_request: ['approve_leave_requests'],
  btn_reject_leave_request: ['reject_leave_requests'],
  btn_delete_leave_request: ['delete_leave_requests'],
  // Notification buttons
  btn_create_notification: ['create_notifications'],
  btn_edit_notification: ['edit_notifications'],
  btn_delete_notification: ['delete_notifications'],
  btn_send_notification: ['send_notifications'],
  
  // Import/Export Management buttons
  btn_add_import_order: ['create_import_orders'],
  btn_add_export_order: ['create_export_orders'],
  btn_view_order: ['view_import_export_orders'],
  btn_edit_order: ['edit_import_export_orders'],
  btn_delete_order: ['delete_import_export_orders'],
  btn_print_order: ['print_import_export_orders'],
  btn_refresh_orders: ['view_import_export_orders'],
  
  // Product Management buttons
  btn_add_product: ['manage_products'],
  btn_edit_product: ['edit_products'],
  btn_delete_product: ['delete_products'],
  btn_import_product: ['import_products'],
  btn_export_product: ['export_products'],
  btn_refresh_products: ['view_products'],
  
  // Supplier Management buttons
  btn_add_supplier: ['manage_suppliers'],
  btn_edit_supplier: ['edit_suppliers'],
  btn_delete_supplier: ['delete_suppliers'],
  btn_view_supplier: ['view_suppliers'],
  btn_refresh_suppliers: ['view_suppliers'],
  
  // Category Management buttons
  btn_add_category: ['manage_categories'],
  btn_edit_category: ['edit_categories'],
  btn_delete_category: ['delete_categories'],
  btn_view_category: ['view_categories'],
  btn_refresh_categories: ['view_categories'],
  
  // Employee Management buttons
  btn_add_employee: ['manage_users'],
  btn_edit_employee: ['edit_users'],
  btn_delete_employee: ['delete_users'],
  btn_view_employee: ['view_employees'],
  btn_refresh_employees: ['view_employees'],
  
  // Settings buttons
  btn_save_settings: ['manage_settings'],
  btn_reset_settings: ['manage_settings'],
  btn_export_settings: ['manage_settings'],
  btn_import_settings: ['manage_settings'],
  
  // Reports buttons
  btn_generate_report: ['view_reports'],
  btn_export_report: ['export_reports'],
  btn_print_report: ['print_reports'],
  btn_schedule_report: ['schedule_reports'],
  
  // Dashboard buttons
  btn_refresh_dashboard: ['view_dashboard'],
  btn_customize_dashboard: ['customize_dashboard'],
  btn_export_dashboard: ['export_dashboard'],
  
  // Production Management buttons
  btn_add_production_order: ['create_production_order'],
  btn_edit_production_order: ['edit_production_order'],
  btn_delete_production_order: ['delete_production_order'],
  btn_start_production: ['manage_production'],
  btn_stop_production: ['manage_production'],
  btn_schedule_production: ['manage_production_schedule'],
  
  // Alerts Management buttons
  btn_add_alert: ['create_alert'],
  btn_edit_alert: ['manage_alerts'],
  btn_delete_alert: ['delete_alert'],
  btn_mark_alert_read: ['manage_alerts'],
  btn_acknowledge_alert: ['manage_alerts'],
  
  // Leave Request Management buttons
  btn_add_leave_request: ['create_leave_requests'],
  btn_edit_leave_request: ['edit_leave_requests'],
  btn_cancel_leave_request: ['cancel_leave_requests'],
  
  // Attendance Management buttons
  btn_clock_in: ['create_attendance'],
  btn_clock_out: ['create_attendance'],
  btn_approve_attendance: ['approve_attendance'],
  btn_reject_attendance: ['reject_attendance'],
  
  // Warehouse Cell Details buttons
  btn_import_to_cell: ['import_products'],
  btn_export_from_cell: ['export_products'],
  btn_edit_cell: ['edit_warehouse'],
  btn_delete_cell: ['delete_warehouse'],
  btn_transfer_from_cell: ['transfer_goods'],
  
  // Inventory Check buttons
  btn_start_inventory_check: ['initiate_inventory_check'],
  btn_save_inventory_check: ['perform_inventory_check'],
  btn_approve_inventory_check: ['approve_inventory_adjustments'],
  btn_reject_inventory_check: ['reject_inventory_adjustments'],
  btn_export_inventory_report: ['export_reports'],
  btn_print_inventory_report: ['print_reports'],
  
  // Maintenance buttons
  btn_schedule_maintenance: ['create_maintenance_task'],
  btn_complete_maintenance: ['mark_task_complete'],
  btn_assign_maintenance: ['assign_maintenance_task'],
  btn_cancel_maintenance: ['cancel_maintenance_task'],
  
  // General action buttons
  btn_save: ['all'],
  btn_cancel: ['all'],
  btn_delete: ['all'],
  btn_edit: ['all'],
  btn_view: ['all'],
  btn_add: ['all'],
  btn_remove: ['all'],
  btn_confirm: ['all'],
  btn_close: ['all'],
  btn_back: ['all'],
  btn_next: ['all'],
  btn_previous: ['all'],
  btn_finish: ['all'],
  btn_submit: ['all'],
  btn_reset: ['all'],
  btn_clear: ['all'],
  btn_search: ['all'],
  btn_sort: ['all'],
  btn_print: ['all'],
  btn_download: ['all'],
  btn_upload: ['all']
};
// Route permissions mapping - removed as it's not used
// List of module-related permissions
const warehousePermissions = ['view_warehouse', 'edit_warehouse', 'manage_locations', 'view_cell_details', 'customize_warehouse', 'warehouse_config', 'use_warehouse_filters', 'drag_drop_position', 'transfer_goods', 'empty_cell', 'manage_clusters', 'create_cluster'];
const productionPermissions = ['view_production', 'manage_production', 'create_production_order', 'edit_production_order', 'delete_production_order', 'manage_machines', 'manage_production_schedule'];
const dashboardPermissions = ['view_dashboard', 'customize_dashboard'];
const employeesPermissions = ['view_employees', 'view_employee_performance', 'assign_staff', 'manage_permissions', 'manage_users', 'view_staff_info'];
const reportsPermissions = ['view_reports', 'export_reports', 'view_analytics', 'view_activities'];
const inventoryCheckPermissions = ['inventory_check', 'initiate_inventory_check', 'perform_inventory_check', 'verify_inventory_check', 'approve_inventory_adjustments', 'view_inventory_check_history', 'inventory_detail'];
const alertsPermissions = ['view_alerts', 'manage_alerts', 'create_alert', 'delete_alert'];
const settingsPermissions = ['manage_settings'];
const productsPermissions = ['view_products', 'edit_products', 'delete_products', 'import_products', 'export_products', 'track_products', 'manage_products', 'manage_inventory'];
const leaveRequestsPermissions = ['view_leave_requests', 'create_leave_requests', 'approve_leave_requests', 'reject_leave_requests', 'delete_leave_requests', 'edit_leave_requests'];
const notificationsPermissions = ['view_notifications', 'create_notifications', 'edit_notifications', 'delete_notifications', 'send_notifications'];
const attendancePermissions = ['view_attendance', 'manage_attendance', 'create_attendance', 'edit_attendance', 'delete_attendance', 'export_attendance'];
export const PermissionProvider: React.FC<{
  children: React.ReactNode;
}> = ({
  children
}) => {
  const [users, setUsers] = useState<User[]>(defaultUsers);
  const [roles, setRoles] = useState<Role[]>(defaultRoles);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  // Filter roles based on current user role
  const getFilteredRoles = (): Role[] => {
    if (!currentUserRole) return defaultRoles;
    
    // Team leader should not see admin role
    if (currentUserRole === 'TeamLeader' || currentUserRole === 'team_leader' || currentUserRole === 'Team_Leader') {
      return defaultRoles.filter(role => role.id !== 'admin');
    }
    
    // Sales role should not see admin role
    if (currentUserRole === 'sales' || currentUserRole === 'Sales') {
      return defaultRoles.filter(role => role.id !== 'admin');
    }
    
    // Warehouse role should not see admin role
    if (currentUserRole === 'warehouse' || currentUserRole === 'Warehouse') {
      return defaultRoles.filter(role => role.id !== 'admin');
    }
    
    // Admin can see all roles
    return defaultRoles;
  };
  const {
    currentUser
  } = useUser();
  // States to track if modules are hidden
  const [isWarehouseHidden, setIsWarehouseHidden] = useState(false);
  const [isProductionHidden, setIsProductionHidden] = useState(false);
  const [isDashboardHidden, setIsDashboardHidden] = useState(false);
  const [isEmployeesHidden, setIsEmployeesHidden] = useState(false);
  const [isReportsHidden, setIsReportsHidden] = useState(false);
  const [isInventoryHidden, setIsInventoryHidden] = useState(false);
  const [isAlertsHidden, setIsAlertsHidden] = useState(false);
  const [isSettingsHidden, setIsSettingsHidden] = useState(false);
  const [isProductsHidden, setIsProductsHidden] = useState(false);
  const [isLeaveRequestsHidden, setIsLeaveRequestsHidden] = useState(false);
  const [isNotificationsHidden, setIsNotificationsHidden] = useState(false);
  const [isAttendanceHidden, setIsAttendanceHidden] = useState(false);
  // Toggle module permissions functions
  const toggleWarehousePermissions = () => {
    setIsWarehouseHidden(!isWarehouseHidden);
  };
  const toggleProductionPermissions = () => {
    setIsProductionHidden(!isProductionHidden);
  };
  const toggleDashboardPermissions = () => {
    setIsDashboardHidden(!isDashboardHidden);
  };
  const toggleEmployeesPermissions = () => {
    setIsEmployeesHidden(!isEmployeesHidden);
  };
  const toggleReportsPermissions = () => {
    setIsReportsHidden(!isReportsHidden);
  };
  const toggleInventoryPermissions = () => {
    setIsInventoryHidden(!isInventoryHidden);
  };
  const toggleAlertsPermissions = () => {
    setIsAlertsHidden(!isAlertsHidden);
  };
  const toggleSettingsPermissions = () => {
    setIsSettingsHidden(!isSettingsHidden);
  };
  const toggleProductsPermissions = () => {
    setIsProductsHidden(!isProductsHidden);
  };
  const toggleLeaveRequestsPermissions = () => {
    setIsLeaveRequestsHidden(!isLeaveRequestsHidden);
  };
  const toggleNotificationsPermissions = () => {
    setIsNotificationsHidden(!isNotificationsHidden);
  };
  const toggleAttendancePermissions = () => {
    setIsAttendanceHidden(!isAttendanceHidden);
  };

  // Reload permissions from API
  const reloadPermissions = async () => {
    try {
      await permissionService.reloadPermissions();
      const userRole = permissionService.getUserRole();
      setCurrentUserRole(userRole);
      console.log('Permissions reloaded in context');
    } catch (error) {
      console.error('Failed to reload permissions in context:', error);
    }
  };

  // Initialize permissions from API
  useEffect(() => {
    const initializePermissions = async () => {
      try {
        await permissionService.initializePermissions();
        const userRole = permissionService.getUserRole();
        setCurrentUserRole(userRole);
        setPermissionsLoaded(true);
        // console.log('Permissions initialized for role:', userRole);
      } catch (error) {
        console.error('Failed to initialize permissions:', error);
        // Fallback to admin for development
        setCurrentUserRole('admin');
        setPermissionsLoaded(true);
      }
    };

    // Always initialize permissions for development
    initializePermissions();
  }, [currentUser]);

  // Check if a user has a specific permission
  const hasPermission = (permission: string): boolean => {
    // If permissions not loaded yet, allow access temporarily
    if (!permissionsLoaded) {
      return true;
    }
    
    // Use API-based permission checking
    return permissionService.hasPermission(permission);
  };
  // Check if a button/UI element should be visible
  const isButtonVisible = (buttonId: string): boolean => {
    // If permissions not loaded yet, allow access temporarily
    if (!permissionsLoaded) {
      return true;
    }
    
    // Use API-based button visibility checking
    return permissionService.isButtonVisible(buttonId);
  };
  
  // Check if a user can access a specific route
  const canUserAccessRoute = (route: string): boolean => {
    // If permissions not loaded yet, allow access temporarily
    if (!permissionsLoaded) {
      return true;
    }
    
    // Use API-based route access checking
    return permissionService.canAccessRoute(route);
  };
  // Add a new user
  const addUser = (user: User) => {
    const newUser = {
      ...user,
      id: Math.max(...users.map(u => u.id), 0) + 1
    };
    setUsers(prevUsers => [...prevUsers, newUser]);
    // Update user count for the role
    setRoles(prevRoles => prevRoles.map(role => role.id === user.role ? {
      ...role,
      users: role.users + 1
    } : role));
  };
  // Update an existing user
  const updateUser = (updatedUser: User) => {
    const originalUser = users.find(u => u.id === updatedUser.id);
    setUsers(prevUsers => prevUsers.map(user => user.id === updatedUser.id ? updatedUser : user));
    // If role changed, update user counts
    if (originalUser && originalUser.role !== updatedUser.role) {
      setRoles(prevRoles => prevRoles.map(role => {
        if (role.id === originalUser.role) {
          return {
            ...role,
            users: Math.max(0, role.users - 1)
          };
        }
        if (role.id === updatedUser.role) {
          return {
            ...role,
            users: role.users + 1
          };
        }
        return role;
      }));
    }
  };
  // Remove a user
  const removeUser = (userId: number) => {
    const userToRemove = users.find(u => u.id === userId);
    if (userToRemove) {
      setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
      // Update user count for the role
      setRoles(prevRoles => prevRoles.map(role => role.id === userToRemove.role ? {
        ...role,
        users: Math.max(0, role.users - 1)
      } : role));
    }
  };
  // Add a new role
  const addRole = (role: Role) => {
    setRoles(prevRoles => [...prevRoles, role]);
  };
  // Update an existing role
  const updateRole = (updatedRole: Role) => {
    setRoles(prevRoles => prevRoles.map(role => role.id === updatedRole.id ? updatedRole : role));
  };
  // Remove a role
  const removeRole = (roleId: string) => {
    // Cannot remove the 'admin' role
    if (roleId === 'admin') return;
    setRoles(prevRoles => prevRoles.filter(role => role.id !== roleId));
    // Update users with this role to have a default role
    setUsers(prevUsers => prevUsers.map(user => user.role === roleId ? {
      ...user,
      role: 'sales'
    } : user));
  };
  // Get permission groups
  const getPermissionGroups = (): PermissionGroup[] => {
    return permissionGroupsData;
  };
  // Set current user role from UserContext when it changes
  useEffect(() => {
    if (currentUser && currentUser.role) {
      setCurrentUserRole(currentUser.role);
    } else {
      setCurrentUserRole(null);
    }
  }, [currentUser]);
  return <PermissionContext.Provider value={{
    users,
    roles: getFilteredRoles(),
    currentUserRole,
    permissionsLoaded,
    hasPermission,
    isButtonVisible,
    canUserAccessRoute,
    addUser,
    updateUser,
    removeUser,
    addRole,
    updateRole,
    removeRole,
    getPermissionGroups,
    isWarehouseHidden,
    toggleWarehousePermissions,
    isProductionHidden,
    toggleProductionPermissions,
    isDashboardHidden,
    toggleDashboardPermissions,
    isEmployeesHidden,
    toggleEmployeesPermissions,
    isReportsHidden,
    toggleReportsPermissions,
    isInventoryHidden,
    toggleInventoryPermissions,
    isAlertsHidden,
    toggleAlertsPermissions,
    isSettingsHidden,
    toggleSettingsPermissions,
    isProductsHidden,
    toggleProductsPermissions,
    isLeaveRequestsHidden,
    toggleLeaveRequestsPermissions,
    isNotificationsHidden,
    toggleNotificationsPermissions,
    isAttendanceHidden,
    toggleAttendancePermissions,
    reloadPermissions
  }}>
      {children}
    </PermissionContext.Provider>;
};
export const usePermission = () => {
  const context = useContext(PermissionContext);
  if (!context) {
    throw new Error('usePermission must be used within a PermissionProvider');
  }
  return context;
};