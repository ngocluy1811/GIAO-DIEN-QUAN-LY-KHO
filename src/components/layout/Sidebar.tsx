import React, { useState, Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboardIcon, PackageIcon, UsersIcon, ClipboardListIcon, BellIcon, SettingsIcon, ChevronDownIcon, ChevronRightIcon, WarehouseIcon, SlashIcon, FileTextIcon, BellRingIcon, ClockIcon } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { usePermission } from '../../context/PermissionContext';
const Sidebar = () => {
  const location = useLocation();
  const {
    currentUser
  } = useUser();
  const {
    isButtonVisible,
    hasPermission
  } = usePermission();
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({
    warehouse: false,
    production: false,
    inventory: false
  });
  const toggleExpand = (key: string) => {
    setExpandedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
  const menuItems = [{
    id: 'menu_dashboard',
    path: '/dashboard',
    icon: <LayoutDashboardIcon className="h-5 w-5" />,
    label: 'Tổng quan',
    permission: 'view_dashboard'
  }, {
    id: 'menu_warehouse',
    path: '/warehouse',
    icon: <WarehouseIcon className="h-5 w-5" />,
    label: 'Kho hàng',
    expandable: true,
    key: 'warehouse',
    permission: 'view_warehouse',
    subItems: [{
      path: '/warehouse/overview',
      label: 'Tổng quan kho'
    }, {
      path: '/warehouse/map',
      label: 'Sơ đồ kho'
    }, {
      path: '/warehouse/zones',
      label: 'Quản lý khu vực'
    }]
  }, {
    id: 'menu_production',
    path: '/production',
    icon: <SlashIcon className="h-5 w-5" />,
    label: 'Sản xuất',
    expandable: true,
    key: 'production',
    subItems: [{
      path: '/production/schedule',
      label: 'Lịch sản xuất'
    }, {
      path: '/production/orders',
      label: 'Đơn sản xuất'
    }, {
      path: '/production/machines',
      label: 'Máy móc'
    }]
  }, {
    id: 'menu_employees',
    path: '/employees',
    icon: <UsersIcon className="h-5 w-5" />,
    label: 'Nhân viên'
  }, {
    id: 'menu_reports',
    path: '/reports',
    icon: <ClipboardListIcon className="h-5 w-5" />,
    label: 'Báo cáo'
  }, {
    id: 'menu_inventory',
    path: '/inventory',
    icon: <PackageIcon className="h-5 w-5" />,
    label: 'Hàng hóa',
    expandable: true,
    key: 'inventory',
    subItems: [{
      path: '/inventory/list',
      label: 'Danh sách sản phẩm'
    }, {
      path: '/inventory/import',
      label: 'Nhập kho'
    }, {
      path: '/inventory/export',
      label: 'Xuất kho'
    }]
  }, {
    id: 'menu_leave_requests',
    path: '/leave-requests',
    icon: <FileTextIcon className="h-5 w-5" />,
    label: 'Đơn xin phép',
    permission: 'view_leave_requests'
  }, {
    id: 'menu_notifications',
    path: '/notifications',
    icon: <BellRingIcon className="h-5 w-5" />,
    label: 'Quản lý thông báo',
    permission: 'view_notifications'
  }, {
    id: 'menu_attendance',
    path: '/attendance',
    icon: <ClockIcon className="h-5 w-5" />,
    label: 'Chấm công',
    permission: 'view_attendance'
  }, {
    id: 'menu_alerts',
    path: '/alerts',
    icon: <BellIcon className="h-5 w-5" />,
    label: 'Cảnh báo'
  }, {
    id: 'menu_settings',
    path: '/settings',
    icon: <SettingsIcon className="h-5 w-5" />,
    label: 'Cài đặt'
  }];
  return <div className="w-64 h-full bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-5">
        <div className="flex items-center mb-8">
          <div className="bg-indigo-600 p-2 rounded-lg mr-2">
            <WarehouseIcon className="h-6 w-6 text-white" />
          </div>
          <span className="text-lg font-semibold text-gray-800">HDDT WMS</span>
        </div>
        <div className="mb-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium">
              {currentUser?.username?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="ml-3">
              <div className="font-medium text-gray-900">
                {currentUser?.username || 'Guest'}
              </div>
              <div className="text-xs text-gray-500">
                {currentUser?.role === 'admin' ? 'Quản trị viên' : currentUser?.role === 'warehouse' ? 'Nhân viên kho' : currentUser?.role === 'team_leader' ? 'Tổ trưởng' : currentUser?.role === 'sales' ? 'Nhân viên kinh doanh' : 'Người dùng'}
              </div>
            </div>
          </div>
        </div>
        <nav>
          <ul className="space-y-1">
            {menuItems.map(item => {
            // Check if this menu item requires specific permissions
            if (item.permission && !hasPermission(item.permission)) {
              return null;
            }
            // For other menu items, check with isButtonVisible
            if (!isButtonVisible(item.id)) {
              return null;
            }
            const isActive = location.pathname === item.path;
            const isExpanded = expandedItems[item.key as string];
            return <Fragment key={item.path}>
                  <li>
                    {item.expandable ? <button onClick={() => toggleExpand(item.key)} className={`flex items-center justify-between w-full px-4 py-2 text-sm rounded-lg ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}>
                        <div className="flex items-center">
                          <span className="mr-3 text-gray-500">
                            {item.icon}
                          </span>
                          {item.label}
                        </div>
                        {isExpanded ? <ChevronDownIcon className="h-4 w-4" /> : <ChevronRightIcon className="h-4 w-4" />}
                      </button> : <Link to={item.path} className={`flex items-center px-4 py-2 text-sm rounded-lg ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}>
                        <span className="mr-3 text-gray-500">{item.icon}</span>
                        {item.label}
                      </Link>}
                  </li>
                  {item.expandable && isExpanded && item.subItems && <li>
                      <ul className="pl-10 space-y-1 mt-1">
                        {item.subItems.map(subItem => <li key={subItem.path}>
                            <Link to={subItem.path} className={`block px-4 py-2 text-sm rounded-lg ${location.pathname === subItem.path ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'}`}>
                              {subItem.label}
                            </Link>
                          </li>)}
                      </ul>
                    </li>}
                </Fragment>;
          })}
          </ul>
        </nav>
      </div>
    </div>;
};
export default Sidebar;