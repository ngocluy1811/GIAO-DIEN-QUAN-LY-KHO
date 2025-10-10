import React, { useState, useEffect } from 'react';
import { permissionService } from '../../services/PermissionService';

interface Permission {
  key: string;
  name: string;
  module: string;
  isEnabled: boolean;
}

interface Role {
  id: string;
  name: string;
  description: string;
  color: string;
}

const PermissionFormStandard: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<string>('admin');
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Định nghĩa tất cả quyền theo 17 form lớn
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
    
    // 17. BẢO TRÌ
    { key: 'view_maintenance_schedule', name: 'Xem Lịch Bảo trì', module: 'Bảo trì', isEnabled: false },
    { key: 'create_maintenance_task', name: 'Tạo Tác vụ Bảo trì', module: 'Bảo trì', isEnabled: false },
    { key: 'assign_maintenance_task', name: 'Phân công Tác vụ', module: 'Bảo trì', isEnabled: false },
    { key: 'mark_task_complete', name: 'Đánh dấu Hoàn thành', module: 'Bảo trì', isEnabled: false },
    { key: 'maintenance', name: 'Bảo trì', module: 'Bảo trì', isEnabled: false }
  ];

  // Load roles và permissions khi component mount
  useEffect(() => {
    loadRoles();
  }, []);

  // Load permissions khi selectedRole thay đổi
  useEffect(() => {
    if (selectedRole) {
      loadPermissions();
    }
  }, [selectedRole]);

  const loadRoles = async () => {
    try {
      const rolesData = await permissionService.getAllRoles();
      setRoles(rolesData);
      if (rolesData.length > 0) {
        setSelectedRole(rolesData[0].id);
      }
    } catch (error) {
      console.error('Error loading roles:', error);
      setError('Không thể tải danh sách vai trò');
    }
  };

  const loadPermissions = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Loading permissions for role:', selectedRole);

      // Get current permissions for selected role
      const rolePermissions = await permissionService.getRolePermissions(selectedRole);
      
      console.log('Role permissions received:', rolePermissions);
      
      // Update permissions with current status
      const updatedPermissions = allPermissions.map(permission => ({
        ...permission,
        isEnabled: rolePermissions.includes(permission.key)
      }));

      console.log('Updated permissions:', updatedPermissions.slice(0, 5));

      setPermissions(updatedPermissions);
    } catch (error) {
      console.error('Error loading permissions:', error);
      setError('Không thể tải danh sách quyền');
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionToggle = (permissionKey: string, isEnabled: boolean) => {
    setPermissions(prev => 
      prev.map(permission => 
        permission.key === permissionKey 
          ? { ...permission, isEnabled }
          : permission
      )
    );
  };

  const handleModuleToggle = (module: string, isEnabled: boolean) => {
    setPermissions(prev => 
      prev.map(permission => 
        permission.module === module 
          ? { ...permission, isEnabled }
          : permission
      )
    );
  };

  const handleSelectAll = () => {
    setPermissions(prev => 
      prev.map(permission => ({ ...permission, isEnabled: true }))
    );
  };

  const handleDeselectAll = () => {
    setPermissions(prev => 
      prev.map(permission => ({ ...permission, isEnabled: false }))
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      // Get enabled permissions
      const enabledPermissions = (permissions || [])
        .filter(p => p.isEnabled)
        .map(p => p.key);

      console.log('Saving permissions for role:', selectedRole, 'permissions:', enabledPermissions);

      // Save permissions using the existing API
      const success = await permissionService.savePermissions(selectedRole, enabledPermissions);
      
      if (success) {
        setSuccess('Đã lưu phân quyền thành công!');
        // Reload permissions to confirm
        await loadPermissions();
      } else {
        setError('Không thể lưu phân quyền');
      }
    } catch (error) {
      console.error('Error saving permissions:', error);
      setError('Có lỗi xảy ra khi lưu phân quyền');
    } finally {
      setSaving(false);
    }
  };

  // Group permissions by module
  const groupedPermissions = (permissions || []).reduce((acc, permission) => {
    if (!acc[permission.module]) {
      acc[permission.module] = [];
    }
    acc[permission.module].push(permission);
    return acc;
  }, {} as { [key: string]: Permission[] });

  // Get module stats
  const getModuleStats = (module: string) => {
    const modulePermissions = groupedPermissions[module] || [];
    const enabledCount = (modulePermissions || []).filter(p => p.isEnabled).length;
    const totalCount = (modulePermissions || []).length;
    return { enabledCount, totalCount };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900">Quản lý Phân quyền Chi tiết</h2>
        <p className="text-gray-600 mt-2">Bật/tắt từng quyền cho từng vai trò trong hệ thống</p>
      </div>

      {/* Role Selection */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Chọn vai trò để phân quyền</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {roles.map(role => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                selectedRole === role.id
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-300 bg-white hover:border-gray-400 hover:shadow-sm'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div 
                  className={`w-4 h-4 rounded-full`}
                  style={{ backgroundColor: role.color }}
                ></div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">{role.name}</div>
                  <div className="text-sm text-gray-500">{role.description}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Permissions Matrix */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">
              Quyền cho {roles.find(r => r.id === selectedRole)?.name}
            </h3>
            <div className="flex space-x-2">
              <button
                onClick={handleSelectAll}
                className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Chọn tất cả
              </button>
              <button
                onClick={handleDeselectAll}
                className="px-4 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Bỏ chọn tất cả
              </button>
            </div>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {Object.entries(groupedPermissions).map(([module, modulePermissions]) => {
            const { enabledCount, totalCount } = getModuleStats(module);
            const allEnabled = enabledCount === totalCount;
            const someEnabled = enabledCount > 0 && enabledCount < totalCount;
            
            return (
              <div key={module} className="border-b border-gray-100 last:border-b-0">
                {/* Module Header */}
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={allEnabled}
                        ref={input => {
                          if (input) input.indeterminate = someEnabled;
                        }}
                        onChange={(e) => handleModuleToggle(module, e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <h4 className="text-sm font-medium text-gray-800">{module}</h4>
                    </div>
                    <div className="text-xs text-gray-500">
                      {enabledCount} / {totalCount} quyền được bật
                    </div>
                  </div>
                </div>
                
                {/* Module Permissions */}
                {modulePermissions.map(permission => (
                  <div key={permission.key} className="flex items-center justify-between py-3 px-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">{permission.name}</div>
                      <div className="text-xs text-gray-500">{permission.key}</div>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={permission.isEnabled}
                        onChange={(e) => handlePermissionToggle(permission.key, e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-red-600">{error}</p>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-green-600">{success}</p>
            </div>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="flex justify-end space-x-4">
        <button
          onClick={loadPermissions}
          disabled={loading}
          className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Tải lại
        </button>
        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </div>
    </div>
  );
};

export default PermissionFormStandard;
