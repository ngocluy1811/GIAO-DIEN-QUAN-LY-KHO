import React, { useCallback, useEffect, useState } from 'react';
import { XIcon, CheckIcon, EditIcon, UploadIcon, DownloadIcon, WrenchIcon, ClipboardListIcon, AlertCircleIcon, ChevronDownIcon, ChevronUpIcon, ClockIcon, UserIcon, TrashIcon, SaveIcon, PlusIcon, RefreshCwIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { useNotification } from '../modals/NotificationSystem';
type WarehouseCellDetailsProps = {
  cell: any;
  onClose: () => void;
  userRole: string;
  onCellUpdate?: (updatedCell: any) => void;
};
const WarehouseCellDetails: React.FC<WarehouseCellDetailsProps> = ({
  cell,
  onClose,
  userRole,
  onCellUpdate
}) => {
  const {
    hasPermission,
    isButtonVisible
  } = usePermission();
  const {
    showNotification
  } = useNotification();
  const [isEditing, setIsEditing] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    environment: true,
    product: true,
    staff: true,
    activity: true
  });
  // Create a local copy of cell data that we can modify
  const [cellData, setCellData] = useState({
    ...cell
  });
  // Update local state when cell prop changes
  useEffect(() => {
    setCellData({
      ...cell
    });
  }, [cell]);
  // Form state for editing
  const [formData, setFormData] = useState({
    product: cellData.product || '',
    dimensions: cellData.dimensions || '',
    maxCapacity: cellData.maxCapacity || 1000,
    currentAmount: cellData.currentAmount || 0,
    lotNumber: cellData.lotNumber || '',
    productionDate: cellData.productionDate || '',
    expiryDate: cellData.expiryDate || '',
    supplier: cellData.supplier || ''
  });
  // Update form data when cell data changes
  useEffect(() => {
    setFormData({
      product: cellData.product || '',
      dimensions: cellData.dimensions || '',
      maxCapacity: cellData.maxCapacity || 1000,
      currentAmount: cellData.currentAmount || 0,
      lotNumber: cellData.lotNumber || '',
      productionDate: cellData.productionDate || '',
      expiryDate: cellData.expiryDate || '',
      supplier: cellData.supplier || ''
    });
  }, [cellData]);
  // Action states
  const [showImportForm, setShowImportForm] = useState(false);
  const [showExportForm, setShowExportForm] = useState(false);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAddStaffForm, setShowAddStaffForm] = useState(false);
  // New staff member
  const [newStaff, setNewStaff] = useState({
    id: '',
    name: '',
    present: true
  });
  // Import form data
  const [importData, setImportData] = useState({
    product: cellData.product || '',
    amount: 0,
    lotNumber: '',
    productionDate: '',
    expiryDate: '',
    supplier: ''
  });
  // Export form data
  const [exportData, setExportData] = useState({
    amount: 0,
    destination: '',
    reason: ''
  });
  // Maintenance form data
  const [maintenanceData, setMaintenanceData] = useState({
    type: 'cleaning',
    description: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    assignedStaff: ''
  });
  // Inventory form data
  const [inventoryData, setInventoryData] = useState({
    actualAmount: cellData.currentAmount || 0,
    discrepancy: 0,
    notes: ''
  });
  // Helper function to update cell data and notify parent component
  const updateCellData = (updatedData: any) => {
    const newCellData = {
      ...cellData,
      ...updatedData
    };
    // Calculate capacity percentage
    if ('currentAmount' in updatedData && cellData.maxCapacity) {
      newCellData.capacity = Math.round(newCellData.currentAmount / newCellData.maxCapacity * 100);
    }
    setCellData(newCellData);
    // Notify parent component if callback exists
    if (onCellUpdate) {
      onCellUpdate(newCellData);
    }
  };
  // Add a new activity to the cell's activity log
  const addActivity = (activity: string, user: string, completed: boolean = true) => {
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const dateString = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`;
    const newActivity = {
      activity,
      user,
      time: `${dateString} ${timeString}`,
      completed
    };
    const updatedActivities = [newActivity, ...(cellData.recentActivities || [])];
    updateCellData({
      recentActivities: updatedActivities
    });
  };
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  const getStatusText = (capacity: number) => {
    if (capacity === 0) return 'Trống (0%)';
    if (capacity < 40) return 'Thấp (10-39%)';
    if (capacity < 70) return 'Trung bình (40-69%)';
    if (capacity < 90) return 'Cao (70-89%)';
    return 'Đầy (90-100%)';
  };
  const getStatusColor = (capacity: number) => {
    if (capacity === 0) return 'bg-gray-100 text-gray-800';
    if (capacity < 40) return 'bg-green-100 text-green-800';
    if (capacity < 70) return 'bg-blue-100 text-blue-800';
    if (capacity < 90) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };
  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const {
      name,
      value
    } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  // Handle save form data
  const handleSaveEdit = () => {
    // Update cell data with form values
    updateCellData({
      product: formData.product,
      dimensions: formData.dimensions,
      maxCapacity: parseInt(formData.maxCapacity.toString()),
      currentAmount: parseInt(formData.currentAmount.toString()),
      lotNumber: formData.lotNumber,
      productionDate: formData.productionDate,
      expiryDate: formData.expiryDate,
      supplier: formData.supplier
    });
    setIsEditing(false);
    // Add activity to log
    addActivity('Chỉnh sửa thông tin vị trí', 'Admin');
    // Show success message
    showNotification({
      message: 'Thông tin đã được cập nhật thành công!',
      type: 'success',
      duration: 3000
    });
  };
  // Handle import goods
  const handleImport = () => {
    // Validate form
    if (!importData.product || importData.amount <= 0) {
      showNotification({
        message: 'Vui lòng nhập đầy đủ thông tin sản phẩm và số lượng!',
        type: 'error',
        duration: 3000
      });
      return;
    }
    // Calculate new amount and capacity
    const currentAmount = parseInt(cellData.currentAmount) || 0;
    const importAmount = parseInt(importData.amount) || 0;
    const newAmount = currentAmount + importAmount;
    const maxCapacity = parseInt(cellData.maxCapacity) || 1000;
    const newCapacity = Math.round(newAmount / maxCapacity * 100);
    // Check if exceeding capacity
    if (newAmount > maxCapacity) {
      showNotification({
        message: `Số lượng nhập vượt quá sức chứa của vị trí! Tối đa có thể nhập: ${maxCapacity - currentAmount} bao.`,
        type: 'error',
        duration: 3000
      });
      return;
    }
    // Update cell data
    updateCellData({
      product: importData.product,
      currentAmount: newAmount,
      capacity: newCapacity,
      lotNumber: importData.lotNumber || cellData.lotNumber,
      productionDate: importData.productionDate || cellData.productionDate,
      expiryDate: importData.expiryDate || cellData.expiryDate,
      supplier: importData.supplier || cellData.supplier
    });
    // Add activity to log
    addActivity(`Nhập ${importAmount} bao ${importData.product}`, 'Admin');
    setShowImportForm(false);
    // Reset import form
    setImportData({
      product: importData.product,
      amount: 0,
      lotNumber: '',
      productionDate: '',
      expiryDate: '',
      supplier: ''
    });
    // Show success message
    showNotification({
      message: `Đã nhập ${importAmount} bao ${importData.product} vào vị trí ${cellData.code}!`,
      type: 'success',
      duration: 3000
    });
  };
  // Handle export goods
  const handleExport = () => {
    // Validate form
    if (exportData.amount <= 0 || exportData.amount > cellData.currentAmount) {
      showNotification({
        message: 'Số lượng xuất không hợp lệ!',
        type: 'error',
        duration: 3000
      });
      return;
    }
    // Calculate new amount and capacity
    const currentAmount = parseInt(cellData.currentAmount) || 0;
    const exportAmount = parseInt(exportData.amount) || 0;
    const newAmount = currentAmount - exportAmount;
    const maxCapacity = parseInt(cellData.maxCapacity) || 1000;
    const newCapacity = Math.round(newAmount / maxCapacity * 100);
    // Update cell data with new amount
    const updatedData: any = {
      currentAmount: newAmount,
      capacity: newCapacity
    };
    // If amount is 0, clear product details
    if (newAmount === 0) {
      updatedData.product = '';
      updatedData.lotNumber = '';
      updatedData.productionDate = '';
      updatedData.expiryDate = '';
      updatedData.supplier = '';
    }
    updateCellData(updatedData);
    // Add activity to log
    addActivity(`Xuất ${exportAmount} bao ${cellData.product} đến ${exportData.destination || 'không xác định'}`, 'Admin');
    setShowExportForm(false);
    // Reset export form
    setExportData({
      amount: 0,
      destination: '',
      reason: ''
    });
    // Show success message
    showNotification({
      message: `Đã xuất ${exportAmount} bao ${cellData.product} từ vị trí ${cellData.code}!`,
      type: 'success',
      duration: 3000
    });
  };
  // Handle maintenance
  const handleMaintenance = () => {
    // Validate form
    if (!maintenanceData.description || !maintenanceData.assignedStaff) {
      showNotification({
        message: 'Vui lòng nhập đầy đủ thông tin bảo trì!',
        type: 'error',
        duration: 3000
      });
      return;
    }
    // Add activity to log
    addActivity(`Bảo trì: ${maintenanceData.type} - ${maintenanceData.description}`, maintenanceData.assignedStaff, false);
    setShowMaintenanceForm(false);
    // Show success message
    showNotification({
      message: `Đã lên lịch bảo trì cho vị trí ${cellData.code} vào ngày ${maintenanceData.scheduledDate}!`,
      type: 'success',
      duration: 3000
    });
    // Reset maintenance form
    setMaintenanceData({
      type: 'cleaning',
      description: '',
      scheduledDate: new Date().toISOString().split('T')[0],
      assignedStaff: ''
    });
  };
  // Handle inventory check
  const handleInventoryCheck = () => {
    // Calculate discrepancy
    const systemAmount = parseInt(cellData.currentAmount) || 0;
    const actualAmount = parseInt(inventoryData.actualAmount) || 0;
    const discrepancy = actualAmount - systemAmount;
    // Update cell data with actual amount
    updateCellData({
      currentAmount: actualAmount,
      capacity: Math.round(actualAmount / cellData.maxCapacity * 100)
    });
    // Add activity to log
    if (discrepancy === 0) {
      addActivity(`Kiểm kê: Số lượng khớp với hệ thống (${actualAmount} bao)`, 'Admin');
    } else {
      addActivity(`Kiểm kê: Phát hiện chênh lệch ${Math.abs(discrepancy)} bao (${discrepancy > 0 ? 'thừa' : 'thiếu'})`, 'Admin');
    }
    setShowInventoryForm(false);
    // Show success message
    if (discrepancy === 0) {
      showNotification({
        message: `Kiểm kê thành công! Số lượng khớp với hệ thống.`,
        type: 'success',
        duration: 3000
      });
    } else {
      showNotification({
        message: `Kiểm kê thành công! Phát hiện chênh lệch ${Math.abs(discrepancy)} bao (${discrepancy > 0 ? 'thừa' : 'thiếu'}).`,
        type: 'warning',
        duration: 3000
      });
    }
    // Reset inventory form
    setInventoryData({
      actualAmount: actualAmount,
      discrepancy: 0,
      notes: ''
    });
  };
  // Handle delete cell
  const handleDeleteCell = () => {
    // Add activity to system log (not cell-specific since cell is being deleted)
    // This would typically be handled at a higher level
    setShowDeleteConfirm(false);
    onClose(); // Close the modal
    // Show success message
    showNotification({
      message: `Đã xóa vị trí ${cellData.code}!`,
      type: 'success',
      duration: 3000
    });
  };
  // Handle add staff
  const handleAddStaff = () => {
    // Validate form
    if (!newStaff.id || !newStaff.name) {
      showNotification({
        message: 'Vui lòng nhập đầy đủ thông tin nhân viên!',
        type: 'error',
        duration: 3000
      });
      return;
    }
    // Initialize staffResponsible array if it doesn't exist
    const currentStaff = cellData.staffResponsible || [];
    // Add new staff to staff list
    const updatedStaff = [...currentStaff, {
      id: newStaff.id,
      name: newStaff.name,
      present: newStaff.present
    }];
    // Update cell data with new staff list
    updateCellData({
      staffResponsible: updatedStaff
    });
    // Add activity to log
    addActivity(`Thêm nhân viên ${newStaff.name} (${newStaff.id}) phụ trách vị trí`, 'Admin');
    setShowAddStaffForm(false);
    // Reset staff form
    setNewStaff({
      id: '',
      name: '',
      present: true
    });
    // Show success message
    showNotification({
      message: `Đã thêm nhân viên ${newStaff.name} vào vị trí ${cellData.code}!`,
      type: 'success',
      duration: 3000
    });
  };
  // Permission checks
  const canEdit = hasPermission('edit_products');
  const canImport = hasPermission('import_goods');
  const canExport = hasPermission('export_goods');
  const canMaintenance = hasPermission('maintenance');
  const canInventory = hasPermission('inventory_detail');
  const canDeleteCell = hasPermission('delete_products');
  // Fix the visibility checks
  const staffSectionVisible = isButtonVisible('section_staff_info');
  const activitiesSectionVisible = isButtonVisible('section_activities');
  // These should be AND conditions (both permission AND visibility must be true)
  const canViewStaffInfo = hasPermission('view_staff_info') && staffSectionVisible;
  const canViewActivities = hasPermission('view_activities') && activitiesSectionVisible;
  // For debugging
  console.log('Staff section permission:', hasPermission('view_staff_info'));
  console.log('Staff section visibility:', staffSectionVisible);
  console.log('Staff section can view:', canViewStaffInfo);
  console.log('Activities section permission:', hasPermission('view_activities'));
  console.log('Activities section visibility:', activitiesSectionVisible);
  console.log('Activities section can view:', canViewActivities);
  // Add the missing refreshPermissions function
  const refreshPermissions = useCallback(() => {
    // Force a re-render by updating the cell data state
    setCellData({
      ...cellData
    });
    // Show notification
    showNotification({
      message: 'Đã làm mới thông tin và phân quyền!',
      type: 'success',
      duration: 2000
    });
  }, [cellData, showNotification]);
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-indigo-600 text-white p-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-lg font-semibold flex items-center">
            <span className="bg-white text-indigo-600 h-7 w-7 rounded-full flex items-center justify-center mr-2 font-bold">
              {cellData.code.charAt(0)}
            </span>
            Chi tiết vị trí {cellData.code}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 max-h-[calc(90vh-4rem)]">
          <div className="flex justify-between mb-6">
            <div className="flex items-center">
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(cellData.capacity)}`}>
                {getStatusText(cellData.capacity)}
              </div>
            </div>
            {canEdit && !isEditing && <button onClick={() => setIsEditing(true)} className="flex items-center space-x-1 text-indigo-600 hover:text-indigo-800">
                <EditIcon className="h-4 w-4" />
                <span>Chỉnh sửa</span>
              </button>}
            {isEditing && <div className="flex space-x-2">
                <button onClick={() => setIsEditing(false)} className="flex items-center space-x-1 text-gray-600 hover:text-gray-800">
                  <XIcon className="h-4 w-4" />
                  <span>Hủy</span>
                </button>
                <button onClick={handleSaveEdit} className="flex items-center space-x-1 text-green-600 hover:text-green-800">
                  <SaveIcon className="h-4 w-4" />
                  <span>Lưu</span>
                </button>
              </div>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-medium text-gray-800 mb-3 flex items-center">
                <div className="bg-indigo-100 p-1.5 rounded-full mr-2">
                  <div className="h-4 w-4 text-indigo-600">📍</div>
                </div>
                Thông tin vị trí
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Mã vị trí:</span>
                  <span className="font-medium">{cellData.code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Kích thước:</span>
                  {isEditing ? <input type="text" name="dimensions" className="border border-gray-300 rounded px-2 py-1 text-sm w-32 text-right" value={formData.dimensions} onChange={handleInputChange} /> : <span className="font-medium">{cellData.dimensions}</span>}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sức chứa:</span>
                  {isEditing ? <input type="number" name="maxCapacity" className="border border-gray-300 rounded px-2 py-1 text-sm w-32 text-right" value={formData.maxCapacity} onChange={handleInputChange} /> : <span className="font-medium">
                      {cellData.maxCapacity} bao (50kg/bao)
                    </span>}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Hiện tại:</span>
                  <span className="font-medium">
                    {cellData.currentAmount}/{cellData.maxCapacity} bao
                  </span>
                </div>
                <div className="pt-2">
                  <div className="text-sm text-gray-600 mb-1">Công suất:</div>
                  <div className="h-2.5 bg-gray-200 rounded-full">
                    <div className={`h-full rounded-full ${cellData.capacity > 90 ? 'bg-red-500' : cellData.capacity > 70 ? 'bg-orange-500' : cellData.capacity > 40 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{
                    width: `${cellData.capacity}%`
                  }}></div>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-500">0%</span>
                    <span className="text-xs font-medium">
                      {cellData.capacity}%
                    </span>
                    <span className="text-xs text-gray-500">100%</span>
                  </div>
                </div>
              </div>
            </div>
            {/* Environment Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center cursor-pointer" onClick={() => toggleSection('environment')}>
                <h3 className="text-lg font-medium text-gray-800 flex items-center">
                  <div className="bg-blue-100 p-1.5 rounded-full mr-2">
                    <div className="h-4 w-4 text-blue-600">🌡️</div>
                  </div>
                  Môi trường
                </h3>
                {expandedSections.environment ? <ChevronUpIcon className="h-5 w-5 text-gray-500" /> : <ChevronDownIcon className="h-5 w-5 text-gray-500" />}
              </div>
              {expandedSections.environment && <div className="space-y-3 mt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Nhiệt độ:</span>
                    <span className="font-medium flex items-center">
                      {cellData.temperature}°C
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Độ ẩm:</span>
                    <span className="font-medium flex items-center">
                      {cellData.humidity}%
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Thông gió:</span>
                    <span className="font-medium flex items-center">
                      Hoạt động
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cảm biến:</span>
                    <span className="font-medium flex items-center">
                      Bình thường
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cân điện tử:</span>
                    <span className="font-medium flex items-center">
                      Kết nối
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>
                  </div>
                </div>}
            </div>
          </div>
          {/* Product Details */}
          <div className="mt-4 bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center cursor-pointer" onClick={() => toggleSection('product')}>
              <h3 className="text-lg font-medium text-gray-800 flex items-center">
                <div className="bg-green-100 p-1.5 rounded-full mr-2">
                  <div className="h-4 w-4 text-green-600">📦</div>
                </div>
                Chi tiết sản phẩm
              </h3>
              {expandedSections.product ? <ChevronUpIcon className="h-5 w-5 text-gray-500" /> : <ChevronDownIcon className="h-5 w-5 text-gray-500" />}
            </div>
            {expandedSections.product && <div className="mt-3">
                {cellData.product ? <>
                    <div className="border-l-4 border-indigo-500 pl-4 py-1">
                      {isEditing ? <select name="product" className="border border-gray-300 rounded px-2 py-1 text-sm mb-2 w-full" value={formData.product} onChange={handleInputChange}>
                          <option value="NPK 16-16-8">NPK 16-16-8</option>
                          <option value="Ure">Ure</option>
                          <option value="DAP">DAP</option>
                          <option value="Kali">Kali</option>
                          <option value="Lân">Lân</option>
                          <option value="Quick">Quick</option>
                        </select> : <h4 className="font-medium text-lg">
                          {cellData.product}
                        </h4>}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
                        <div>
                          <p className="text-sm text-gray-600">Số lượng:</p>
                          {isEditing ? <input type="number" name="currentAmount" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.currentAmount} onChange={handleInputChange} /> : <p className="font-medium">
                              {cellData.currentAmount}/{cellData.maxCapacity}{' '}
                              bao
                            </p>}
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Trọng lượng:</p>
                          <p className="font-medium">
                            {cellData.currentAmount * 50} kg
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Lô sản xuất:</p>
                          {isEditing ? <input type="text" name="lotNumber" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.lotNumber} onChange={handleInputChange} /> : <p className="font-medium">{cellData.lotNumber}</p>}
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">
                            Ngày sản xuất:
                          </p>
                          {isEditing ? <input type="text" name="productionDate" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.productionDate} onChange={handleInputChange} /> : <p className="font-medium">
                              {cellData.productionDate}
                            </p>}
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Hạn sử dụng:</p>
                          {isEditing ? <input type="text" name="expiryDate" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.expiryDate} onChange={handleInputChange} /> : <p className="font-medium">{cellData.expiryDate}</p>}
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Nhà cung cấp:</p>
                          {isEditing ? <input type="text" name="supplier" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.supplier} onChange={handleInputChange} /> : <p className="font-medium">{cellData.supplier}</p>}
                        </div>
                      </div>
                    </div>
                  </> : <div className="text-center py-4">
                    <p className="text-gray-500">Vị trí này hiện đang trống</p>
                    {canImport && <button className="mt-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-md text-sm hover:bg-green-100 transition-colors flex items-center mx-auto" onClick={() => setShowImportForm(true)}>
                        <UploadIcon className="h-4 w-4 mr-1" />
                        Nhập hàng vào vị trí này
                      </button>}
                  </div>}
              </div>}
          </div>
          {/* Staff Responsible - Only shown if user has permission AND section is visible */}
          {canViewStaffInfo ? <div className="mt-4 bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center cursor-pointer" onClick={() => toggleSection('staff')}>
                <h3 className="text-lg font-medium text-gray-800 flex items-center">
                  <div className="bg-purple-100 p-1.5 rounded-full mr-2">
                    <div className="h-4 w-4 text-purple-600">👥</div>
                  </div>
                  Nhân viên phụ trách
                </h3>
                {expandedSections.staff ? <ChevronUpIcon className="h-5 w-5 text-gray-500" /> : <ChevronDownIcon className="h-5 w-5 text-gray-500" />}
              </div>
              {expandedSections.staff && <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                  {cellData.staffResponsible && cellData.staffResponsible.length > 0 ? cellData.staffResponsible.map((staff: any, index: number) => <div key={index} className="bg-white p-3 rounded-lg shadow-sm flex items-center">
                          <div className="bg-indigo-100 p-2 rounded-full">
                            <UserIcon className="h-5 w-5 text-indigo-600" />
                          </div>
                          <div className="ml-3">
                            <p className="font-medium">{staff.name}</p>
                            <div className="flex items-center">
                              <p className="text-xs text-gray-500 mr-2">
                                {staff.id}
                              </p>
                              {staff.present ? <span className="flex items-center text-xs text-green-600">
                                  <span className="h-1.5 w-1.5 bg-green-500 rounded-full mr-1"></span>
                                  Có mặt
                                </span> : <span className="flex items-center text-xs text-red-600">
                                  <span className="h-1.5 w-1.5 bg-red-500 rounded-full mr-1"></span>
                                  Vắng mặt
                                </span>}
                            </div>
                          </div>
                        </div>) : <div className="col-span-2 text-center py-4">
                      <p className="text-gray-500">
                        Chưa có nhân viên phụ trách vị trí này
                      </p>
                    </div>}
                  {hasPermission('assign_staff') && <button className="bg-white p-3 rounded-lg shadow-sm border border-dashed border-gray-300 flex items-center justify-center text-gray-500 hover:bg-gray-50" onClick={() => setShowAddStaffForm(true)}>
                      <UserIcon className="h-4 w-4 mr-1" />
                      <span className="text-sm">Thêm nhân viên</span>
                    </button>}
                </div>}
            </div> : null}
          {/* Recent Activities - Only shown if user has permission AND section is visible */}
          {canViewActivities ? <div className="mt-4 bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center cursor-pointer" onClick={() => toggleSection('activity')}>
                <h3 className="text-lg font-medium text-gray-800 flex items-center">
                  <div className="bg-amber-100 p-1.5 rounded-full mr-2">
                    <div className="h-4 w-4 text-amber-600">📋</div>
                  </div>
                  Hoạt động gần đây
                </h3>
                {expandedSections.activity ? <ChevronUpIcon className="h-5 w-5 text-gray-500" /> : <ChevronDownIcon className="h-5 w-5 text-gray-500" />}
              </div>
              {expandedSections.activity && <div className="mt-3">
                  <ul className="space-y-3">
                    {cellData.recentActivities && cellData.recentActivities.length > 0 ? cellData.recentActivities.map((activity: any, index: number) => <li key={index} className="flex items-start bg-white p-3 rounded-lg shadow-sm">
                            <div className="bg-gray-100 p-1 rounded-full mr-2">
                              <ClockIcon className="h-4 w-4 text-gray-600" />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">
                                  {activity.activity}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {activity.time}
                                </span>
                              </div>
                              <div className="flex justify-between mt-1">
                                <span className="text-xs text-gray-500">
                                  {activity.user}
                                </span>
                                {activity.completed ? <span className="text-xs text-green-600 flex items-center">
                                    <CheckIcon className="h-3 w-3 mr-1" />
                                    Hoàn thành
                                  </span> : <span className="text-xs text-amber-600 flex items-center">
                                    <ClockIcon className="h-3 w-3 mr-1" />
                                    Đang xử lý
                                  </span>}
                              </div>
                            </div>
                          </li>) : <li className="text-center py-4">
                        <p className="text-gray-500">
                          Chưa có hoạt động nào gần đây
                        </p>
                      </li>}
                  </ul>
                </div>}
            </div> : null}
          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {canImport && <button className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center space-x-2 hover:bg-green-700 transition-colors" onClick={() => setShowImportForm(true)}>
                <UploadIcon className="h-4 w-4" />
                <span>Nhập hàng</span>
              </button>}
            {canExport && cellData.capacity > 0 && <button className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center space-x-2 hover:bg-red-700 transition-colors" onClick={() => setShowExportForm(true)}>
                <DownloadIcon className="h-4 w-4" />
                <span>Xuất hàng</span>
              </button>}
            {canMaintenance && <button className="px-4 py-2 bg-amber-500 text-white rounded-lg flex items-center space-x-2 hover:bg-amber-600 transition-colors" onClick={() => setShowMaintenanceForm(true)}>
                <WrenchIcon className="h-4 w-4" />
                <span>Bảo trì</span>
              </button>}
            {canInventory && <button className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center space-x-2 hover:bg-blue-700 transition-colors" onClick={() => setShowInventoryForm(true)}>
                <ClipboardListIcon className="h-4 w-4" />
                <span>Kiểm kê</span>
              </button>}
            {canDeleteCell && <button className="px-4 py-2 bg-gray-700 text-white rounded-lg flex items-center space-x-2 hover:bg-gray-800 transition-colors" onClick={() => setShowDeleteConfirm(true)}>
                <TrashIcon className="h-4 w-4" />
                <span>Xóa vị trí</span>
              </button>}
            {/* Add Refresh Button */}
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg flex items-center space-x-2 hover:bg-indigo-700 transition-colors" onClick={refreshPermissions}>
              <RefreshCwIcon className="h-4 w-4" />
              <span>Làm mới</span>
            </button>
          </div>
        </div>
      </div>
      {/* Import Form */}
      {showImportForm && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-green-600 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                Nhập hàng vào vị trí {cellData.code}
              </h2>
              <button onClick={() => setShowImportForm(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sản phẩm
                  </label>
                  <select className="w-full border border-gray-300 rounded-md px-3 py-2" value={importData.product} onChange={e => setImportData({
                ...importData,
                product: e.target.value
              })}>
                    <option value="">-- Chọn sản phẩm --</option>
                    <option value="NPK 16-16-8">NPK 16-16-8</option>
                    <option value="Ure">Ure</option>
                    <option value="DAP">DAP</option>
                    <option value="Kali">Kali</option>
                    <option value="Lân">Lân</option>
                    <option value="Quick">Quick</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng (bao)
                  </label>
                  <input type="number" className="w-full border border-gray-300 rounded-md px-3 py-2" value={importData.amount} onChange={e => setImportData({
                ...importData,
                amount: parseInt(e.target.value) || 0
              })} />
                  <p className="text-xs text-gray-500 mt-1">
                    Còn trống: {cellData.maxCapacity - cellData.currentAmount}{' '}
                    bao
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lô sản xuất
                  </label>
                  <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2" value={importData.lotNumber} onChange={e => setImportData({
                ...importData,
                lotNumber: e.target.value
              })} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày sản xuất
                    </label>
                    <input type="date" className="w-full border border-gray-300 rounded-md px-3 py-2" value={importData.productionDate} onChange={e => setImportData({
                  ...importData,
                  productionDate: e.target.value
                })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Hạn sử dụng
                    </label>
                    <input type="date" className="w-full border border-gray-300 rounded-md px-3 py-2" value={importData.expiryDate} onChange={e => setImportData({
                  ...importData,
                  expiryDate: e.target.value
                })} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nhà cung cấp
                  </label>
                  <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2" value={importData.supplier} onChange={e => setImportData({
                ...importData,
                supplier: e.target.value
              })} />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={() => setShowImportForm(false)}>
                  Hủy
                </button>
                <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700" onClick={handleImport}>
                  Xác nhận nhập hàng
                </button>
              </div>
            </div>
          </div>
        </div>}
      {/* Export Form */}
      {showExportForm && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-red-600 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                Xuất hàng từ vị trí {cellData.code}
              </h2>
              <button onClick={() => setShowExportForm(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-4 bg-gray-50 p-3 rounded-md">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sản phẩm:</span>
                  <span className="font-medium">{cellData.product}</span>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-gray-600">Số lượng hiện tại:</span>
                  <span className="font-medium">
                    {cellData.currentAmount} bao
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng xuất (bao)
                  </label>
                  <input type="number" className="w-full border border-gray-300 rounded-md px-3 py-2" max={cellData.currentAmount} value={exportData.amount} onChange={e => setExportData({
                ...exportData,
                amount: parseInt(e.target.value) || 0
              })} />
                  <p className="text-xs text-gray-500 mt-1">
                    Tối đa: {cellData.currentAmount} bao
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nơi nhận
                  </label>
                  <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2" value={exportData.destination} onChange={e => setExportData({
                ...exportData,
                destination: e.target.value
              })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lý do xuất hàng
                  </label>
                  <select className="w-full border border-gray-300 rounded-md px-3 py-2" value={exportData.reason} onChange={e => setExportData({
                ...exportData,
                reason: e.target.value
              })}>
                    <option value="">-- Chọn lý do --</option>
                    <option value="order">Đơn hàng</option>
                    <option value="transfer">Chuyển kho</option>
                    <option value="return">Trả lại nhà cung cấp</option>
                    <option value="damaged">Hàng hỏng</option>
                    <option value="expired">Hàng hết hạn</option>
                    <option value="other">Khác</option>
                  </select>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={() => setShowExportForm(false)}>
                  Hủy
                </button>
                <button className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700" onClick={handleExport} disabled={exportData.amount <= 0 || exportData.amount > cellData.currentAmount}>
                  Xác nhận xuất hàng
                </button>
              </div>
            </div>
          </div>
        </div>}
      {/* Maintenance Form */}
      {showMaintenanceForm && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-amber-500 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                Bảo trì vị trí {cellData.code}
              </h2>
              <button onClick={() => setShowMaintenanceForm(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Loại bảo trì
                  </label>
                  <select className="w-full border border-gray-300 rounded-md px-3 py-2" value={maintenanceData.type} onChange={e => setMaintenanceData({
                ...maintenanceData,
                type: e.target.value
              })}>
                    <option value="cleaning">Vệ sinh</option>
                    <option value="repair">Sửa chữa</option>
                    <option value="inspection">Kiểm tra định kỳ</option>
                    <option value="calibration">Hiệu chuẩn thiết bị</option>
                    <option value="other">Khác</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mô tả công việc
                  </label>
                  <textarea className="w-full border border-gray-300 rounded-md px-3 py-2 h-24" value={maintenanceData.description} onChange={e => setMaintenanceData({
                ...maintenanceData,
                description: e.target.value
              })}></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày thực hiện
                  </label>
                  <input type="date" className="w-full border border-gray-300 rounded-md px-3 py-2" value={maintenanceData.scheduledDate} onChange={e => setMaintenanceData({
                ...maintenanceData,
                scheduledDate: e.target.value
              })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nhân viên phụ trách
                  </label>
                  <select className="w-full border border-gray-300 rounded-md px-3 py-2" value={maintenanceData.assignedStaff} onChange={e => setMaintenanceData({
                ...maintenanceData,
                assignedStaff: e.target.value
              })}>
                    <option value="">-- Chọn nhân viên --</option>
                    <option value="Nguyễn Văn A">Nguyễn Văn A</option>
                    <option value="Trần Thị B">Trần Thị B</option>
                    <option value="Lê Văn C">Lê Văn C</option>
                    <option value="Phạm Thị D">Phạm Thị D</option>
                    <option value="Hoàng Văn E">Hoàng Văn E</option>
                  </select>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={() => setShowMaintenanceForm(false)}>
                  Hủy
                </button>
                <button className="px-4 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-600" onClick={handleMaintenance}>
                  Lập lịch bảo trì
                </button>
              </div>
            </div>
          </div>
        </div>}
      {/* Inventory Check Form */}
      {showInventoryForm && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-blue-600 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                Kiểm kê vị trí {cellData.code}
              </h2>
              <button onClick={() => setShowInventoryForm(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-4 bg-gray-50 p-3 rounded-md">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sản phẩm:</span>
                  <span className="font-medium">
                    {cellData.product || 'Không có'}
                  </span>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-gray-600">Số lượng theo hệ thống:</span>
                  <span className="font-medium">
                    {cellData.currentAmount} bao
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng thực tế (bao)
                  </label>
                  <input type="number" className="w-full border border-gray-300 rounded-md px-3 py-2" value={inventoryData.actualAmount} onChange={e => {
                const value = parseInt(e.target.value) || 0;
                setInventoryData({
                  ...inventoryData,
                  actualAmount: value,
                  discrepancy: value - cellData.currentAmount
                });
              }} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Chênh lệch
                  </label>
                  <div className={`w-full px-3 py-2 border rounded-md ${inventoryData.discrepancy > 0 ? 'bg-green-50 border-green-200 text-green-700' : inventoryData.discrepancy < 0 ? 'bg-red-50 border-red-200 text-red-700' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                    {inventoryData.discrepancy > 0 ? `+${inventoryData.discrepancy} bao (thừa)` : inventoryData.discrepancy < 0 ? `${inventoryData.discrepancy} bao (thiếu)` : 'Khớp số lượng'}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ghi chú
                  </label>
                  <textarea className="w-full border border-gray-300 rounded-md px-3 py-2 h-24" value={inventoryData.notes} onChange={e => setInventoryData({
                ...inventoryData,
                notes: e.target.value
              })} placeholder="Nhập ghi chú về tình trạng hàng hóa, lý do chênh lệch (nếu có)..."></textarea>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={() => setShowInventoryForm(false)}>
                  Hủy
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" onClick={handleInventoryCheck}>
                  Xác nhận kiểm kê
                </button>
              </div>
            </div>
          </div>
        </div>}
      {/* Delete Confirmation */}
      {showDeleteConfirm && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-red-600 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">Xác nhận xóa vị trí</h2>
              <button onClick={() => setShowDeleteConfirm(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center mb-4 bg-red-50 p-3 rounded-md">
                <AlertCircleIcon className="h-5 w-5 text-red-600 mr-2" />
                <p className="text-red-700">
                  Bạn có chắc chắn muốn xóa vị trí{' '}
                  <span className="font-bold">{cellData.code}</span>?
                </p>
              </div>
              <p className="text-gray-600 mb-4">
                Hành động này sẽ xóa vị trí khỏi sơ đồ kho và tất cả dữ liệu
                liên quan. Hành động này không thể hoàn tác.
              </p>
              {cellData.capacity > 0 && <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 mb-4">
                  <p className="text-yellow-700">
                    <span className="font-bold">Cảnh báo:</span> Vị trí này đang
                    chứa hàng hóa ({cellData.currentAmount} bao{' '}
                    {cellData.product}). Vui lòng xuất hàng trước khi xóa vị
                    trí.
                  </p>
                </div>}
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={() => setShowDeleteConfirm(false)}>
                  Hủy
                </button>
                <button className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700" onClick={handleDeleteCell} disabled={cellData.capacity > 0}>
                  Xác nhận xóa
                </button>
              </div>
            </div>
          </div>
        </div>}
      {/* Add Staff Form */}
      {showAddStaffForm && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-indigo-600 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                Thêm nhân viên phụ trách vị trí {cellData.code}
              </h2>
              <button onClick={() => setShowAddStaffForm(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mã nhân viên
                  </label>
                  <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2" value={newStaff.id} onChange={e => setNewStaff({
                ...newStaff,
                id: e.target.value
              })} placeholder="Nhập mã nhân viên (VD: NV1001)" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên nhân viên
                  </label>
                  <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2" value={newStaff.name} onChange={e => setNewStaff({
                ...newStaff,
                name: e.target.value
              })} placeholder="Nhập họ tên nhân viên" />
                </div>
                <div className="flex items-center">
                  <input id="staffPresent" type="checkbox" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={newStaff.present} onChange={e => setNewStaff({
                ...newStaff,
                present: e.target.checked
              })} />
                  <label htmlFor="staffPresent" className="ml-2 block text-sm text-gray-900">
                    Nhân viên hiện đang có mặt
                  </label>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300" onClick={() => setShowAddStaffForm(false)}>
                  Hủy
                </button>
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700" onClick={handleAddStaff}>
                  Thêm nhân viên
                </button>
              </div>
            </div>
          </div>
        </div>}
    </div>;
};
export default WarehouseCellDetails;