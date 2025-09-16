import React, { useEffect, useState } from 'react';
import { XIcon, EditIcon, TrashIcon, PackageIcon, UserIcon, ClockIcon, CheckCircleIcon, ChevronRightIcon, PlusIcon, ArrowRightIcon, ArrowLeftIcon, ClipboardListIcon, SettingsIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { toast } from 'sonner';
interface LocationDetailsModalProps {
  location: any;
  onClose: () => void;
  onEdit?: (location: any) => void;
  onDelete?: (locationId: string) => void;
}
const LocationDetailsModal: React.FC<LocationDetailsModalProps> = ({
  location,
  onClose,
  onEdit,
  onDelete
}) => {
  const [activeTab, setActiveTab] = useState('info');
  const {
    hasPermission,
    isButtonVisible
  } = usePermission();
  // Check if we should show staff section and activities section based on permissions
  const showStaffSection = hasPermission('view_staff_info') && isButtonVisible('section_staff_info');
  const showActivitiesSection = hasPermission('view_activities') && isButtonVisible('section_activities');
  const handleEdit = () => {
    if (onEdit) {
      onEdit(location);
    }
    onClose();
  };
  const handleDelete = () => {
    if (window.confirm('Bạn có chắc muốn xóa vị trí này không?')) {
      if (onDelete) {
        onDelete(location.id);
      }
      onClose();
      toast.success('Đã xóa vị trí thành công');
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="bg-indigo-600 text-white p-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-lg font-semibold flex items-center">
            <PackageIcon className="h-5 w-5 mr-2" />
            Chi tiết vị trí: {location.name}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex border-b border-gray-200">
          <button className={`px-4 py-3 font-medium text-sm ${activeTab === 'info' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('info')}>
            Thông tin chung
          </button>
          <button className={`px-4 py-3 font-medium text-sm ${activeTab === 'inventory' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('inventory')}>
            Hàng hóa
          </button>
          <button className={`px-4 py-3 font-medium text-sm ${activeTab === 'history' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('history')}>
            Lịch sử
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-grow">
          {activeTab === 'info' && <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h3 className="text-md font-medium mb-3 text-gray-800">
                    Thông tin vị trí
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Mã vị trí</p>
                      <p className="font-medium">{location.id}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Tên vị trí</p>
                      <p className="font-medium">{location.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Khu vực</p>
                      <p className="font-medium">{location.area}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Loại vị trí</p>
                      <p className="font-medium">{location.type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Sức chứa</p>
                      <p className="font-medium">{location.capacity}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Trạng thái</p>
                      <div className="flex items-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${location.status === 'Đang sử dụng' ? 'bg-green-100 text-green-800' : location.status === 'Bảo trì' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {location.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h3 className="text-md font-medium mb-3 text-gray-800">
                    Thống kê
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Tổng số sản phẩm</p>
                      <p className="font-medium">
                        {location.totalProducts} sản phẩm
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Tổng khối lượng</p>
                      <p className="font-medium">{location.totalWeight}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Tỷ lệ sử dụng</p>
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                          <div className="bg-indigo-600 h-2.5 rounded-full" style={{
                        width: `${location.usagePercent}%`
                      }}></div>
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {location.usagePercent}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Lần kiểm kê cuối</p>
                      <p className="font-medium">
                        {location.lastInventoryCheck}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Ngày tạo</p>
                      <p className="font-medium">{location.createdAt}</p>
                    </div>
                  </div>
                </div>
              </div>
              {/* Staff section - only show if permission allows */}
              {showStaffSection && <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h3 className="text-md font-medium mb-3 text-gray-800 flex items-center">
                    <UserIcon className="h-4 w-4 mr-2 text-indigo-600" />
                    Nhân viên phụ trách
                  </h3>
                  {location.staffInCharge && location.staffInCharge.length > 0 ? <div className="space-y-3">
                      {location.staffInCharge.map((staff: any, index: number) => <div key={index} className="flex items-center justify-between p-2 bg-white rounded-md border border-gray-200">
                            <div className="flex items-center">
                              <div className="bg-indigo-100 p-2 rounded-full">
                                <UserIcon className="h-4 w-4 text-indigo-600" />
                              </div>
                              <div className="ml-3">
                                <p className="text-sm font-medium">
                                  {staff.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {staff.position}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center">
                              <span className="text-xs text-gray-500 mr-2">
                                {staff.assignedDate}
                              </span>
                              <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                            </div>
                          </div>)}
                    </div> : <p className="text-sm text-gray-500">
                      Chưa có nhân viên được phân công phụ trách vị trí này
                    </p>}
                  {hasPermission('assign_staff') && <button className="mt-3 flex items-center text-sm text-indigo-600 hover:text-indigo-800">
                      <PlusIcon className="h-4 w-4 mr-1" />
                      Thêm nhân viên phụ trách
                    </button>}
                </div>}
              {/* Activities section - only show if permission allows */}
              {showActivitiesSection && <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h3 className="text-md font-medium mb-3 text-gray-800 flex items-center">
                    <ClockIcon className="h-4 w-4 mr-2 text-indigo-600" />
                    Hoạt động gần đây
                  </h3>
                  {location.recentActivities && location.recentActivities.length > 0 ? <div className="space-y-2">
                      {location.recentActivities.map((activity: any, index: number) => <div key={index} className="flex items-start p-2 border-b border-gray-100 last:border-b-0">
                            <div className="flex-shrink-0 mr-3">
                              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                                {activity.type === 'import' ? <ArrowRightIcon className="h-4 w-4 text-green-600" /> : activity.type === 'export' ? <ArrowLeftIcon className="h-4 w-4 text-red-600" /> : activity.type === 'check' ? <CheckCircleIcon className="h-4 w-4 text-blue-600" /> : <ClipboardListIcon className="h-4 w-4 text-indigo-600" />}
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between">
                                <p className="text-sm font-medium">
                                  {activity.description}
                                </p>
                                <span className="text-xs text-gray-500">
                                  {activity.time}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 mt-1">
                                Thực hiện bởi: {activity.user}
                              </p>
                            </div>
                          </div>)}
                    </div> : <p className="text-sm text-gray-500">
                      Chưa có hoạt động nào được ghi nhận tại vị trí này
                    </p>}
                </div>}
            </div>}
          {activeTab === 'inventory' && <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-md font-medium text-gray-800">
                  Danh sách hàng hóa tại vị trí
                </h3>
                <div className="flex space-x-2">
                  <button className="px-3 py-1.5 bg-green-50 text-green-700 rounded-md text-sm border border-green-200 hover:bg-green-100">
                    <ArrowRightIcon className="h-4 w-4 inline mr-1" />
                    Nhập kho
                  </button>
                  <button className="px-3 py-1.5 bg-red-50 text-red-700 rounded-md text-sm border border-red-200 hover:bg-red-100">
                    <ArrowLeftIcon className="h-4 w-4 inline mr-1" />
                    Xuất kho
                  </button>
                </div>
              </div>
              {location.products && location.products.length > 0 ? <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sản phẩm
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Mã sản phẩm
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Số lượng
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Khối lượng
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ngày nhập
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {location.products.map((product: any, index: number) => <tr key={index} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-md flex items-center justify-center">
                                <PackageIcon className="h-5 w-5 text-gray-500" />
                              </div>
                              <div className="ml-3">
                                <div className="text-sm font-medium text-gray-900">
                                  {product.name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {product.category}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {product.id}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {product.quantity}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {product.weight}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {product.importDate}
                          </td>
                        </tr>)}
                    </tbody>
                  </table>
                </div> : <div className="text-center py-10 bg-gray-50 rounded-lg border border-gray-200">
                  <PackageIcon className="h-10 w-10 text-gray-400 mx-auto" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    Không có hàng hóa
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Hiện chưa có hàng hóa nào được lưu trữ tại vị trí này.
                  </p>
                </div>}
            </div>}
          {activeTab === 'history' && <div className="space-y-4">
              <h3 className="text-md font-medium text-gray-800">
                Lịch sử xuất nhập kho
              </h3>
              {location.history && location.history.length > 0 ? <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Thời gian
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Loại
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Sản phẩm
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Số lượng
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Người thực hiện
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {location.history.map((record: any, index: number) => <tr key={index} className="hover:bg-gray-50">
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {record.time}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${record.type === 'import' ? 'bg-green-100 text-green-800' : record.type === 'export' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                              {record.type === 'import' ? 'Nhập kho' : record.type === 'export' ? 'Xuất kho' : 'Kiểm kê'}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                            {record.product}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {record.quantity}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {record.user}
                          </td>
                        </tr>)}
                    </tbody>
                  </table>
                </div> : <div className="text-center py-10 bg-gray-50 rounded-lg border border-gray-200">
                  <ClipboardListIcon className="h-10 w-10 text-gray-400 mx-auto" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    Không có lịch sử
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Chưa có hoạt động xuất nhập kho nào được ghi nhận tại vị trí
                    này.
                  </p>
                </div>}
            </div>}
        </div>
        <div className="bg-gray-50 px-6 py-3 flex justify-between items-center rounded-b-lg border-t border-gray-200">
          <div className="flex space-x-2">
            {hasPermission('edit_warehouse') && isButtonVisible('btn_edit') && <button onClick={handleEdit} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-md flex items-center hover:bg-indigo-100 border border-indigo-200">
                <EditIcon className="h-4 w-4 mr-2" />
                Chỉnh sửa
              </button>}
            {hasPermission('delete_products') && isButtonVisible('btn_delete') && <button onClick={handleDelete} className="px-4 py-2 bg-red-50 text-red-700 rounded-md flex items-center hover:bg-red-100 border border-red-200">
                  <TrashIcon className="h-4 w-4 mr-2" />
                  Xóa vị trí
                </button>}
            {hasPermission('edit_warehouse') && isButtonVisible('btn_config') && <button className="px-4 py-2 bg-blue-50 text-blue-700 rounded-md flex items-center hover:bg-blue-100 border border-blue-200">
                  <SettingsIcon className="h-4 w-4 mr-2" />
                  Cấu hình
                </button>}
          </div>
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
            Đóng
          </button>
        </div>
      </div>
    </div>;
};
export default LocationDetailsModal;