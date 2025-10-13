import React, { useState, useEffect } from 'react';
import { 
  ShieldIcon, 
  UsersIcon, 
  WarehouseIcon, 
  PackageIcon, 
  BarChart3Icon, 
  SettingsIcon,
  EyeIcon,
  EditIcon,
  TrashIcon,
  PlusIcon,
  CheckIcon,
  XIcon,
  SaveIcon,
  RefreshCwIcon
} from 'lucide-react';
import { useNotification } from '../modals/NotificationSystem';
import { permissionService } from '../../services/PermissionService';

// Define comprehensive permission categories and permissions
interface PermissionCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  permissions: Permission[];
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
  requiredFor: string[]; // Which roles need this permission
  isCore: boolean; // Core permission that can't be removed
}

interface RolePermission {
  role: string;
  permissions: string[];
}

const PermissionManagement: React.FC = () => {
  const { showNotification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string>('admin');
  const [rolePermissions, setRolePermissions] = useState<Record<string, string[]>>({});
  const [permissionCategories, setPermissionCategories] = useState<PermissionCategory[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  // Define all permission categories with detailed permissions
  const permissionCategoriesData: PermissionCategory[] = [
    {
      id: 'dashboard',
      name: 'Dashboard & Tổng quan',
      description: 'Quyền truy cập và quản lý dashboard',
      icon: <BarChart3Icon className="h-5 w-5" />,
      color: 'blue',
      permissions: [
        { id: 'view_dashboard', name: 'Xem dashboard', description: 'Xem trang tổng quan hệ thống', category: 'dashboard', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'customize_dashboard', name: 'Tùy chỉnh dashboard', description: 'Tùy chỉnh giao diện dashboard', category: 'dashboard', requiredFor: ['admin'], isCore: false },
        { id: 'export_dashboard', name: 'Xuất báo cáo dashboard', description: 'Xuất dữ liệu từ dashboard', category: 'dashboard', requiredFor: ['admin', 'warehouse'], isCore: false }
      ]
    },
    {
      id: 'warehouse',
      name: 'Quản lý Kho',
      description: 'Quyền quản lý kho hàng và vị trí',
      icon: <WarehouseIcon className="h-5 w-5" />,
      color: 'green',
      permissions: [
        { id: 'view_warehouse', name: 'Xem kho', description: 'Xem thông tin kho hàng', category: 'warehouse', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'edit_warehouse', name: 'Chỉnh sửa kho', description: 'Chỉnh sửa thông tin kho', category: 'warehouse', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'delete_warehouse', name: 'Xóa kho', description: 'Xóa kho hàng', category: 'warehouse', requiredFor: ['admin'], isCore: false },
        { id: 'warehouse_config', name: 'Cấu hình kho', description: 'Cấu hình thiết lập kho', category: 'warehouse', requiredFor: ['admin'], isCore: false },
        { id: 'view_cell_details', name: 'Xem chi tiết ô kho', description: 'Xem thông tin chi tiết các ô kho', category: 'warehouse', requiredFor: ['admin', 'warehouse'], isCore: true },
        { id: 'use_warehouse_filters', name: 'Sử dụng bộ lọc kho', description: 'Sử dụng các bộ lọc tìm kiếm kho', category: 'warehouse', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'drag_drop_position', name: 'Kéo thả vị trí', description: 'Thay đổi vị trí sản phẩm bằng kéo thả', category: 'warehouse', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'transfer_goods', name: 'Chuyển hàng', description: 'Chuyển hàng giữa các vị trí', category: 'warehouse', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'manage_clusters', name: 'Quản lý nhóm', description: 'Quản lý các nhóm sản phẩm', category: 'warehouse', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'create_cluster', name: 'Tạo nhóm mới', description: 'Tạo nhóm sản phẩm mới', category: 'warehouse', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'empty_cell', name: 'Làm trống ô', description: 'Làm trống các ô kho', category: 'warehouse', requiredFor: ['admin', 'warehouse'], isCore: false }
      ]
    },
    {
      id: 'products',
      name: 'Quản lý Sản phẩm',
      description: 'Quyền quản lý sản phẩm và danh mục',
      icon: <PackageIcon className="h-5 w-5" />,
      color: 'purple',
      permissions: [
        { id: 'view_products', name: 'Xem sản phẩm', description: 'Xem danh sách sản phẩm', category: 'products', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'manage_products', name: 'Quản lý sản phẩm', description: 'Thêm, sửa, xóa sản phẩm', category: 'products', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'edit_products', name: 'Chỉnh sửa sản phẩm', description: 'Chỉnh sửa thông tin sản phẩm', category: 'products', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'delete_products', name: 'Xóa sản phẩm', description: 'Xóa sản phẩm khỏi hệ thống', category: 'products', requiredFor: ['admin'], isCore: false },
        { id: 'import_products', name: 'Nhập sản phẩm', description: 'Nhập sản phẩm từ file', category: 'products', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'export_products', name: 'Xuất sản phẩm', description: 'Xuất danh sách sản phẩm', category: 'products', requiredFor: ['admin', 'warehouse', 'sales'], isCore: false },
        { id: 'view_categories', name: 'Xem danh mục', description: 'Xem danh sách danh mục', category: 'products', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'manage_categories', name: 'Quản lý danh mục', description: 'Thêm, sửa, xóa danh mục', category: 'products', requiredFor: ['admin'], isCore: false },
        { id: 'edit_categories', name: 'Chỉnh sửa danh mục', description: 'Chỉnh sửa thông tin danh mục', category: 'products', requiredFor: ['admin'], isCore: false },
        { id: 'delete_categories', name: 'Xóa danh mục', description: 'Xóa danh mục khỏi hệ thống', category: 'products', requiredFor: ['admin'], isCore: false }
      ]
    },
    {
      id: 'users',
      name: 'Quản lý Người dùng',
      description: 'Quyền quản lý người dùng và phân quyền',
      icon: <UsersIcon className="h-5 w-5" />,
      color: 'red',
      permissions: [
        { id: 'view_employees', name: 'Xem nhân viên', description: 'Xem danh sách nhân viên', category: 'users', requiredFor: ['admin', 'team_leader'], isCore: true },
        { id: 'manage_users', name: 'Quản lý người dùng', description: 'Thêm, sửa, xóa người dùng', category: 'users', requiredFor: ['admin'], isCore: false },
        { id: 'edit_users', name: 'Chỉnh sửa người dùng', description: 'Chỉnh sửa thông tin người dùng', category: 'users', requiredFor: ['admin'], isCore: false },
        { id: 'delete_users', name: 'Xóa người dùng', description: 'Xóa người dùng khỏi hệ thống', category: 'users', requiredFor: ['admin'], isCore: false },
        { id: 'manage_permissions', name: 'Quản lý phân quyền', description: 'Phân quyền cho người dùng', category: 'users', requiredFor: ['admin'], isCore: false }
      ]
    },
    {
      id: 'reports',
      name: 'Báo cáo & Thống kê',
      description: 'Quyền xem và tạo báo cáo',
      icon: <BarChart3Icon className="h-5 w-5" />,
      color: 'orange',
      permissions: [
        { id: 'view_reports', name: 'Xem báo cáo', description: 'Xem các báo cáo hệ thống', category: 'reports', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'export_reports', name: 'Xuất báo cáo', description: 'Xuất báo cáo ra file', category: 'reports', requiredFor: ['admin', 'warehouse', 'sales'], isCore: false },
        { id: 'print_reports', name: 'In báo cáo', description: 'In báo cáo ra giấy', category: 'reports', requiredFor: ['admin', 'warehouse', 'sales'], isCore: false },
        { id: 'schedule_reports', name: 'Lên lịch báo cáo', description: 'Tự động tạo báo cáo theo lịch', category: 'reports', requiredFor: ['admin'], isCore: false }
      ]
    },
    {
      id: 'import_export',
      name: 'Nhập/Xuất Hàng',
      description: 'Quyền quản lý đơn hàng nhập/xuất',
      icon: <PackageIcon className="h-5 w-5" />,
      color: 'teal',
      permissions: [
        { id: 'view_import_export_orders', name: 'Xem đơn hàng', description: 'Xem danh sách đơn nhập/xuất', category: 'import_export', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'create_import_orders', name: 'Tạo đơn nhập', description: 'Tạo đơn hàng nhập kho', category: 'import_export', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'create_export_orders', name: 'Tạo đơn xuất', description: 'Tạo đơn hàng xuất kho', category: 'import_export', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'edit_import_export_orders', name: 'Chỉnh sửa đơn hàng', description: 'Chỉnh sửa thông tin đơn hàng', category: 'import_export', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'delete_import_export_orders', name: 'Xóa đơn hàng', description: 'Xóa đơn hàng khỏi hệ thống', category: 'import_export', requiredFor: ['admin'], isCore: false },
        { id: 'print_import_export_orders', name: 'In đơn hàng', description: 'In đơn hàng ra giấy', category: 'import_export', requiredFor: ['admin', 'warehouse'], isCore: false }
      ]
    },
    {
      id: 'inventory',
      name: 'Kiểm kê Kho',
      description: 'Quyền thực hiện kiểm kê và điều chỉnh kho',
      icon: <WarehouseIcon className="h-5 w-5" />,
      color: 'indigo',
      permissions: [
        { id: 'inventory_check', name: 'Kiểm kê kho', description: 'Thực hiện kiểm kê kho hàng', category: 'inventory', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'initiate_inventory_check', name: 'Bắt đầu kiểm kê', description: 'Khởi tạo quá trình kiểm kê', category: 'inventory', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'perform_inventory_check', name: 'Thực hiện kiểm kê', description: 'Thực hiện kiểm kê chi tiết', category: 'inventory', requiredFor: ['admin', 'warehouse'], isCore: false },
        { id: 'approve_inventory_adjustments', name: 'Duyệt điều chỉnh', description: 'Duyệt các điều chỉnh kiểm kê', category: 'inventory', requiredFor: ['admin'], isCore: false },
        { id: 'reject_inventory_adjustments', name: 'Từ chối điều chỉnh', description: 'Từ chối các điều chỉnh kiểm kê', category: 'inventory', requiredFor: ['admin'], isCore: false }
      ]
    },
    {
      id: 'attendance',
      name: 'Chấm công',
      description: 'Quyền quản lý chấm công và nghỉ phép',
      icon: <UsersIcon className="h-5 w-5" />,
      color: 'pink',
      permissions: [
        { id: 'view_attendance', name: 'Xem chấm công', description: 'Xem lịch sử chấm công', category: 'attendance', requiredFor: ['admin', 'team_leader'], isCore: true },
        { id: 'create_attendance', name: 'Chấm công', description: 'Thực hiện chấm công vào/ra', category: 'attendance', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'edit_attendance', name: 'Chỉnh sửa chấm công', description: 'Chỉnh sửa thông tin chấm công', category: 'attendance', requiredFor: ['admin', 'team_leader'], isCore: false },
        { id: 'approve_attendance', name: 'Duyệt chấm công', description: 'Duyệt chấm công của nhân viên', category: 'attendance', requiredFor: ['admin', 'team_leader'], isCore: false },
        { id: 'reject_attendance', name: 'Từ chối chấm công', description: 'Từ chối chấm công của nhân viên', category: 'attendance', requiredFor: ['admin', 'team_leader'], isCore: false }
      ]
    },
    {
      id: 'leave_requests',
      name: 'Nghỉ phép',
      description: 'Quyền quản lý đơn nghỉ phép',
      icon: <UsersIcon className="h-5 w-5" />,
      color: 'yellow',
      permissions: [
        { id: 'view_leave_requests', name: 'Xem đơn nghỉ phép', description: 'Xem danh sách đơn nghỉ phép', category: 'leave_requests', requiredFor: ['admin', 'team_leader', 'warehouse', 'sales'], isCore: true },
        { id: 'create_leave_requests', name: 'Tạo đơn nghỉ phép', description: 'Tạo đơn xin nghỉ phép', category: 'leave_requests', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'approve_leave_requests', name: 'Duyệt đơn nghỉ phép', description: 'Duyệt đơn xin nghỉ phép', category: 'leave_requests', requiredFor: ['admin', 'team_leader'], isCore: false },
        { id: 'reject_leave_requests', name: 'Từ chối đơn nghỉ phép', description: 'Từ chối đơn xin nghỉ phép', category: 'leave_requests', requiredFor: ['admin', 'team_leader'], isCore: false },
        { id: 'delete_leave_requests', name: 'Xóa đơn nghỉ phép', description: 'Xóa đơn xin nghỉ phép', category: 'leave_requests', requiredFor: ['admin'], isCore: false }
      ]
    },
    {
      id: 'notifications',
      name: 'Thông báo',
      description: 'Quyền quản lý thông báo hệ thống',
      icon: <SettingsIcon className="h-5 w-5" />,
      color: 'cyan',
      permissions: [
        { id: 'view_notifications', name: 'Xem thông báo', description: 'Xem danh sách thông báo', category: 'notifications', requiredFor: ['admin', 'warehouse', 'sales'], isCore: true },
        { id: 'create_notifications', name: 'Tạo thông báo', description: 'Tạo thông báo mới', category: 'notifications', requiredFor: ['admin'], isCore: false },
        { id: 'edit_notifications', name: 'Chỉnh sửa thông báo', description: 'Chỉnh sửa thông báo', category: 'notifications', requiredFor: ['admin'], isCore: false },
        { id: 'delete_notifications', name: 'Xóa thông báo', description: 'Xóa thông báo khỏi hệ thống', category: 'notifications', requiredFor: ['admin'], isCore: false },
        { id: 'send_notifications', name: 'Gửi thông báo', description: 'Gửi thông báo cho người dùng', category: 'notifications', requiredFor: ['admin'], isCore: false }
      ]
    },
    {
      id: 'settings',
      name: 'Cài đặt Hệ thống',
      description: 'Quyền cấu hình hệ thống',
      icon: <SettingsIcon className="h-5 w-5" />,
      color: 'gray',
      permissions: [
        { id: 'manage_settings', name: 'Quản lý cài đặt', description: 'Cấu hình các thiết lập hệ thống', category: 'settings', requiredFor: ['admin'], isCore: false },
        { id: 'manage_suppliers', name: 'Quản lý nhà cung cấp', description: 'Quản lý thông tin nhà cung cấp', category: 'settings', requiredFor: ['admin'], isCore: false },
        { id: 'edit_suppliers', name: 'Chỉnh sửa nhà cung cấp', description: 'Chỉnh sửa thông tin nhà cung cấp', category: 'settings', requiredFor: ['admin'], isCore: false },
        { id: 'delete_suppliers', name: 'Xóa nhà cung cấp', description: 'Xóa nhà cung cấp khỏi hệ thống', category: 'settings', requiredFor: ['admin'], isCore: false },
        { id: 'view_suppliers', name: 'Xem nhà cung cấp', description: 'Xem danh sách nhà cung cấp', category: 'settings', requiredFor: ['admin', 'warehouse'], isCore: true }
      ]
    }
  ];

  // Define role-based default permissions
  const defaultRolePermissions: Record<string, string[]> = {
    admin: [
      // Admin has all permissions
      ...permissionCategoriesData.flatMap(category => category.permissions.map(p => p.id))
    ],
    warehouse: [
      // Warehouse permissions
      'view_dashboard', 'view_warehouse', 'edit_warehouse', 'view_cell_details', 'use_warehouse_filters',
      'drag_drop_position', 'transfer_goods', 'manage_clusters', 'create_cluster', 'empty_cell',
      'view_products', 'manage_products', 'edit_products', 'import_products', 'export_products',
      'view_categories', 'view_reports', 'export_reports', 'print_reports',
      'view_import_export_orders', 'create_import_orders', 'create_export_orders', 'edit_import_export_orders',
      'print_import_export_orders', 'inventory_check', 'initiate_inventory_check', 'perform_inventory_check',
      'create_attendance', 'view_leave_requests', 'create_leave_requests', 'view_notifications',
      'view_suppliers'
    ],
    team_leader: [
      // Team leader permissions
      'view_dashboard', 'view_warehouse', 'view_products', 'view_categories', 'view_reports',
      'view_import_export_orders', 'view_attendance', 'create_attendance', 'edit_attendance',
      'approve_attendance', 'reject_attendance', 'view_leave_requests', 'create_leave_requests',
      'approve_leave_requests', 'reject_leave_requests', 'view_notifications', 'view_employees'
    ],
    sales: [
      // Sales permissions
      'view_dashboard', 'view_warehouse', 'view_products', 'view_categories', 'view_reports',
      'export_reports', 'print_reports', 'view_import_export_orders', 'create_attendance',
      'view_leave_requests', 'create_leave_requests', 'view_notifications'
    ]
  };

  // Initialize component
  useEffect(() => {
    setPermissionCategories(permissionCategoriesData);
    setRolePermissions(defaultRolePermissions);
  }, []);

  // Handle role selection change
  const handleRoleChange = (role: string) => {
    setSelectedRole(role);
    setHasChanges(false);
  };

  // Handle permission toggle
  const handlePermissionToggle = (permissionId: string) => {
    setRolePermissions(prev => {
      const currentPermissions = prev[selectedRole] || [];
      const newPermissions = currentPermissions.includes(permissionId)
        ? currentPermissions.filter(id => id !== permissionId)
        : [...currentPermissions, permissionId];
      
      return {
        ...prev,
        [selectedRole]: newPermissions
      };
    });
    setHasChanges(true);
  };

  // Handle category toggle (toggle all permissions in a category)
  const handleCategoryToggle = (categoryId: string) => {
    const category = permissionCategories.find(c => c.id === categoryId);
    if (!category) return;

    const currentPermissions = rolePermissions[selectedRole] || [];
    const categoryPermissionIds = category.permissions.map(p => p.id);
    const hasAllCategoryPermissions = categoryPermissionIds.every(id => currentPermissions.includes(id));

    setRolePermissions(prev => {
      const currentRolePermissions = prev[selectedRole] || [];
      
      if (hasAllCategoryPermissions) {
        // Remove all category permissions
        return {
          ...prev,
          [selectedRole]: currentRolePermissions.filter(id => !categoryPermissionIds.includes(id))
        };
      } else {
        // Add all category permissions
        const newPermissions = [...new Set([...currentRolePermissions, ...categoryPermissionIds])];
        return {
          ...prev,
          [selectedRole]: newPermissions
        };
      }
    });
    setHasChanges(true);
  };

  // Save permissions
  const handleSavePermissions = async () => {
    setLoading(true);
    try {
      const permissionsToSave = rolePermissions[selectedRole] || [];
      
      // Save to backend
      await permissionService.savePermissions(selectedRole, permissionsToSave);
      
      showNotification({
        message: `Đã lưu quyền cho vai trò ${selectedRole}`,
        type: 'success',
        duration: 3000
      });
      
      setHasChanges(false);
    } catch (error) {
      console.error('Error saving permissions:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi lưu quyền',
        type: 'error',
        duration: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  // Reset to default permissions
  const handleResetPermissions = () => {
    setRolePermissions(prev => ({
      ...prev,
      [selectedRole]: defaultRolePermissions[selectedRole] || []
    }));
    setHasChanges(true);
  };

  // Get role display name
  const getRoleDisplayName = (role: string) => {
    const roleNames: Record<string, string> = {
      admin: 'Quản trị viên',
      warehouse: 'Nhân viên kho',
      team_leader: 'Tổ trưởng',
      sales: 'Nhân viên kinh doanh'
    };
    return roleNames[role] || role;
  };

  // Get role color
  const getRoleColor = (role: string) => {
    const roleColors: Record<string, string> = {
      admin: 'red',
      warehouse: 'green',
      team_leader: 'blue',
      sales: 'purple'
    };
    return roleColors[role] || 'gray';
  };

  const currentPermissions = rolePermissions[selectedRole] || [];
  const totalPermissions = permissionCategories.flatMap(c => c.permissions).length;
  const selectedCount = currentPermissions.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <ShieldIcon className="h-8 w-8 mr-3 text-blue-600" />
              Quản lý Phân quyền
            </h1>
            <p className="text-gray-600 mt-1">
              Cấu hình quyền hạn chi tiết cho từng vai trò trong hệ thống
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleResetPermissions}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center"
            >
              <RefreshCwIcon className="h-4 w-4 mr-2" />
              Đặt lại mặc định
            </button>
            <button
              onClick={handleSavePermissions}
              disabled={!hasChanges || loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              <SaveIcon className="h-4 w-4 mr-2" />
              {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>
      </div>

      {/* Role Selection */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Chọn vai trò</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {['admin', 'warehouse', 'team_leader', 'sales'].map(role => (
            <button
              key={role}
              onClick={() => handleRoleChange(role)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedRole === role
                  ? `border-${getRoleColor(role)}-500 bg-${getRoleColor(role)}-50`
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-center">
                <div className={`w-3 h-3 rounded-full mx-auto mb-2 bg-${getRoleColor(role)}-500`}></div>
                <div className="font-medium text-gray-900">{getRoleDisplayName(role)}</div>
                <div className="text-sm text-gray-500">{role}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Permission Summary */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Quyền hạn cho {getRoleDisplayName(selectedRole)}
            </h2>
            <p className="text-gray-600">
              {selectedCount}/{totalPermissions} quyền được chọn
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">{selectedCount}</div>
            <div className="text-sm text-gray-500">quyền được chọn</div>
          </div>
        </div>
      </div>

      {/* Permission Categories */}
      <div className="space-y-4">
        {permissionCategories.map(category => {
          const categoryPermissions = category.permissions;
          const selectedCategoryPermissions = categoryPermissions.filter(p => 
            currentPermissions.includes(p.id)
          );
          const isCategoryFullySelected = selectedCategoryPermissions.length === categoryPermissions.length;
          const isCategoryPartiallySelected = selectedCategoryPermissions.length > 0 && !isCategoryFullySelected;

          return (
            <div key={category.id} className="bg-white rounded-lg shadow-sm border">
              {/* Category Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg bg-${category.color}-100 text-${category.color}-600`}>
                      {category.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                      <p className="text-sm text-gray-600">{category.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-sm text-gray-500">
                      {selectedCategoryPermissions.length}/{categoryPermissions.length} quyền
                    </div>
                    <button
                      onClick={() => handleCategoryToggle(category.id)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                        isCategoryFullySelected
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : isCategoryPartiallySelected
                          ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {isCategoryFullySelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Category Permissions */}
              <div className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {categoryPermissions.map(permission => {
                    const isSelected = currentPermissions.includes(permission.id);
                    const isRequired = permission.requiredFor.includes(selectedRole);
                    const isCore = permission.isCore;

                    return (
                      <div
                        key={permission.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-green-50 border-green-200'
                            : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                        } ${isCore ? 'ring-2 ring-blue-200' : ''}`}
                        onClick={() => !isCore && handlePermissionToggle(permission.id)}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 ${
                            isSelected
                              ? 'bg-green-500 border-green-500'
                              : 'border-gray-300'
                          }`}>
                            {isSelected && <CheckIcon className="h-3 w-3 text-white" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <p className="text-sm font-medium text-gray-900">
                                {permission.name}
                              </p>
                              {isCore && (
                                <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                                  Cốt lõi
                                </span>
                              )}
                              {isRequired && (
                                <span className="px-2 py-0.5 text-xs font-medium bg-orange-100 text-orange-700 rounded">
                                  Bắt buộc
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              {permission.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PermissionManagement;
