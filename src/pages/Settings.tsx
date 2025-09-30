import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { SettingsIcon, UsersIcon, BellIcon, ShieldIcon, PaletteIcon, DatabaseIcon, LifeBuoyIcon, ServerIcon, EyeOffIcon, EyeIcon, WarehouseIcon, BoxIcon, LayoutDashboardIcon, ClipboardListIcon, ActivityIcon } from 'lucide-react';
import UserManagement from '../components/settings/UserManagement';
import RoleManagement from '../components/settings/RoleManagement';
import NotificationSettings from '../components/settings/NotificationSettings';
import SystemSettings from '../components/settings/SystemSettings';
import AppearanceSettings from '../components/settings/AppearanceSettings';
import DataManagement from '../components/settings/DataManagement';
import SupportSettings from '../components/settings/SupportSettings';
import IntegrationSettings from '../components/settings/IntegrationSettings';
import { usePermission } from '../context/PermissionContext';
import { toast } from 'sonner';
const Settings = () => {
  const [activeTab, setActiveTab] = useState('users');
  const {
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
    hasPermission
  } = usePermission();

  // Add missing state for products
  const [isProductsHidden, setIsProductsHidden] = useState(false);
  const toggleProductsPermissions = () => {
    setIsProductsHidden(!isProductsHidden);
  };
  const handleToggleWarehousePermissions = () => {
    toggleWarehousePermissions();
    if (isWarehouseHidden) {
      toast.success('Đã bật quyền quản lý kho');
    } else {
      toast.success('Đã ẩn quyền quản lý kho');
    }
  };
  const handleToggleProductionPermissions = () => {
    toggleProductionPermissions();
    if (isProductionHidden) {
      toast.success('Đã bật quyền quản lý sản xuất');
    } else {
      toast.success('Đã ẩn quyền quản lý sản xuất');
    }
  };
  const handleToggleDashboardPermissions = () => {
    toggleDashboardPermissions();
    if (isDashboardHidden) {
      toast.success('Đã bật quyền xem tổng quan');
    } else {
      toast.success('Đã ẩn quyền xem tổng quan');
    }
  };
  const handleToggleEmployeesPermissions = () => {
    toggleEmployeesPermissions();
    if (isEmployeesHidden) {
      toast.success('Đã bật quyền quản lý nhân viên');
    } else {
      toast.success('Đã ẩn quyền quản lý nhân viên');
    }
  };
  const handleToggleReportsPermissions = () => {
    toggleReportsPermissions();
    if (isReportsHidden) {
      toast.success('Đã bật quyền xem báo cáo');
    } else {
      toast.success('Đã ẩn quyền xem báo cáo');
    }
  };
  const handleToggleInventoryPermissions = () => {
    toggleInventoryPermissions();
    if (isInventoryHidden) {
      toast.success('Đã bật quyền kiểm kê');
    } else {
      toast.success('Đã ẩn quyền kiểm kê');
    }
  };
  const handleToggleAlertsPermissions = () => {
    toggleAlertsPermissions();
    if (isAlertsHidden) {
      toast.success('Đã bật quyền xem cảnh báo');
    } else {
      toast.success('Đã ẩn quyền xem cảnh báo');
    }
  };
  // Only show tabs the user has permission to view
  const canManageUsers = hasPermission('manage_users');
  const canManageRoles = hasPermission('manage_permissions');
  const canManageSettings = hasPermission('manage_settings');
  const isAdmin = hasPermission('all');
  return <div className="container mx-auto">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">
        Cài đặt hệ thống
      </h1>
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-white rounded-lg shadow-sm p-1 mb-6">
          <TabsList className="flex overflow-x-auto">
            {canManageUsers && <TabsTrigger value="users" className="flex items-center">
                <UsersIcon className="h-4 w-4 mr-2" />
                Quản lý người dùng
              </TabsTrigger>}
            {canManageRoles && <TabsTrigger value="roles" className="flex items-center">
                <ShieldIcon className="h-4 w-4 mr-2" />
                Phân quyền
              </TabsTrigger>}
            {canManageSettings && <>
                <TabsTrigger value="notifications" className="flex items-center">
                  <BellIcon className="h-4 w-4 mr-2" />
                  Thông báo
                </TabsTrigger>
                <TabsTrigger value="system" className="flex items-center">
                  <SettingsIcon className="h-4 w-4 mr-2" />
                  Hệ thống
                </TabsTrigger>
                <TabsTrigger value="appearance" className="flex items-center">
                  <PaletteIcon className="h-4 w-4 mr-2" />
                  Giao diện
                </TabsTrigger>
                <TabsTrigger value="data" className="flex items-center">
                  <DatabaseIcon className="h-4 w-4 mr-2" />
                  Dữ liệu
                </TabsTrigger>
                <TabsTrigger value="integrations" className="flex items-center">
                  <ServerIcon className="h-4 w-4 mr-2" />
                  Tích hợp
                </TabsTrigger>
                <TabsTrigger value="support" className="flex items-center">
                  <LifeBuoyIcon className="h-4 w-4 mr-2" />
                  Hỗ trợ
                </TabsTrigger>
              </>}
          </TabsList>
        </div>
        {canManageUsers && <TabsContent value="users" className="bg-white rounded-lg shadow p-6">
            <UserManagement />
          </TabsContent>}
        {canManageRoles && <TabsContent value="roles" className="bg-white rounded-lg shadow p-6">
            {isAdmin && <div className="mb-6 border-b pb-4">
                <h3 className="text-lg font-medium text-gray-800 mb-3">
                  Quản lý quyền truy cập
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Warehouse permissions toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${isWarehouseHidden ? 'bg-green-100' : 'bg-red-100'} mr-3`}>
                        {isWarehouseHidden ? <EyeIcon className="h-5 w-5 text-green-600" /> : <EyeOffIcon className="h-5 w-5 text-red-600" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {isWarehouseHidden ? 'Bật quản lý kho' : 'Ẩn quản lý kho'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isWarehouseHidden ? 'Hiện tại chức năng quản lý kho đang bị ẩn khỏi giao diện' : 'Hiện tại chức năng quản lý kho đang được hiển thị'}
                        </p>
                      </div>
                    </div>
                    <button onClick={handleToggleWarehousePermissions} className={`px-4 py-2 rounded-md ${isWarehouseHidden ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
                      <div className="flex items-center">
                        {isWarehouseHidden ? <>
                            <WarehouseIcon className="h-4 w-4 mr-2" />
                            <span>Bật quản lý kho</span>
                          </> : <>
                            <EyeOffIcon className="h-4 w-4 mr-2" />
                            <span>Ẩn quản lý kho</span>
                          </>}
                      </div>
                    </button>
                  </div>
                  {/* Production permissions toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${isProductionHidden ? 'bg-green-100' : 'bg-red-100'} mr-3`}>
                        {isProductionHidden ? <EyeIcon className="h-5 w-5 text-green-600" /> : <EyeOffIcon className="h-5 w-5 text-red-600" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {isProductionHidden ? 'Bật quản lý sản xuất' : 'Ẩn quản lý sản xuất'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isProductionHidden ? 'Hiện tại chức năng quản lý sản xuất đang bị ẩn khỏi giao diện' : 'Hiện tại chức năng quản lý sản xuất đang được hiển thị'}
                        </p>
                      </div>
                    </div>
                    <button onClick={handleToggleProductionPermissions} className={`px-4 py-2 rounded-md ${isProductionHidden ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
                      <div className="flex items-center">
                        {isProductionHidden ? <>
                            <BoxIcon className="h-4 w-4 mr-2" />
                            <span>Bật quản lý sản xuất</span>
                          </> : <>
                            <EyeOffIcon className="h-4 w-4 mr-2" />
                            <span>Ẩn quản lý sản xuất</span>
                          </>}
                      </div>
                    </button>
                  </div>
                  {/* Dashboard permissions toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${isDashboardHidden ? 'bg-green-100' : 'bg-red-100'} mr-3`}>
                        {isDashboardHidden ? <EyeIcon className="h-5 w-5 text-green-600" /> : <EyeOffIcon className="h-5 w-5 text-red-600" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {isDashboardHidden ? 'Bật tổng quan' : 'Ẩn tổng quan'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isDashboardHidden ? 'Hiện tại chức năng tổng quan đang bị ẩn khỏi giao diện' : 'Hiện tại chức năng tổng quan đang được hiển thị'}
                        </p>
                      </div>
                    </div>
                    <button onClick={handleToggleDashboardPermissions} className={`px-4 py-2 rounded-md ${isDashboardHidden ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
                      <div className="flex items-center">
                        {isDashboardHidden ? <>
                            <LayoutDashboardIcon className="h-4 w-4 mr-2" />
                            <span>Bật tổng quan</span>
                          </> : <>
                            <EyeOffIcon className="h-4 w-4 mr-2" />
                            <span>Ẩn tổng quan</span>
                          </>}
                      </div>
                    </button>
                  </div>
                  {/* Employees permissions toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${isEmployeesHidden ? 'bg-green-100' : 'bg-red-100'} mr-3`}>
                        {isEmployeesHidden ? <EyeIcon className="h-5 w-5 text-green-600" /> : <EyeOffIcon className="h-5 w-5 text-red-600" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {isEmployeesHidden ? 'Bật quản lý nhân viên' : 'Ẩn quản lý nhân viên'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isEmployeesHidden ? 'Hiện tại chức năng quản lý nhân viên đang bị ẩn khỏi giao diện' : 'Hiện tại chức năng quản lý nhân viên đang được hiển thị'}
                        </p>
                      </div>
                    </div>
                    <button onClick={handleToggleEmployeesPermissions} className={`px-4 py-2 rounded-md ${isEmployeesHidden ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
                      <div className="flex items-center">
                        {isEmployeesHidden ? <>
                            <UsersIcon className="h-4 w-4 mr-2" />
                            <span>Bật quản lý nhân viên</span>
                          </> : <>
                            <EyeOffIcon className="h-4 w-4 mr-2" />
                            <span>Ẩn quản lý nhân viên</span>
                          </>}
                      </div>
                    </button>
                  </div>
                  {/* Reports permissions toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${isReportsHidden ? 'bg-green-100' : 'bg-red-100'} mr-3`}>
                        {isReportsHidden ? <EyeIcon className="h-5 w-5 text-green-600" /> : <EyeOffIcon className="h-5 w-5 text-red-600" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {isReportsHidden ? 'Bật báo cáo' : 'Ẩn báo cáo'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isReportsHidden ? 'Hiện tại chức năng báo cáo đang bị ẩn khỏi giao diện' : 'Hiện tại chức năng báo cáo đang được hiển thị'}
                        </p>
                      </div>
                    </div>
                    <button onClick={handleToggleReportsPermissions} className={`px-4 py-2 rounded-md ${isReportsHidden ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
                      <div className="flex items-center">
                        {isReportsHidden ? <>
                            <ClipboardListIcon className="h-4 w-4 mr-2" />
                            <span>Bật báo cáo</span>
                          </> : <>
                            <EyeOffIcon className="h-4 w-4 mr-2" />
                            <span>Ẩn báo cáo</span>
                          </>}
                      </div>
                    </button>
                  </div>
                  {/* Inventory permissions toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${isInventoryHidden ? 'bg-green-100' : 'bg-red-100'} mr-3`}>
                        {isInventoryHidden ? <EyeIcon className="h-5 w-5 text-green-600" /> : <EyeOffIcon className="h-5 w-5 text-red-600" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {isInventoryHidden ? 'Bật kiểm kê' : 'Ẩn kiểm kê'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isInventoryHidden ? 'Hiện tại chức năng kiểm kê đang bị ẩn khỏi giao diện' : 'Hiện tại chức năng kiểm kê đang được hiển thị'}
                        </p>
                      </div>
                    </div>
                    <button onClick={handleToggleInventoryPermissions} className={`px-4 py-2 rounded-md ${isInventoryHidden ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
                      <div className="flex items-center">
                        {isInventoryHidden ? <>
                            <ActivityIcon className="h-4 w-4 mr-2" />
                            <span>Bật kiểm kê</span>
                          </> : <>
                            <EyeOffIcon className="h-4 w-4 mr-2" />
                            <span>Ẩn kiểm kê</span>
                          </>}
                      </div>
                    </button>
                  </div>
                  {/* Alerts permissions toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${isAlertsHidden ? 'bg-green-100' : 'bg-red-100'} mr-3`}>
                        {isAlertsHidden ? <EyeIcon className="h-5 w-5 text-green-600" /> : <EyeOffIcon className="h-5 w-5 text-red-600" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {isAlertsHidden ? 'Bật cảnh báo' : 'Ẩn cảnh báo'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isAlertsHidden ? 'Hiện tại chức năng cảnh báo đang bị ẩn khỏi giao diện' : 'Hiện tại chức năng cảnh báo đang được hiển thị'}
                        </p>
                      </div>
                    </div>
                    <button onClick={handleToggleAlertsPermissions} className={`px-4 py-2 rounded-md ${isAlertsHidden ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
                      <div className="flex items-center">
                        {isAlertsHidden ? <>
                            <BellIcon className="h-4 w-4 mr-2" />
                            <span>Bật cảnh báo</span>
                          </> : <>
                            <EyeOffIcon className="h-4 w-4 mr-2" />
                            <span>Ẩn cảnh báo</span>
                          </>}
                      </div>
                    </button>
                  </div>
                  {/* Products permissions toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${isProductsHidden ? 'bg-green-100' : 'bg-red-100'} mr-3`}>
                        {isProductsHidden ? <EyeIcon className="h-5 w-5 text-green-600" /> : <EyeOffIcon className="h-5 w-5 text-red-600" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {isProductsHidden ? 'Bật sản phẩm' : 'Ẩn sản phẩm'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isProductsHidden ? 'Hiện tại chức năng sản phẩm đang bị ẩn khỏi giao diện' : 'Hiện tại chức năng sản phẩm đang được hiển thị'}
                        </p>
                      </div>
                    </div>
                    <button onClick={() => {
                toggleProductsPermissions();
                if (isProductsHidden) {
                  toast.success('Đã bật quyền sản phẩm');
                } else {
                  toast.success('Đã ẩn quyền sản phẩm');
                }
              }} className={`px-4 py-2 rounded-md ${isProductsHidden ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
                      <div className="flex items-center">
                        {isProductsHidden ? <>
                            <BoxIcon className="h-4 w-4 mr-2" />
                            <span>Bật sản phẩm</span>
                          </> : <>
                            <EyeOffIcon className="h-4 w-4 mr-2" />
                            <span>Ẩn sản phẩm</span>
                          </>}
                      </div>
                    </button>
                  </div>
                  {/* Settings permissions toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${isSettingsHidden ? 'bg-green-100' : 'bg-red-100'} mr-3`}>
                        {isSettingsHidden ? <EyeIcon className="h-5 w-5 text-green-600" /> : <EyeOffIcon className="h-5 w-5 text-red-600" />}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {isSettingsHidden ? 'Bật cài đặt' : 'Ẩn cài đặt'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isSettingsHidden ? 'Hiện tại chức năng cài đặt đang bị ẩn khỏi giao diện' : 'Hiện tại chức năng cài đặt đang được hiển thị'}
                        </p>
                      </div>
                    </div>
                    <button onClick={() => {
                toggleSettingsPermissions();
                if (isSettingsHidden) {
                  toast.success('Đã bật quyền cài đặt');
                } else {
                  toast.success('Đã ẩn quyền cài đặt');
                }
              }} className={`px-4 py-2 rounded-md ${isSettingsHidden ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
                      <div className="flex items-center">
                        {isSettingsHidden ? <>
                            <SettingsIcon className="h-4 w-4 mr-2" />
                            <span>Bật cài đặt</span>
                          </> : <>
                            <EyeOffIcon className="h-4 w-4 mr-2" />
                            <span>Ẩn cài đặt</span>
                          </>}
                      </div>
                    </button>
                  </div>
                </div>
              </div>}
            <RoleManagement />
          </TabsContent>}
        {canManageSettings && <>
            <TabsContent value="notifications" className="bg-white rounded-lg shadow p-6">
              <NotificationSettings />
            </TabsContent>
            <TabsContent value="system" className="bg-white rounded-lg shadow p-6">
              <SystemSettings />
            </TabsContent>
            <TabsContent value="appearance" className="bg-white rounded-lg shadow p-6">
              <AppearanceSettings />
            </TabsContent>
            <TabsContent value="data" className="bg-white rounded-lg shadow p-6">
              <DataManagement />
            </TabsContent>
            <TabsContent value="integrations" className="bg-white rounded-lg shadow p-6">
              <IntegrationSettings />
            </TabsContent>
            <TabsContent value="support" className="bg-white rounded-lg shadow p-6">
              <SupportSettings />
            </TabsContent>
          </>}
      </Tabs>
    </div>;
};
export default Settings;