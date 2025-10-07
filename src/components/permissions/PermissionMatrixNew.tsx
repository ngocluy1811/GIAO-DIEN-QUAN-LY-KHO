import React, { useState, useEffect } from 'react';
import { permissionService } from '../../services/PermissionService';
import PermissionToggle from './PermissionToggle';

interface Permission {
  key: string;
  name: string;
  module: string;
  isEnabled: boolean;
}

interface Role {
  id: string;
  name: string;
  permissions: Permission[];
}

const PermissionMatrixNew: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Define all permissions with their details organized by major forms
  const allPermissions: Permission[] = [
    // 1. TỔNG QUAN (Dashboard)
    { key: 'view_dashboard', name: 'Xem Tổng quan', module: 'Tổng quan', isEnabled: false },
    { key: 'customize_dashboard', name: 'Tùy chỉnh Tổng quan', module: 'Tổng quan', isEnabled: false },
    { key: 'export_dashboard', name: 'Xuất Tổng quan', module: 'Tổng quan', isEnabled: false },
    
    // 2. QUẢN LÝ KHO
    { key: 'view_warehouse', name: 'Xem Quản lý kho', module: 'Quản lý kho', isEnabled: false },
    { key: 'edit_warehouse', name: 'Chỉnh sửa Kho', module: 'Quản lý kho', isEnabled: false },
    { key: 'manage_locations', name: 'Quản lý Vị trí', module: 'Quản lý kho', isEnabled: false },
    { key: 'view_cell_details', name: 'Xem Chi tiết Ô', module: 'Quản lý kho', isEnabled: false },
    { key: 'customize_warehouse', name: 'Tùy chỉnh Kho', module: 'Quản lý kho', isEnabled: false },
    { key: 'warehouse_config', name: 'Cấu hình Kho', module: 'Quản lý kho', isEnabled: false },
    { key: 'use_warehouse_filters', name: 'Sử dụng Bộ lọc', module: 'Quản lý kho', isEnabled: false },
    { key: 'drag_drop_position', name: 'Kéo thả Vị trí', module: 'Quản lý kho', isEnabled: false },
    { key: 'transfer_goods', name: 'Chuyển hàng', module: 'Quản lý kho', isEnabled: false },
    { key: 'empty_cell', name: 'Làm trống Ô', module: 'Quản lý kho', isEnabled: false },
    { key: 'manage_clusters', name: 'Quản lý Cụm', module: 'Quản lý kho', isEnabled: false },
    { key: 'create_cluster', name: 'Tạo Cụm', module: 'Quản lý kho', isEnabled: false },
    
    // 3. QUẢN LÝ SẢN XUẤT
    { key: 'view_production', name: 'Xem Quản lý sản xuất', module: 'Quản lý sản xuất', isEnabled: false },
    { key: 'manage_production', name: 'Quản lý Sản xuất', module: 'Quản lý sản xuất', isEnabled: false },
    { key: 'create_production_order', name: 'Tạo Lệnh Sản xuất', module: 'Quản lý sản xuất', isEnabled: false },
    { key: 'edit_production_order', name: 'Chỉnh sửa Lệnh', module: 'Quản lý sản xuất', isEnabled: false },
    { key: 'delete_production_order', name: 'Xóa Lệnh', module: 'Quản lý sản xuất', isEnabled: false },
    { key: 'manage_machines', name: 'Quản lý Máy móc', module: 'Quản lý sản xuất', isEnabled: false },
    { key: 'manage_production_schedule', name: 'Quản lý Lịch Sản xuất', module: 'Quản lý sản xuất', isEnabled: false },
    
    // 4. QUẢN LÝ NHÂN VIÊN
    { key: 'view_employees', name: 'Xem Quản lý nhân viên', module: 'Quản lý nhân viên', isEnabled: false },
    { key: 'view_employee_performance', name: 'Xem Hiệu suất', module: 'Quản lý nhân viên', isEnabled: false },
    { key: 'assign_staff', name: 'Phân công Nhân viên', module: 'Quản lý nhân viên', isEnabled: false },
    { key: 'view_staff_info', name: 'Xem Thông tin Nhân viên', module: 'Quản lý nhân viên', isEnabled: false },
    
    // 5. BÁO CÁO
    { key: 'view_reports', name: 'Xem Báo cáo', module: 'Báo cáo', isEnabled: false },
    { key: 'export_reports', name: 'Xuất Báo cáo', module: 'Báo cáo', isEnabled: false },
    { key: 'view_activities', name: 'Xem Hoạt động', module: 'Báo cáo', isEnabled: false },
    { key: 'print_reports', name: 'In Báo cáo', module: 'Báo cáo', isEnabled: false },
    { key: 'schedule_reports', name: 'Lên lịch Báo cáo', module: 'Báo cáo', isEnabled: false },
    
    // 6. SẢN PHẨM
    { key: 'view_products', name: 'Xem Sản phẩm', module: 'Sản phẩm', isEnabled: false },
    { key: 'edit_products', name: 'Chỉnh sửa Sản phẩm', module: 'Sản phẩm', isEnabled: false },
    { key: 'delete_products', name: 'Xóa Sản phẩm', module: 'Sản phẩm', isEnabled: false },
    { key: 'import_products', name: 'Nhập Sản phẩm', module: 'Sản phẩm', isEnabled: false },
    { key: 'export_products', name: 'Xuất Sản phẩm', module: 'Sản phẩm', isEnabled: false },
    { key: 'track_products', name: 'Theo dõi Sản phẩm', module: 'Sản phẩm', isEnabled: false },
    { key: 'manage_products', name: 'Quản lý Sản phẩm', module: 'Sản phẩm', isEnabled: false },
    { key: 'manage_inventory', name: 'Quản lý Tồn kho', module: 'Sản phẩm', isEnabled: false },
    
    // 7. DANH MỤC
    { key: 'view_categories', name: 'Xem Danh mục', module: 'Danh mục', isEnabled: false },
    { key: 'manage_categories', name: 'Quản lý Danh mục', module: 'Danh mục', isEnabled: false },
    { key: 'edit_categories', name: 'Chỉnh sửa Danh mục', module: 'Danh mục', isEnabled: false },
    { key: 'delete_categories', name: 'Xóa Danh mục', module: 'Danh mục', isEnabled: false },
    
    // 8. NHÀ CUNG CẤP
    { key: 'view_suppliers', name: 'Xem Nhà cung cấp', module: 'Nhà cung cấp', isEnabled: false },
    { key: 'manage_suppliers', name: 'Quản lý Nhà cung cấp', module: 'Nhà cung cấp', isEnabled: false },
    { key: 'edit_suppliers', name: 'Chỉnh sửa Nhà cung cấp', module: 'Nhà cung cấp', isEnabled: false },
    { key: 'delete_suppliers', name: 'Xóa Nhà cung cấp', module: 'Nhà cung cấp', isEnabled: false },
    
    // 9. LÔ HÀNG
    { key: 'view_batches', name: 'Xem Lô hàng', module: 'Lô hàng', isEnabled: false },
    { key: 'manage_batches', name: 'Quản lý Lô hàng', module: 'Lô hàng', isEnabled: false },
    { key: 'create_batches', name: 'Tạo Lô hàng', module: 'Lô hàng', isEnabled: false },
    { key: 'edit_batches', name: 'Chỉnh sửa Lô hàng', module: 'Lô hàng', isEnabled: false },
    { key: 'delete_batches', name: 'Xóa Lô hàng', module: 'Lô hàng', isEnabled: false },
    { key: 'track_batches', name: 'Theo dõi Lô hàng', module: 'Lô hàng', isEnabled: false },
    
    // 10. NHẬP/XUẤT HÀNG
    { key: 'view_import_export_orders', name: 'Xem Nhập/xuất hàng', module: 'Nhập/xuất hàng', isEnabled: false },
    { key: 'create_import_orders', name: 'Tạo Đơn Nhập', module: 'Nhập/xuất hàng', isEnabled: false },
    { key: 'create_export_orders', name: 'Tạo Đơn Xuất', module: 'Nhập/xuất hàng', isEnabled: false },
    { key: 'edit_import_export_orders', name: 'Chỉnh sửa Đơn', module: 'Nhập/xuất hàng', isEnabled: false },
    { key: 'delete_import_export_orders', name: 'Xóa Đơn', module: 'Nhập/xuất hàng', isEnabled: false },
    { key: 'print_import_export_orders', name: 'In Đơn', module: 'Nhập/xuất hàng', isEnabled: false },
    
    // 11. KIỂM KÊ
    { key: 'inventory_check', name: 'Xem Kiểm kê', module: 'Kiểm kê', isEnabled: false },
    { key: 'initiate_inventory_check', name: 'Khởi tạo Kiểm kê', module: 'Kiểm kê', isEnabled: false },
    { key: 'perform_inventory_check', name: 'Thực hiện Kiểm kê', module: 'Kiểm kê', isEnabled: false },
    { key: 'verify_inventory_check', name: 'Xác minh Kiểm kê', module: 'Kiểm kê', isEnabled: false },
    { key: 'approve_inventory_adjustments', name: 'Duyệt Điều chỉnh', module: 'Kiểm kê', isEnabled: false },
    { key: 'view_inventory_check_history', name: 'Xem Lịch sử Kiểm kê', module: 'Kiểm kê', isEnabled: false },
    { key: 'inventory_detail', name: 'Chi tiết Kiểm kê', module: 'Kiểm kê', isEnabled: false },
    
    // 12. ĐƠN XIN PHÉP
    { key: 'view_leave_requests', name: 'Xem Đơn xin phép', module: 'Đơn xin phép', isEnabled: false },
    { key: 'manage_leave_requests', name: 'Quản lý Đơn xin phép', module: 'Đơn xin phép', isEnabled: false },
    { key: 'create_leave_requests', name: 'Tạo Đơn xin phép', module: 'Đơn xin phép', isEnabled: false },
    { key: 'edit_leave_requests', name: 'Chỉnh sửa Đơn', module: 'Đơn xin phép', isEnabled: false },
    { key: 'approve_leave_requests', name: 'Duyệt Đơn', module: 'Đơn xin phép', isEnabled: false },
    { key: 'reject_leave_requests', name: 'Từ chối Đơn', module: 'Đơn xin phép', isEnabled: false },
    { key: 'delete_leave_requests', name: 'Xóa Đơn', module: 'Đơn xin phép', isEnabled: false },
    { key: 'cancel_leave_requests', name: 'Hủy Đơn', module: 'Đơn xin phép', isEnabled: false },
    
    // 13. QUẢN LÝ THÔNG BÁO
    { key: 'view_notifications', name: 'Xem Quản lý thông báo', module: 'Quản lý thông báo', isEnabled: false },
    { key: 'manage_notifications', name: 'Quản lý Thông báo', module: 'Quản lý thông báo', isEnabled: false },
    { key: 'create_notifications', name: 'Tạo Thông báo', module: 'Quản lý thông báo', isEnabled: false },
    { key: 'edit_notifications', name: 'Chỉnh sửa Thông báo', module: 'Quản lý thông báo', isEnabled: false },
    { key: 'delete_notifications', name: 'Xóa Thông báo', module: 'Quản lý thông báo', isEnabled: false },
    { key: 'send_notifications', name: 'Gửi Thông báo', module: 'Quản lý thông báo', isEnabled: false },
    
    // 14. CHẤM CÔNG
    { key: 'view_attendance', name: 'Xem Chấm công', module: 'Chấm công', isEnabled: false },
    { key: 'manage_attendance', name: 'Quản lý Chấm công', module: 'Chấm công', isEnabled: false },
    { key: 'create_attendance', name: 'Tạo Chấm công', module: 'Chấm công', isEnabled: false },
    { key: 'edit_attendance', name: 'Chỉnh sửa Chấm công', module: 'Chấm công', isEnabled: false },
    { key: 'delete_attendance', name: 'Xóa Chấm công', module: 'Chấm công', isEnabled: false },
    { key: 'export_attendance', name: 'Xuất Chấm công', module: 'Chấm công', isEnabled: false },
    { key: 'approve_attendance', name: 'Duyệt Chấm công', module: 'Chấm công', isEnabled: false },
    { key: 'reject_attendance', name: 'Từ chối Chấm công', module: 'Chấm công', isEnabled: false },
    
    // 15. CẢNH BÁO
    { key: 'view_alerts', name: 'Xem Cảnh báo', module: 'Cảnh báo', isEnabled: false },
    { key: 'manage_alerts', name: 'Quản lý Cảnh báo', module: 'Cảnh báo', isEnabled: false },
    { key: 'create_alert', name: 'Tạo Cảnh báo', module: 'Cảnh báo', isEnabled: false },
    { key: 'delete_alert', name: 'Xóa Cảnh báo', module: 'Cảnh báo', isEnabled: false },
    
    // 16. CÀI ĐẶT
    { key: 'manage_settings', name: 'Quản lý Cài đặt', module: 'Cài đặt', isEnabled: false },
    { key: 'manage_permissions', name: 'Quản lý Phân quyền', module: 'Cài đặt', isEnabled: false },
    { key: 'manage_users', name: 'Quản lý Người dùng', module: 'Cài đặt', isEnabled: false },
    { key: 'view_users', name: 'Xem Người dùng', module: 'Cài đặt', isEnabled: false },
    { key: 'edit_users', name: 'Chỉnh sửa Người dùng', module: 'Cài đặt', isEnabled: false },
    { key: 'delete_users', name: 'Xóa Người dùng', module: 'Cài đặt', isEnabled: false },
    
    // 17. BẢO TRÌ (Maintenance)
    { key: 'view_maintenance_schedule', name: 'Xem Lịch Bảo trì', module: 'Bảo trì', isEnabled: false },
    { key: 'create_maintenance_task', name: 'Tạo Tác vụ Bảo trì', module: 'Bảo trì', isEnabled: false },
    { key: 'assign_maintenance_task', name: 'Phân công Tác vụ', module: 'Bảo trì', isEnabled: false },
    { key: 'mark_task_complete', name: 'Đánh dấu Hoàn thành', module: 'Bảo trì', isEnabled: false },
    { key: 'maintenance', name: 'Bảo trì', module: 'Bảo trì', isEnabled: false }
  ];

  // Define roles
  const roleDefinitions = [
    { id: 'admin', name: 'Quản trị viên' },
    { id: 'warehouse', name: 'Nhân viên Kho' },
    { id: 'team_leader', name: 'Trưởng nhóm' },
    { id: 'sales', name: 'Nhân viên Bán hàng' }
  ];

  useEffect(() => {
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    try {
      setLoading(true);
      const rolesData: Role[] = [];

      for (const roleDef of roleDefinitions) {
        try {
          const response = await permissionService.getRolePermissions(roleDef.id);
          const rolePermissions = response.map(permissionKey => {
            const permission = allPermissions.find(p => p.key === permissionKey);
            return permission || {
              key: permissionKey,
              name: permissionKey,
              module: 'Unknown',
              isEnabled: true
            };
          });

          // Add all permissions with their current status
          const allRolePermissions = allPermissions.map(permission => ({
            ...permission,
            isEnabled: rolePermissions.some(rp => rp.key === permission.key)
          }));

          rolesData.push({
            id: roleDef.id,
            name: roleDef.name,
            permissions: allRolePermissions
          });
        } catch (error) {
          console.error(`Error loading permissions for role ${roleDef.id}:`, error);
          // Add role with no permissions
          rolesData.push({
            id: roleDef.id,
            name: roleDef.name,
            permissions: allPermissions.map(p => ({ ...p, isEnabled: false }))
          });
        }
      }

      setRoles(rolesData);
    } catch (error) {
      console.error('Error loading permissions:', error);
      setError('Không thể tải danh sách quyền');
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionToggle = (roleId: string, permissionKey: string, isEnabled: boolean) => {
    setRoles(prevRoles => 
      prevRoles.map(role => 
        role.id === roleId 
          ? {
              ...role,
              permissions: role.permissions.map(permission =>
                permission.key === permissionKey 
                  ? { ...permission, isEnabled }
                  : permission
              )
            }
          : role
      )
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600 py-8">
        <p>{error}</p>
        <button 
          onClick={loadPermissions}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Quản lý Phân quyền Chi tiết</h2>
        <p className="text-gray-600 mt-2">Bật/tắt từng quyền cho từng vai trò</p>
      </div>

      {roles.map(role => {
        // Group permissions by module (form lớn)
        const groupedPermissions = role.permissions.reduce((acc, permission) => {
          if (!acc[permission.module]) {
            acc[permission.module] = [];
          }
          acc[permission.module].push(permission);
          return acc;
        }, {} as { [key: string]: Permission[] });

        return (
          <div key={role.id} className="bg-white rounded-lg shadow-md">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">{role.name}</h3>
              <p className="text-sm text-gray-600">
                {role.permissions.filter(p => p.isEnabled).length} / {role.permissions.length} quyền được bật
              </p>
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {Object.entries(groupedPermissions).map(([module, permissions]) => (
                <div key={`${role.id}-${module}`} className="border-b border-gray-100 last:border-b-0">
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                    <h4 className="text-sm font-medium text-gray-800">{module}</h4>
                    <p className="text-xs text-gray-500">
                      {permissions.filter(p => p.isEnabled).length} / {permissions.length} quyền được bật
                    </p>
                  </div>
                  {permissions.map(permission => (
                    <PermissionToggle
                      key={`${role.id}-${permission.key}`}
                      role={role.id}
                      permissionKey={permission.key}
                      permissionName={permission.name}
                      module={permission.module}
                      isEnabled={permission.isEnabled}
                      onToggle={(permissionKey, isEnabled) => 
                        handlePermissionToggle(role.id, permissionKey, isEnabled)
                      }
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PermissionMatrixNew;
