import React, { useCallback, useEffect, useState } from 'react';
import { XIcon, CheckIcon, EditIcon, UploadIcon, DownloadIcon, WrenchIcon, ClipboardListIcon, ChevronDownIcon, ChevronUpIcon, ClockIcon, UserIcon, TrashIcon, SaveIcon, RefreshCwIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { useNotification } from '../modals/NotificationSystem';
import CreateBatchForm from './CreateBatchForm';
import CreateImportOrderForm from './CreateImportOrderForm';
import CreateExportOrderForm from './CreateExportOrderForm';
import ConfirmModal from '../common/ConfirmModal';
import { warehouseCellService, UpdateCellRequest, MaintenanceRequest, InventoryCheckRequest } from '../../services/WarehouseCellService';
import { apiService } from '../../services/ApiService';
type WarehouseCellDetailsProps = {
  cell: any;
  onClose: () => void;
  userRole: string;
  onCellUpdate?: (updatedCell: any) => void;
};
const WarehouseCellDetails: React.FC<WarehouseCellDetailsProps> = ({
  cell,
  onClose,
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
  
  // State for all products in this cell
  const [cellProducts, setCellProducts] = useState<any[]>([]);
  
  // Debug effect to track cellProducts changes
  useEffect(() => {
    console.log('🔄 cellProducts state changed:', cellProducts, 'Length:', cellProducts?.length);
  }, [cellProducts]);
  // Update local state when cell prop changes
  useEffect(() => {
    setCellData({
      ...cell
    });
  }, [cell]);

  // Load cell products when component mounts or cell changes
  useEffect(() => {
    const loadCellProducts = async () => {
      try {
        console.log('🔄 Loading cell products on mount for cell:', cell.id);
        const warehouseId = cell.warehouseId || cellData.warehouseId;
        if (!warehouseId) {
          console.warn('No warehouseId found for cell:', cell);
          return;
        }
        
        // Get all products in this cell from WarehouseCellProducts
        console.log('🔍 Loading products for cell:', cell.id);
        try {
          const cellProductsResponse = await apiService.get(`/importorders/cell-products/${cell.id}`) as any[];
          console.log('📦 Cell products response on mount:', cellProductsResponse);
          console.log('📦 Cell products length on mount:', cellProductsResponse?.length);
          
          if (cellProductsResponse && cellProductsResponse.length > 0) {
            console.log('✅ Using data from WarehouseCellProducts on mount');
            console.log('🔄 Setting cellProducts to:', cellProductsResponse);
            setCellProducts(cellProductsResponse);
          } else {
            console.log('⚠️ No data in WarehouseCellProducts on mount, using fallback...');
            // Fallback: get from ImportOrderDetails
            const importOrdersResponse = await apiService.get(`/importorders?warehouseId=${warehouseId}`) as any;
            console.log('📋 All import orders on mount:', importOrdersResponse);
            
            // Check if response is an array or has data property
            const orders = Array.isArray(importOrdersResponse) ? importOrdersResponse : (importOrdersResponse?.data || []);
            console.log('📋 Orders array on mount:', orders);
            
            const cellProductsFromDetails = orders
              .filter((order: any) => order.orderType === 'Import')
              .flatMap((order: any) => {
                console.log('📦 Processing order on mount:', order.orderNumber, 'with details:', order.importOrderDetails);
                return order.importOrderDetails?.filter((detail: any) => detail.warehouseCellId === cell.id) || [];
              })
              .map((detail: any) => ({
                id: detail.id,
                productName: detail.productName,
                quantity: detail.quantity,
                unit: detail.unit || 'kg',
                unitPrice: detail.unitPrice,
                totalPrice: detail.totalPrice,
                batchNumber: detail.batchNumber,
                productionDate: detail.productionDate,
                expiryDate: detail.expiryDate,
                supplier: detail.supplier,
                orderNumber: detail.orderNumber,
                orderDate: detail.orderDate
              }));
            
            console.log('📦 Cell products from ImportOrderDetails on mount:', cellProductsFromDetails);
            setCellProducts(cellProductsFromDetails);
          }
        } catch (error) {
          console.error('❌ Error loading cell products on mount:', error);
          setCellProducts([]);
        }
      } catch (error) {
        console.error('Error loading cell products on mount:', error);
      }
    };

    loadCellProducts();
  }, [cell.id, cell.warehouseId, cellData.warehouseId]);

  // Function to refresh cell data
  const refreshCellData = useCallback(async () => {
    try {
      console.log('🚀 refreshCellData called for cell:', cell.id);
      const warehouseId = cell.warehouseId || cellData.warehouseId;
      if (!warehouseId) {
        console.warn('No warehouseId found for cell:', cell);
        return;
      }
      
      // Get cell basic info
      const cellsResponse = await apiService.get(`/importorders/warehouse-cells/${warehouseId}`) as any[];
      const updatedCell = cellsResponse.find((c: any) => c.id === cell.id);
      
      // Get all products in this cell from WarehouseCellProducts
      console.log('🔍 Loading products for cell:', cell.id);
      let loadedCellProducts: any[] = [];
      
      try {
        const cellProductsResponse = await apiService.get(`/importorders/cell-products/${cell.id}`) as any[];
        console.log('📦 Cell products response:', cellProductsResponse);
        console.log('📦 Cell products length:', cellProductsResponse?.length);
        
        if (cellProductsResponse && cellProductsResponse.length > 0) {
          console.log('✅ Using data from WarehouseCellProducts');
          console.log('🔄 Setting cellProducts to:', cellProductsResponse);
          
          // Debug first product details
          if (cellProductsResponse[0]) {
            console.log('🔍 First product details:', {
              id: cellProductsResponse[0].id,
              productId: cellProductsResponse[0].productId,
              productName: cellProductsResponse[0].productName,
              quantity: cellProductsResponse[0].quantity,
              batchNumber: cellProductsResponse[0].batchNumber,
              productionDate: cellProductsResponse[0].productionDate,
              expiryDate: cellProductsResponse[0].expiryDate,
              supplier: cellProductsResponse[0].supplier,
              orderNumber: cellProductsResponse[0].orderNumber,
              orderDate: cellProductsResponse[0].orderDate
            });
          }
          
          loadedCellProducts = cellProductsResponse;
          setCellProducts(cellProductsResponse);
        } else {
          console.log('⚠️ No data in WarehouseCellProducts, using fallback...');
          // Fallback: get from ImportOrderDetails
          const importOrdersResponse = await apiService.get(`/importorders?warehouseId=${warehouseId}`) as any;
          console.log('📋 All import orders:', importOrdersResponse);
          
          // Check if response is an array or has data property
          const orders = Array.isArray(importOrdersResponse) ? importOrdersResponse : (importOrdersResponse?.data || []);
          console.log('📋 Orders array:', orders);
          
          const cellProductsFromDetails = orders
            .filter((order: any) => order.orderType === 'Import')
            .flatMap((order: any) => {
              console.log('📦 Processing order:', order.orderNumber, 'with details:', order.importOrderDetails);
              return order.importOrderDetails?.filter((detail: any) => detail.warehouseCellId === cell.id) || [];
            })
            .map((detail: any) => ({
              id: detail.id,
              productName: detail.productName,
              quantity: detail.quantity,
              unit: detail.unit || 'kg',
              unitPrice: detail.unitPrice,
              totalPrice: detail.totalPrice,
              batchNumber: detail.batchNumber,
              productionDate: detail.productionDate,
              expiryDate: detail.expiryDate,
              supplier: detail.supplier,
              orderNumber: detail.orderNumber,
              orderDate: detail.orderDate
            }));
          
          console.log('📦 Cell products from ImportOrderDetails:', cellProductsFromDetails);
          loadedCellProducts = cellProductsFromDetails;
          setCellProducts(cellProductsFromDetails);
        }
      } catch (error) {
        console.error('❌ Error loading cell products:', error);
        loadedCellProducts = [];
        setCellProducts([]);
      }
      
      if (updatedCell) {
        // Check if cell is empty (no products)
        const isEmpty = loadedCellProducts.length === 0;
        
        console.log('🔄 Refreshing cell data:', {
          cellId: cell.id,
          updatedCell,
          isEmpty,
          currentAmount: updatedCell.currentAmount,
          productName: updatedCell.productName,
          loadedCellProducts: loadedCellProducts
        });
        
        // Calculate actual current amount from loadedCellProducts (import - export)
        const actualCurrentAmount = loadedCellProducts && loadedCellProducts.length > 0 
          ? loadedCellProducts.reduce((sum, product) => sum + (product.quantity || 0), 0)
          : (updatedCell.currentAmount || 0);

        // Create new cell data with proper handling of empty state
        const newCellData = {
          ...cellData,
          currentAmount: actualCurrentAmount,
          maxCapacity: (updatedCell as any).maxCapacity || 1000,
          capacity: updatedCell.capacity || 0,
          status: updatedCell.status || (isEmpty ? 'Empty' : cellData.status),
          // Clear product info if cell is empty
          product: isEmpty ? null : (updatedCell.productName || cellData.product),
          productName: isEmpty ? null : (updatedCell.productName || cellData.productName),
          lotNumber: isEmpty ? null : (updatedCell.batchNumber || cellData.lotNumber),
          batchNumber: isEmpty ? null : (updatedCell.batchNumber || cellData.batchNumber),
          productionDate: isEmpty ? null : (updatedCell.productionDate || cellData.productionDate),
          expiryDate: isEmpty ? null : (updatedCell.expiryDate || cellData.expiryDate),
          supplier: isEmpty ? null : (updatedCell.supplier || cellData.supplier),
          lastUpdated: updatedCell.lastUpdated || cellData.lastUpdated,
          temperature: updatedCell.temperature || cellData.temperature,
          humidity: updatedCell.humidity || cellData.humidity,
          ventilation: updatedCell.ventilation || cellData.ventilation,
          sensorStatus: updatedCell.sensorStatus || cellData.sensorStatus,
          electronicScale: updatedCell.electronicScale || cellData.electronicScale,
          staffResponsible: updatedCell.staffResponsible || cellData.staffResponsible,
          activities: updatedCell.activities || cellData.activities || []
        };
        
        setCellData(newCellData);
        
        // Update parent component
        if (onCellUpdate) {
          onCellUpdate(newCellData);
        }
      }
    } catch (error) {
      console.error('Error refreshing cell data:', error);
    }
  }, [cell.id, cell.warehouseId, cellData.warehouseId, onCellUpdate]);

  // Remove realtime listener to avoid conflicts
  
  // Force re-render when staff data changes
  useEffect(() => {
    // Staff data changed, forcing re-render
  }, [cellData.staffResponsible]);

  // Helper function to format date for input fields
  const formatDateForInput = (dateString: string | null | undefined): string => {
    if (!dateString) return '';
    // If it's already in YYYY-MM-DD format, return as is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString;
    // If it's a datetime string, extract just the date part
    if (dateString.includes('T')) {
      return dateString.split('T')[0];
    }
    // If it's in DD/MM/YYYY format, convert to YYYY-MM-DD
    if (dateString.includes('/')) {
      const parts = dateString.split('/');
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
    }
    return dateString;
  };
  // Form state for editing
  const [formData, setFormData] = useState({
    product: cellData.product || '',
    dimensions: cellData.dimensions || '',
    maxCapacity: cellData.maxCapacity || 1000,
    currentAmount: cellData.currentAmount || 0,
    lotNumber: cellData.lotNumber || '',
    productionDate: formatDateForInput(cellData.productionDate),
    expiryDate: formatDateForInput(cellData.expiryDate),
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
      productionDate: formatDateForInput(cellData.productionDate),
      expiryDate: formatDateForInput(cellData.expiryDate),
      supplier: cellData.supplier || ''
    });
  }, [cellData]);
  // Action states
  const [showImportForm, setShowImportForm] = useState(false);
  const [showExportForm, setShowExportForm] = useState(false);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [showAddStaffForm, setShowAddStaffForm] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);
  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmMessage, setConfirmMessage] = useState('');
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);

  // Function to show confirm modal
  const showConfirm = (title: string, message: string, action: () => void) => {
    setConfirmTitle(title);
    setConfirmMessage(message);
    setConfirmAction(() => action);
    setShowConfirmModal(true);
  };

  // Function to handle confirm action
  const handleConfirm = () => {
    if (confirmAction) {
      confirmAction();
    }
    setShowConfirmModal(false);
    setConfirmAction(null);
  };
  
  // New modal states for standard forms
  const [showCreateImportModal, setShowCreateImportModal] = useState(false);
  const [showCreateExportModal, setShowCreateExportModal] = useState(false);
  
  // Pagination for activities
  const [currentActivityPage, setCurrentActivityPage] = useState(1);
  const activitiesPerPage = 10;
  
  // New staff member
  const [newStaff, setNewStaff] = useState({
    id: '',
    name: '',
    present: true
  });
  
  // Available staff list
  const [availableStaff, setAvailableStaff] = useState<any[]>([]);
  const [isLoadingStaff, setIsLoadingStaff] = useState(false);
  // Import form data
  const [importData, setImportData] = useState({
    product: cellData.product || '',
    amount: 0,
    lotNumber: '',
    productionDate: '',
    expiryDate: '',
    supplier: ''
  });
  
  // Available products and batches for import
  const [availableProducts] = useState([
    'NPK HaiDuong 20-10-24+50B (Chuyên Cà Phê)',
    'NPK HaiDuong 15-15-15',
    'Phân hữu cơ khoáng HD 304',
    'Hữu cơ HD BIOMIX',
    'HD Strong',
    'HD Active',
    'HD 302',
    'HD GREEN',
    'HD GOLD'
  ]);
  
  const [availableBatches, setAvailableBatches] = useState<any[]>([]);
  const [isLoadingBatches, setIsLoadingBatches] = useState(false);
  const [showCreateBatchForm, setShowCreateBatchForm] = useState(false);
  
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
    if ('currentAmount' in updatedData && (cellData.maxCapacity || cellData.capacity)) {
      const maxCapacity = cellData.maxCapacity || cellData.capacity;
      newCellData.capacity = Math.round(newCellData.currentAmount / maxCapacity * 100);
    }
    setCellData(newCellData);
    // Notify parent component if callback exists
    if (onCellUpdate) {
      onCellUpdate(newCellData);
    }
  };
  // Add a new activity to the cell's activity log
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section as keyof typeof prev]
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
  const handleSaveEdit = async () => {
    try {
      const updateData: UpdateCellRequest = {
        productName: formData.product,
        maxCapacity: parseInt(formData.maxCapacity.toString()),
        currentAmount: parseInt(formData.currentAmount.toString()),
        batchNumber: formData.lotNumber,
        notes: `Sản xuất: ${formData.productionDate}, HSD: ${formData.expiryDate}, NCC: ${formData.supplier}`
      };

      await warehouseCellService.updateCell(cell.warehouseId, cell.id, updateData);
      
      // Update local state
      updateCellData({
        product: formData.product,
        maxCapacity: formData.maxCapacity,
        currentAmount: formData.currentAmount,
        lotNumber: formData.lotNumber,
        productionDate: formData.productionDate,
        expiryDate: formData.expiryDate,
        supplier: formData.supplier,
        assignedStaff: cellData.assignedStaff
      });
      
      setIsEditing(false);
      
      // Show success message
      showNotification({
        message: 'Thông tin đã được cập nhật thành công!',
        type: 'success',
        duration: 3000
      });
    } catch (error) {
      console.error('Error updating cell:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi cập nhật thông tin!',
        type: 'error',
        duration: 3000
      });
    }
  };
  // Handle import goods
  const handleImport = async () => {
    try {
      // Validate form
      if (!importData.product || importData.amount <= 0) {
        showNotification({
          message: 'Vui lòng nhập đầy đủ thông tin sản phẩm và số lượng!',
          type: 'error',
          duration: 3000
        });
        return;
      }

      // Check if adding this amount would exceed capacity
      const newAmount = (cellData.currentAmount || 0) + importData.amount;
      if (newAmount > (cellData.maxCapacity || 1000)) {
        showNotification({
          message: `Không thể nhập thêm! Số lượng sau khi nhập sẽ vượt quá sức chứa. Sức chứa tối đa: ${cellData.maxCapacity || 1000}, Số lượng hiện tại: ${cellData.currentAmount || 0}, Số lượng muốn nhập: ${importData.amount}`,
          type: 'error',
          duration: 4000
        });
        return;
      }

      // Use the new warehouse service
      const { warehouseService } = await import('../../services/WarehouseService');
      const importRequest = {
        productName: importData.product,
        amount: importData.amount,
        batchNumber: importData.lotNumber,
        productionDate: importData.productionDate,
        expiryDate: importData.expiryDate,
        supplier: importData.supplier,
        userName: 'Current User', // TODO: Get from user context
        notes: `Nhập hàng vào vị trí ${cellData.code}`
      };

      await warehouseService.importGoods(cell.warehouseId, cell.id, importRequest);
      
      // Realtime update: refresh cell data and activities
      await refreshCellData();
      
      // Wait a bit for backend to process the activity
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Load activities with delay to ensure backend has processed
      await loadActivities();
      
      // Force update parent component
      if (onCellUpdate) {
        onCellUpdate(cellData);
      }
      
      // Dispatch custom event for realtime update
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('warehouseDataUpdated', {
          detail: { cellId: cell.id, warehouseId: cell.warehouseId }
        }));
      }, 500);
      
      setShowImportForm(false);
      
      // Show success message
      showNotification({
        message: '✅ Nhập hàng thành công!',
        type: 'success',
        duration: 3000
      });
      
      // No automatic reload - user needs to manually refresh
      
      // Reset import form
      setImportData({
        product: importData.product,
        amount: 0,
        lotNumber: '',
        productionDate: '',
        expiryDate: '',
        supplier: ''
      });
      
      // No automatic activity reload
    } catch (error) {
      console.error('Error importing goods:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi nhập hàng!',
        type: 'error',
        duration: 3000
      });
    }
  };
  // Handle export goods
  const handleExport = async () => {
    try {
      // Get current data from state - force refresh first
      await refreshCellData();
      
      // Wait for state to update
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Get fresh data after refresh
      const currentAmount = Number(cellData.currentAmount) || 0;
      const exportAmountNum = Number(exportData.amount) || 0;
      
      // Validate form
      if (exportAmountNum <= 0) {
        showNotification({
          message: 'Số lượng xuất phải lớn hơn 0!',
          type: 'error',
          duration: 3000
        });
        return;
      }

      if (currentAmount <= 0) {
        showNotification({
          message: '❌ Vị trí này không có hàng để xuất!',
          type: 'error',
          duration: 3000
        });
        return;
      }

      // Check total exported amount from export orders - using Quantity from details
      try {
        const exportOrdersResponse = await apiService.get(`/importorders?orderType=Export&warehouseId=${cell.warehouseId}`) as any[];
        const totalExportedFromOrders = exportOrdersResponse
          .filter((order: any) => order.warehouseId === cell.warehouseId)
          .flatMap((order: any) => order.details || order.Details || [])
          .filter((detail: any) => detail.warehouseCellId === cell.id)
          .reduce((sum: number, detail: any) => sum + (Number(detail.quantity) || 0), 0);

        // Calculate remaining amount in cell
        const remainingAmount = currentAmount - totalExportedFromOrders;

        // Check if this export would exceed remaining amount
        if (exportAmountNum > remainingAmount) {
          showNotification({
            message: `❌ Không thể xuất! Muốn xuất: ${exportAmountNum}, Còn lại: ${remainingAmount}, Đã xuất: ${totalExportedFromOrders}`,
            type: 'error',
            duration: 4000
          });
          return;
        }
      } catch (error) {
        // Fallback to simple validation if API call fails
        if (exportAmountNum > currentAmount) {
          showNotification({
            message: `❌ Không đủ số lượng để xuất! Số lượng hiện có: ${currentAmount}, Số lượng muốn xuất: ${exportAmountNum}`,
            type: 'error',
            duration: 4000
          });
          return;
        }
      }

      // Use the new warehouse service
      const { warehouseService } = await import('../../services/WarehouseService');
      const exportRequest = {
        amount: exportAmountNum,
        reason: exportData.reason,
        userName: 'Current User', // TODO: Get from user context
        notes: `Xuất hàng từ vị trí ${cellData.code}`
      };

      await warehouseService.exportGoods(cell.warehouseId, cell.id, exportRequest);
      
      // Realtime update: refresh cell data and activities
      await refreshCellData();
      
      // Wait a bit for backend to process the activity
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Load activities with delay to ensure backend has processed
      await loadActivities();
      
      // Force update parent component
      if (onCellUpdate) {
        onCellUpdate(cellData);
      }
      
      // Dispatch custom event for realtime update
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('warehouseDataUpdated', {
          detail: { cellId: cell.id, warehouseId: cell.warehouseId }
        }));
      }, 500);
      
      setShowExportForm(false);
      
      // Show success messageimage.png
      showNotification({
        message: '✅ Xuất hàng thành công!',
        type: 'success',
        duration: 3000
      });
      
      // No automatic reload - user needs to manually refresh
      
      // Reset export form
      setExportData({
        amount: 0,
        destination: '',
        reason: ''
      });
      
      // No automatic activity reload
    } catch (error) {
      console.error('Error exporting goods:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi xuất hàng!',
        type: 'error',
        duration: 3000
      });
    }
  };
  // Handle maintenance
  const handleMaintenance = async () => {
    try {
      // Validate form
      if (!maintenanceData.description || !maintenanceData.assignedStaff) {
        showNotification({
          message: 'Vui lòng nhập đầy đủ thông tin bảo trì!',
          type: 'error',
          duration: 3000
        });
        return;
      }

      const maintenanceRequest: MaintenanceRequest = {
        type: maintenanceData.type,
        description: maintenanceData.description,
        scheduledDate: maintenanceData.scheduledDate,
        assignedStaff: maintenanceData.assignedStaff,
        notes: `Bảo trì vị trí ${cellData.code}`
      };

      await warehouseCellService.recordMaintenance(cell.warehouseId, cell.id, maintenanceRequest);
      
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
    } catch (error) {
      console.error('Error recording maintenance:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi lên lịch bảo trì!',
        type: 'error',
        duration: 3000
      });
    }
  };
  // Handle inventory check
  const handleInventoryCheck = async () => {
    try {
      // Calculate discrepancy
      const systemAmount = parseInt(cellData.currentAmount) || 0;
      const actualAmount = parseInt(inventoryData.actualAmount) || 0;
      const discrepancy = actualAmount - systemAmount;

      const inventoryRequest: InventoryCheckRequest = {
        actualAmount: actualAmount,
        discrepancy: discrepancy,
        notes: inventoryData.notes || `Kiểm kê vị trí ${cellData.code}`
      };

      await warehouseCellService.performInventoryCheck(cell.warehouseId, cell.id, inventoryRequest);
      
      // Update local state
      updateCellData({
        currentAmount: inventoryData.actualAmount,
        capacity: Math.round(inventoryData.actualAmount / cellData.maxCapacity * 100)
      });
      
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
          message: `Kiểm kê thành công! Phát hiện chênh lệch ${Math.abs(discrepancy)} kg (${discrepancy > 0 ? 'thừa' : 'thiếu'}).`,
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
    } catch (error) {
      console.error('Error performing inventory check:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi kiểm kê!',
        type: 'error',
        duration: 3000
      });
    }
  };
  // Handle clear cell (xóa sạch sản phẩm trong vị trí)
  const handleDeleteCell = async () => {
    try {
      // Gọi API để xóa sạch tất cả sản phẩm trong vị trí
      await apiService.delete(`/warehouses/${cellData.warehouseId}/cells/${cellData.id}/clear`);
      
      // Cập nhật state để làm trống vị trí
      setCellData((prevData: any) => ({
        ...prevData,
        product: null,
        productName: null,
        currentAmount: 0,
        capacity: 0,
        lotNumber: null,
        productionDate: null,
        expiryDate: null,
        supplier: null,
        status: 'Empty'
      }));
      
      // Xóa sạch cellProducts
      setCellProducts([]);
      
      // Hiển thị thông báo thành công
    showNotification({
        message: `Đã xóa sạch vị trí ${cellData.code}!`,
      type: 'success',
      duration: 3000
    });
      
      // Refresh dữ liệu để đồng bộ
      refreshCellData();
      
    } catch (error) {
      console.error('Error clearing cell:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi xóa sạch vị trí!',
        type: 'error',
        duration: 3000
      });
    }
  };
  // Handle add staff
  const handleAddStaff = async () => {
    try {
      // Validate form
      if (!newStaff.id || !newStaff.name) {
        showNotification({
          message: 'Vui lòng chọn nhân viên!',
          type: 'error',
          duration: 3000
        });
        return;
      }

      // Since we're replacing the staff list completely, no need to check for duplicates
      // The new staff will replace any existing staff
      console.log('🔄 Replacing all existing staff with new staff:', newStaff.name);

      // Use the new warehouse service
      const { warehouseService } = await import('../../services/WarehouseService');
      const assignRequest = {
        staffName: newStaff.name,
        userName: 'Current User', // TODO: Get from user context
        notes: `Gán nhân viên ${newStaff.name} vào vị trí ${cellData.code}`
      };

      const response = await warehouseService.assignStaff(cell.warehouseId, cell.id, assignRequest);

      // Check if response indicates staff is already assigned
      if (response && response.alreadyAssigned) {
        showNotification({
          message: response.message || `Nhân viên ${newStaff.name} đã được thêm vào vị trí này rồi!`,
          type: 'warning',
          duration: 3000
        });
        return;
      }

      // Update local state - REPLACE staff list completely, don't add to existing
      const updatedStaff = [{
          id: newStaff.id,
          name: newStaff.name,
          present: newStaff.present
        }];
        
      console.log('🔄 REPLACING staff list completely');
      console.log('🔄 New staff to replace with:', newStaff);
      console.log('🔄 New staff array (replacement):', updatedStaff);
      
      const updatedCellData = {
          staffResponsible: updatedStaff,
          assignedStaff: newStaff.name
      };
      
      // Update local state immediately for realtime UI
      setCellData((prevData: any) => {
        const newData = {
          ...prevData,
          staffResponsible: [...updatedStaff], // Create new array reference
          assignedStaff: newStaff.name
        };
        console.log('🔄 Updating staff data:', newData);
        console.log('🔄 New staff array:', newData.staffResponsible);
        console.log('🔄 Previous staff array:', prevData.staffResponsible);
        return newData;
      });
      
      // Force a second update to ensure UI refreshes - REPLACE completely
      setTimeout(() => {
        setCellData((prevData: any) => {
          const newStaffList = [{
            id: newStaff.id,
            name: newStaff.name,
            present: newStaff.present
          }];
          console.log('🔄 Force update - REPLACING staff list:', newStaffList);
          return {
            ...prevData,
            staffResponsible: newStaffList
          };
        });
      }, 100);
      
      // Notify parent component for realtime update
      if (onCellUpdate) {
        onCellUpdate({
          ...cellData,
          ...updatedCellData
        });
      }
        
        setShowAddStaffForm(false);
        
        // Reset staff form
        setNewStaff({
          id: '',
          name: '',
          present: true
        });
      
      // Wait a bit for backend to process the activity
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Reload activities to show the new staff assignment activity
      await loadActivities();
        
        // Show success message
        showNotification({
          message: `Đã thêm nhân viên ${newStaff.name} vào vị trí ${cellData.code}!`,
          type: 'success',
          duration: 3000
        });
    } catch (error) {
      console.error('Error assigning staff:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi gán nhân viên!',
        type: 'error',
        duration: 3000
      });
    }
  };

  // Handle clear product (remove empty product from cell)
  const handleClearProduct = async () => {
    try {
      // Create a beautiful confirmation modal
      const confirmed = await new Promise<boolean>((resolve) => {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
          <div class="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div class="p-6">
              <div class="flex items-center mb-4">
                <div class="bg-red-100 p-2 rounded-full mr-3">
                  <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z"></path>
                  </svg>
                </div>
                <h3 class="text-lg font-medium text-gray-900">Xác nhận xóa sản phẩm</h3>
              </div>
              <div class="mb-6">
                <p class="text-gray-600 mb-2">Bạn có chắc chắn muốn xóa sản phẩm:</p>
                <div class="bg-gray-50 p-3 rounded-md">
                  <p class="font-medium text-gray-900">${cellData.product}</p>
                  <p class="text-sm text-gray-500">Từ vị trí ${cellData.code}</p>
                </div>
                <p class="text-sm text-red-600 mt-2">⚠️ Hành động này sẽ xóa hoàn toàn thông tin sản phẩm khỏi vị trí!</p>
              </div>
              <div class="flex justify-end space-x-3">
                <button id="cancel-btn" class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors">
                  Hủy
                </button>
                <button id="confirm-btn" class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors">
                  Xóa sản phẩm
                </button>
              </div>
            </div>
          </div>
        `;
        
        document.body.appendChild(modal);
        
        const cancelBtn = modal.querySelector('#cancel-btn');
        const confirmBtn = modal.querySelector('#confirm-btn');
        
        cancelBtn?.addEventListener('click', () => {
          document.body.removeChild(modal);
          resolve(false);
        });
        
        confirmBtn?.addEventListener('click', () => {
          document.body.removeChild(modal);
          resolve(true);
        });
        
        // Close on backdrop click
        modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            document.body.removeChild(modal);
            resolve(false);
          }
        });
      });

      if (!confirmed) {
        return;
      }

      // Call the API to clear the product from database
      const { warehouseService } = await import('../../services/WarehouseService');
      
      const clearRequest = {
        userName: 'Current User', // TODO: Get from user context
        notes: 'Sản phẩm hết hàng'
      };

      await warehouseService.clearProduct(cell.warehouseId, cell.id, clearRequest);
      
      // Realtime update: refresh cell data and activities FIRST
      await refreshCellData();
      await loadActivities();
      
      // Update local state to clear the product with fresh data
      const updatedCellData = {
        product: null,
        productName: null,
        currentAmount: 0,
        lotNumber: null,
        batchNumber: null,
        productionDate: null,
        expiryDate: null,
        supplier: null,
        capacity: 0,
        status: 'Empty'
      };
      
      // Update local state immediately for realtime UI
      setCellData((prevData: any) => {
        const newData = {
          ...prevData,
          ...updatedCellData
        };
        
        // Force re-render by updating the state
        setTimeout(() => {
          setCellData((currentData: any) => ({
            ...currentData,
            ...updatedCellData
          }));
        }, 100);
        
        return newData;
      });
      
      // Update form data to reflect cleared product
      setFormData({
        product: '',
        dimensions: cellData.dimensions || '',
        maxCapacity: cellData.maxCapacity || 1000,
        currentAmount: 0,
        lotNumber: '',
        productionDate: '',
        expiryDate: '',
        supplier: ''
      });
      
      // Notify parent component for realtime update with updated data
      if (onCellUpdate) {
        onCellUpdate({
          ...cellData,
          ...updatedCellData
        });
      }
      
      // Dispatch custom event for realtime update
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('warehouseDataUpdated', {
          detail: { cellId: cell.id, warehouseId: cell.warehouseId }
        }));
      }, 500);
      
      // Show success message
      showNotification({
        message: `✅ Đã xóa sản phẩm "${cellData.product}" khỏi vị trí ${cellData.code}!`,
        type: 'success',
        duration: 4000
      });
      
      // Reload both forms after successful clear
      setTimeout(() => {
        refreshCellData();
        window.dispatchEvent(new CustomEvent('warehouseDataUpdated'));
      }, 1000);
    } catch (error) {
      console.error('Error clearing product:', error);
      showNotification({
        message: '❌ Có lỗi xảy ra khi xóa sản phẩm!',
        type: 'error',
        duration: 3000
      });
    }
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
  
  // Calculate pagination for activities
  const totalActivities = cellData.recentActivities?.length || 0;
  const totalActivityPages = Math.ceil(totalActivities / activitiesPerPage);
  const startActivityIndex = (currentActivityPage - 1) * activitiesPerPage;
  const endActivityIndex = startActivityIndex + activitiesPerPage;
  const currentActivities = cellData.recentActivities?.slice(startActivityIndex, endActivityIndex) || [];
  
  // Activity pagination handlers
  const handleActivityPageChange = (page: number) => {
    setCurrentActivityPage(page);
  };
  // Debug logs removed for cleaner console
  // Load cell activities
  const loadActivities = useCallback(async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingActivities) {
      return;
    }

    try {
      setIsLoadingActivities(true);
      
      // Check if we have valid warehouseId and cellId
      if (!cell.warehouseId || !cell.id) {
        console.warn('Missing warehouseId or cellId:', { warehouseId: cell.warehouseId, cellId: cell.id });
        return;
      }

      // Get activities directly from API
      const activities = await apiService.get(`/warehouses/${cell.warehouseId}/cells/${cell.id}/activities`) as any[];
      
      if (Array.isArray(activities)) {
        if (activities.length > 0) {
          const mappedActivities = activities.map((activity: any) => ({
            activity: activity.Description || activity.description || activity.activity || 'Không có mô tả',
            user: activity.User || activity.user || activity.userName || 'Hệ thống',
            time: activity.Timestamp || activity.timestamp || activity.time,
            completed: activity.Status === 'Completed' || activity.status === 'Completed' || activity.completed !== false,
            type: activity.Type || activity.type || activity.ActivityType || 'Unknown',
            productName: activity.ProductName || activity.productName,
            quantity: activity.Quantity || activity.quantity,
            unit: activity.Unit || activity.unit
          }));
          
          console.log('🔄 Loading activities:', {
            cellId: cell.id,
            activitiesCount: mappedActivities.length,
            activities: mappedActivities
          });
          
          // Update activities directly in state
          setCellData((prevData: any) => ({
            ...prevData,
            recentActivities: mappedActivities
          }));
          
          // Force re-render to ensure activities are displayed
          setTimeout(() => {
            setCellData((currentData: any) => ({
              ...currentData,
              recentActivities: mappedActivities
            }));
          }, 100);
        } else {
          console.log('🔄 No activities found for cell:', cell.id);
          
          // Clear activities
          setCellData((prevData: any) => ({
            ...prevData,
            recentActivities: []
          }));
        }
        
        setCurrentActivityPage(1);
      } else {
        throw new Error('Activities is not an array');
      }
    } catch (error) {
      console.error('Error loading activities:', error);
      
      // Fallback to mock data
      const mockActivities = [
        {
          activity: 'Tạo vị trí mới',
          user: 'Admin',
          time: new Date().toLocaleString('vi-VN'),
          completed: true
        }
      ];
      
      console.log('🔄 Using mock activities due to error:', error);
      
      setCellData((prevData: any) => ({
        ...prevData,
        recentActivities: mockActivities
      }));
    } finally {
      setIsLoadingActivities(false);
    }
  }, [cell.warehouseId, cell.id]);

  // Refresh cell data
  const refreshCell = useCallback(async () => {
    try {
      // Refresh cell data from API
      await refreshCellData();
      
      // Wait a bit for state to update
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Update form data with latest cell data (use current cellData state)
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
      
      // Force re-render by updating cellData state with fresh data
      setCellData((prevData: any) => {
        const newData = {
          ...prevData,
          product: cellData.product || null,
          productName: cellData.productName || null,
          currentAmount: cellData.currentAmount || 0,
          maxCapacity: cellData.maxCapacity || 1000,
          capacity: cellData.capacity || 0,
          lotNumber: cellData.lotNumber || null,
          batchNumber: cellData.batchNumber || null,
          productionDate: cellData.productionDate || null,
          expiryDate: cellData.expiryDate || null,
          supplier: cellData.supplier || null,
          status: cellData.status || 'Empty'
        };
        
        // Force another update to ensure UI refreshes
        setTimeout(() => {
          setCellData((currentData: any) => ({
            ...currentData,
            ...newData
          }));
        }, 100);
        
        return newData;
      });
      
      // Reset export form data
      setExportData({
        amount: 0,
        destination: '',
        reason: ''
      });
      
      // Reset import form data
      setImportData({
        product: '',
        amount: 0,
        lotNumber: '',
        productionDate: '',
        expiryDate: '',
        supplier: ''
      });
      
      // Reset new staff form data
      setNewStaff({
        id: '',
        name: '',
        present: true
      });
      
      // Close all forms
      setShowImportForm(false);
      setShowExportForm(false);
      setShowAddStaffForm(false);
      
      // Wait a bit for backend to process any pending activities
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Reload activities
      await loadActivities();
      
      // Reload available staff
      await loadAvailableStaff();
      
      // Reload available products
      await loadAvailableProducts();
      
      // Reload available batches
      await loadAvailableBatches();
      
      showNotification({
        message: '✅ Đã làm mới toàn bộ thông tin vị trí!',
        type: 'success',
        duration: 2000
      });
    } catch (error) {
      console.error('Error refreshing cell:', error);
      showNotification({
        message: 'Có lỗi xảy ra khi làm mới!',
        type: 'error',
        duration: 3000
      });
    }
  }, [cell.warehouseId, cell.id, refreshCellData, loadActivities, showNotification, cellData]);

  // Load available staff
  const loadAvailableStaff = useCallback(async () => {
    try {
      setIsLoadingStaff(true);
      const response = await fetch('http://localhost:5187/api/employees', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const staff = await response.json();
        setAvailableStaff(staff);
      } else {
        console.error('Failed to load staff:', response.statusText);
        setAvailableStaff([]);
      }
    } catch (error) {
      console.error('Error loading staff:', error);
      setAvailableStaff([]);
    } finally {
      setIsLoadingStaff(false);
    }
  }, []);

  // Load activities on component mount with debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      loadActivities();
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [cell.warehouseId, cell.id]); // Only depend on warehouseId and cellId

  // Load available products
  const loadAvailableProducts = useCallback(async () => {
    try {
      const { warehouseService } = await import('../../services/WarehouseService');
      await warehouseService.getProductNames();
      // Products are now static, no need to set them
    } catch (error) {
      console.error('Error loading products:', error);
      // Fallback to hardcoded list if API fails
      // Products are now static, no need to set them
      console.log('Using static product list');
      /*
        'NPK HaiDương 20-10-24+50B (Chuyên Cà Phê)',
        'NPK HaiDương 15-15-15',
        'Phân hữu cơ khoáng HD 304',
        'Hữu cơ HD BIOMIX',
        'HD Strong',
        'HD Active',
        'HD 302',
        'HD GREEN',
        'HD GOLD',
        'Nitrate Calcium - Boronica HaiDuong',
        'NPK HaiDuong 16-6-20+TE (Sầu Riêng)',
        'NPK HaiDuong 19-9-27',
        'NPK HaiDuong 19-19-19',
        'NPK HaiDuong 20-27-12',
        'NPK HaiDuong 12-18-30',
        'NPK HaiDuong 30-20-5',
        'NPK HaiDuong 25-25-5',
        'NPK HaiDuong 20-20-15+50B',
        'HD GROW',
        'NPK HaiDuong 7-7-7+TE',
        'NPK HaiDuong 7-7-7+TE (SẦU RIÊNG)',
        'NPK HaiDuong 16-6-20+TE',
        'NPK HaiDuong 22-5-5-9S+50B',
        'HD ORGANIC ( NHẬT BẢN )',
        'NPK HaiDuong 22-6-6-9S+TE',
        'HD NUTRI',
        'HD BLU',
        'HD ORGANIC',
        'NPK HaiDuong 20-10-24+50B (Chuyên Thanh Long)',
        'NPK HaiDuong 7-7-7+TE (CÀ PHÊ)',
        'Hữu Cơ Vi Sinh HD 301',
        'Hữu cơ khoáng HD 303',
        'NPK HaiDuong 22-5-5-9S+50B (CAT)',
        'NPK HaiDuong 22-20-15+TE',
        'NPK HaiDuong 22-9-24+50B',
        'NPK HaiDuong 7-7-7+TE (CAO SU)',
        'NPK HaiDuong 20-4-28+50B',
        'NPK HaiDuong 16-6-20+TE (CAT)',
        'NPK HaiDuong 25-25+50B',
        'NPK HaiDuong 16-16-8+TE (CAT)',
        'NPK HaiDuong 16-6-20+TE (LÚA)',
        'NPK HaiDuong 16-16-8+TE (LÚA)',
        'NPK HaiDuong 22-5-5-9S+50B (LÚA)',
        'Ca.Mg F1 BIO VN'
      */
    }
  }, []);

  // Load available batches from API
  const loadAvailableBatches = useCallback(async () => {
    setIsLoadingBatches(true);
    try {
      const { apiService } = await import('../../services/ApiService');
      const response = await apiService.get('/productbatches?page=1&pageSize=100') as any;
      setAvailableBatches(response.batches || []);
    } catch (error) {
      console.error('Error loading batches:', error);
      // Fallback to empty array if API fails
      setAvailableBatches([]);
    } finally {
      setIsLoadingBatches(false);
    }
  }, []);


  // Load staff when form opens
  useEffect(() => {
    if (showAddStaffForm) {
      loadAvailableStaff();
    }
  }, [showAddStaffForm, loadAvailableStaff]);

  // Tự động tạo mảng ngày về khi số đợt thay đổi

  // Load batches when import form opens
  useEffect(() => {
    if (showImportForm) {
      loadAvailableBatches();
    }
  }, [showImportForm, loadAvailableBatches]);

  // Load products when component mounts
  useEffect(() => {
    loadAvailableProducts();
  }, [loadAvailableProducts]);
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-indigo-600 text-white p-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-lg font-semibold flex items-center">
            <span className="bg-white text-indigo-600 h-7 w-7 rounded-full flex items-center justify-center mr-2 font-bold">
              {cellData.code?.charAt(0) || '?'}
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
                {((cellData.product || cellData.productName) && cellData.currentAmount > 0) ? <>
                    {/* Sản phẩm chính (giữ nguyên) */}
                    <div className="border-l-4 border-indigo-500 pl-4 py-1">
                      {isEditing ? <select name="product" className="border border-gray-300 rounded px-2 py-1 text-sm mb-2 w-full" value={formData.product} onChange={handleInputChange}>
                          <option value="">-- Chọn sản phẩm --</option>
                          {availableProducts.map((product, index) => (
                            <option key={index} value={product}>{product}</option>
                          ))}
                        </select> :                         <h4 className="font-medium text-lg">
                          {cellProducts && cellProducts.length > 0 && cellProducts[0].productName 
                            ? cellProducts[0].productName
                            : (cellData.product || 'Chưa có sản phẩm')}
                        </h4>}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
                        <div>
                          <p className="text-sm text-gray-600">Số lượng:</p>
                          {isEditing ? <input type="number" name="currentAmount" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.currentAmount} onChange={handleInputChange} /> : <p className="font-medium">
                              {cellData.currentAmount}/{cellData.maxCapacity}{' '}
                              kg
                            </p>}
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Dung tích:</p>
                          <p className="font-medium">
                            {Math.round((cellData.currentAmount / cellData.maxCapacity) * 100)}%
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Lô sản xuất:</p>
                          {isEditing ? <input type="text" name="lotNumber" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.lotNumber} onChange={handleInputChange} /> : <p className="font-medium">
                              {cellProducts && cellProducts.length > 0 
                                ? cellProducts[0].batchNumber || 'Chưa có thông tin'
                                : (cellData.lotNumber || 'Chưa có thông tin')}
                            </p>}
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">
                            Ngày sản xuất:
                          </p>
                          {isEditing ? <input type="date" name="productionDate" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.productionDate} onChange={handleInputChange} /> : <p className="font-medium">
                              {(() => {
                                // Debug logging
                                console.log('🔍 Production Date Debug:', {
                                  cellProducts: cellProducts,
                                  firstProduct: cellProducts?.[0],
                                  productionDate: cellProducts?.[0]?.productionDate,
                                  cellDataProductionDate: cellData.productionDate
                                });
                                
                                if (cellProducts && cellProducts.length > 0) {
                                  const firstProduct = cellProducts[0];
                                  if (firstProduct.productionDate) {
                                    return new Date(firstProduct.productionDate).toLocaleDateString('vi-VN');
                                  }
                                }
                                return cellData.productionDate || 'Chưa có thông tin';
                              })()}
                            </p>}
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Hạn sử dụng:</p>
                          {isEditing ? <input type="date" name="expiryDate" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.expiryDate} onChange={handleInputChange} /> : <p className="font-medium">
                              {(() => {
                                // Debug logging
                                console.log('🔍 Expiry Date Debug:', {
                                  cellProducts: cellProducts,
                                  firstProduct: cellProducts?.[0],
                                  expiryDate: cellProducts?.[0]?.expiryDate,
                                  cellDataExpiryDate: cellData.expiryDate
                                });
                                
                                if (cellProducts && cellProducts.length > 0) {
                                  const firstProduct = cellProducts[0];
                                  if (firstProduct.expiryDate) {
                                    return new Date(firstProduct.expiryDate).toLocaleDateString('vi-VN');
                                  }
                                }
                                return cellData.expiryDate || 'Chưa có thông tin';
                              })()}
                            </p>}
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Nhà cung cấp:</p>
                          {isEditing ? <input type="text" name="supplier" className="border border-gray-300 rounded px-2 py-1 text-sm w-full" value={formData.supplier} onChange={handleInputChange} /> : <p className="font-medium">
                              {(() => {
                                // Debug logging
                                console.log('🔍 Supplier Debug:', {
                                  cellProducts: cellProducts,
                                  firstProduct: cellProducts?.[0],
                                  supplier: cellProducts?.[0]?.supplier,
                                  cellDataSupplier: cellData.supplier
                                });
                                
                                if (cellProducts && cellProducts.length > 0) {
                                  const firstProduct = cellProducts[0];
                                  if (firstProduct.supplier) {
                                    return firstProduct.supplier;
                                  }
                                }
                                return cellData.supplier || 'Chưa có thông tin';
                              })()}
                            </p>}
                        </div>
                      </div>
                      
                      {/* Thông tin chi tiết các phiếu nhập */}
                      {cellProducts && cellProducts.length > 0 && (
                        <div className="mt-4 space-y-3">
                          <h5 className="text-md font-medium text-gray-700 border-b pb-1">Chi tiết các phiếu nhập:</h5>
                          {cellProducts.map((product, index) => (
                            <div key={product.id || index} className="border-l-4 border-blue-400 pl-4 py-3 bg-gray-50 rounded-lg">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                  <p className="text-sm text-gray-600">Số lượng:</p>
                                  <p className="font-medium text-blue-600">
                                    {product.quantity} {product.unit || 'kg'}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">Đơn giá:</p>
                                  <p className="font-medium text-green-600">
                                    {product.unitPrice?.toLocaleString() || '0'}đ
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">Thành tiền:</p>
                                  <p className="font-medium text-purple-600">
                                    {product.totalPrice?.toLocaleString() || '0'}đ
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">Phiếu nhập:</p>
                                  <p className="font-medium text-sm">{product.orderNumber || 'N/A'}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">Ngày nhập:</p>
                                  <p className="font-medium text-sm">
                                    {product.orderDate ? new Date(product.orderDate).toLocaleDateString('vi-VN') : 'N/A'}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">Lô sản xuất:</p>
                                  <p className="font-medium">{product.batchNumber || 'Chưa có thông tin'}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {/* Action buttons when product exists but is empty */}
                      {((cellProducts && cellProducts.length > 0 
                        ? cellProducts.reduce((sum, product) => sum + (product.quantity || 0), 0)
                        : cellData.currentAmount) === 0) && (cellProducts && cellProducts.length > 0 && cellProducts[0].productName || cellData.product) && (
                        <div className="mt-4 flex justify-center space-x-3">
                          {canImport && (
                            <button 
                              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center"
                              onClick={() => setShowCreateImportModal(true)}
                            >
                              <UploadIcon className="h-4 w-4 mr-2" />
                              Nhập hàng vào tiếp
                            </button>
                          )}
                          {hasPermission('manage_products') && (
                            <button 
                              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center"
                              onClick={handleClearProduct}
                            >
                              <TrashIcon className="h-4 w-4 mr-2" />
                              Xóa hàng hết
                            </button>
                          )}
                    </div>
                      )}
                    </div>

                  </> : <div className="text-center py-4">
                    <p className="text-gray-500">Vị trí này hiện đang trống</p>
                    {canImport && <button className="mt-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-md text-sm hover:bg-green-100 transition-colors flex items-center mx-auto" onClick={() => setShowCreateImportModal(true)}>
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
                  {cellData.staffResponsible && Array.isArray(cellData.staffResponsible) && cellData.staffResponsible.length > 0 ? cellData.staffResponsible.map((staff: any, index: number) => <div key={`${staff.id}-${staff.name}-${index}`} className="bg-white p-3 rounded-lg shadow-sm flex items-center">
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
                    {currentActivities && currentActivities.length > 0 ? currentActivities.map((activity: any, index: number) => <li key={index} className="flex items-start bg-white p-3 rounded-lg shadow-sm">
                            <div className={`p-1 rounded-full mr-3 ${
                              activity.type === 'Import' ? 'bg-green-100' :
                              activity.type === 'Export' ? 'bg-red-100' :
                              activity.type === 'ClearProduct' ? 'bg-red-100' :
                              activity.type === 'StaffAssignment' ? 'bg-blue-100' :
                              activity.type === 'Maintenance' ? 'bg-amber-100' :
                              'bg-gray-100'
                            }`}>
                              <ClockIcon className={`h-4 w-4 ${
                                activity.type === 'Import' ? 'text-green-600' :
                                activity.type === 'Export' ? 'text-red-600' :
                                activity.type === 'ClearProduct' ? 'text-red-600' :
                                activity.type === 'StaffAssignment' ? 'text-blue-600' :
                                activity.type === 'Maintenance' ? 'text-amber-600' :
                                'text-gray-600'
                              }`} />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between">
                                <span className="text-sm font-medium">
                                  {activity.activity}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {activity.time ? new Date(activity.time).toLocaleString('vi-VN') : 'Chưa có thời gian'}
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
                              {/* Show additional details if available */}
                              {(activity.productName || activity.quantity) && (
                                <div className="mt-2 text-xs text-gray-600">
                                  {activity.productName && (
                                    <span className="block">Sản phẩm: {activity.productName}</span>
                                  )}
                                  {activity.quantity && (
                                    <span className="block">Số lượng: {activity.quantity} {activity.unit || 'kg'}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </li>) : <li className="text-center py-4">
                        <p className="text-gray-500">
                          Chưa có hoạt động nào gần đây
                        </p>
                      </li>}
                  </ul>
                  
                  {/* Activity Pagination */}
                  {totalActivityPages > 1 && (
                    <div className="mt-4 flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        Hiển thị {startActivityIndex + 1}-{Math.min(endActivityIndex, totalActivities)} trong {totalActivities} hoạt động
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleActivityPageChange(currentActivityPage - 1)}
                          disabled={currentActivityPage === 1}
                          className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Trước
                        </button>
                        
                        <div className="flex space-x-1">
                          {Array.from({ length: totalActivityPages }, (_, i) => i + 1).map((page) => (
                            <button
                              key={page}
                              onClick={() => handleActivityPageChange(page)}
                              className={`px-3 py-1 text-sm rounded-md ${
                                page === currentActivityPage
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                            >
                              {page}
                            </button>
                          ))}
                        </div>
                        
                        <button
                          onClick={() => handleActivityPageChange(currentActivityPage + 1)}
                          disabled={currentActivityPage === totalActivityPages}
                          className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Sau
                        </button>
                      </div>
                    </div>
                  )}
                </div>}
            </div> : null}
          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {canImport && <button className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center space-x-2 hover:bg-green-700 transition-colors" onClick={() => setShowCreateImportModal(true)}>
                <UploadIcon className="h-4 w-4" />
                <span>Nhập hàng</span>
              </button>}
            {canExport && cellData.capacity > 0 && <button className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center space-x-2 hover:bg-red-700 transition-colors" onClick={() => setShowCreateExportModal(true)}>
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
            {canDeleteCell && <button className="px-4 py-2 bg-gray-700 text-white rounded-lg flex items-center space-x-2 hover:bg-gray-800 transition-colors" onClick={() => showConfirm(
                'Xác nhận xóa vị trí',
                `Bạn có chắc chắn muốn xóa sạch vị trí ${cellData.code}? Hành động này sẽ xóa sạch tất cả sản phẩm và chi tiết sản phẩm trong vị trí này. Vị trí sẽ trở thành trống nhưng vẫn giữ nguyên trong sơ đồ kho.`,
                handleDeleteCell
              )}>
                <TrashIcon className="h-4 w-4" />
                <span>Xóa vị trí</span>
              </button>}
            {/* Add Refresh Button */}
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg flex items-center space-x-2 hover:bg-indigo-700 transition-colors" onClick={refreshCell}>
              <RefreshCwIcon className="h-4 w-4" />
              <span>Làm mới</span>
            </button>
          </div>
        </div>
      </div>
      {/* Import Form */}
      {showImportForm && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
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
                    {availableProducts.map((product, index) => (
                      <option key={index} value={product}>{product}</option>
                    ))}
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
                  <div className="flex space-x-2">
                    <select className="flex-1 border border-gray-300 rounded-md px-3 py-2" value={importData.lotNumber} onChange={e => setImportData({
                ...importData,
                lotNumber: e.target.value
                    })} disabled={isLoadingBatches}>
                      <option value="">-- {isLoadingBatches ? 'Đang tải...' : 'Chọn lô hàng có sẵn'} --</option>
                      {availableBatches.map((batch, index) => (
                        <option key={index} value={batch.batchNumber}>
                          {batch.batchNumber} - {batch.productName} (SL: {batch.currentQuantity || batch.quantity})
                        </option>
                      ))}
                    </select>
                    <button 
                      type="button"
                      className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
                      onClick={loadAvailableBatches}
                      disabled={isLoadingBatches}
                    >
                      {isLoadingBatches ? '...' : '🔄'}
                    </button>
                    <button 
                      type="button"
                      className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                      onClick={() => setShowCreateBatchForm(true)}
                    >
                      Tạo lô hàng
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Chọn lô hàng có sẵn hoặc tạo lô hàng mới
                  </p>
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
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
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
                  <span className="font-medium">{cellData.productName || cellData.product}</span>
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
                  <input 
                    type="number" 
                    className="w-full border border-gray-300 rounded-md px-3 py-2" 
                    max={cellData.currentAmount} 
                    min="1"
                    value={exportData.amount} 
                    onChange={e => {
                      const value = parseInt(e.target.value) || 0;
                      setExportData({
                ...exportData,
                        amount: value
                      });
                    }} 
                  />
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
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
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
                    {cellData.productName || cellData.product || 'Không có'}
                  </span>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-gray-600">Số lượng theo hệ thống:</span>
                  <span className="font-medium">
                    {cellData.currentAmount} kg
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng thực tế (kg)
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
                    {inventoryData.discrepancy > 0 ? `+${inventoryData.discrepancy} kg (thừa)` : inventoryData.discrepancy < 0 ? `${inventoryData.discrepancy} kg (thiếu)` : 'Khớp số lượng'}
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
                    Chọn nhân viên
                  </label>
                  {isLoadingStaff ? (
                    <div className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50">
                      <span className="text-gray-500">Đang tải danh sách nhân viên...</span>
                    </div>
                  ) : (
                    <select 
                      className="w-full border border-gray-300 rounded-md px-3 py-2" 
                      value={newStaff.id} 
                      onChange={e => {
                        const selectedStaff = availableStaff.find(staff => staff.id.toString() === e.target.value);
                        setNewStaff({
                          ...newStaff,
                          id: e.target.value,
                          name: selectedStaff ? selectedStaff.fullName || selectedStaff.username : ''
                        });
                      }}
                    >
                      <option value="">-- Chọn nhân viên --</option>
                      {(() => {
                        const currentStaff = Array.isArray(cellData.staffResponsible) ? cellData.staffResponsible : [];
                        const availableStaffFiltered = availableStaff.filter(staff => {
                          // Filter out staff that are already assigned to this cell
                          return !currentStaff.some((assignedStaff: any) => 
                            assignedStaff.name === (staff.fullName || staff.username) || 
                            assignedStaff.id === staff.id.toString()
                          );
                        });
                        
                        if (availableStaffFiltered.length === 0) {
                          return (
                            <option value="" disabled>
                              Tất cả nhân viên đã được gán vào vị trí này
                            </option>
                          );
                        }
                        
                        return availableStaffFiltered.map(staff => (
                        <option key={staff.id} value={staff.id}>
                            {staff.fullName || staff.username} - {staff.role || 'Nhân viên'} ({staff.email})
                        </option>
                        ));
                      })()}
                    </select>
                  )}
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
                <button 
                  className={`px-4 py-2 rounded-md ${
                    (() => {
                      const currentStaff = Array.isArray(cellData.staffResponsible) ? cellData.staffResponsible : [];
                      const availableStaffFiltered = availableStaff.filter(staff => {
                        return !currentStaff.some((assignedStaff: any) => 
                          assignedStaff.name === (staff.fullName || staff.username) || 
                          assignedStaff.id === staff.id.toString()
                        );
                      });
                      return availableStaffFiltered.length === 0;
                    })() 
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                  onClick={handleAddStaff}
                  disabled={(() => {
                    const currentStaff = Array.isArray(cellData.staffResponsible) ? cellData.staffResponsible : [];
                    const availableStaffFiltered = availableStaff.filter(staff => {
                      return !currentStaff.some((assignedStaff: any) => 
                        assignedStaff.name === (staff.fullName || staff.username) || 
                        assignedStaff.id === staff.id.toString()
                      );
                    });
                    return availableStaffFiltered.length === 0;
                  })()}
                >
                  Thêm nhân viên
                </button>
              </div>
            </div>
          </div>
        </div>}
      
      {/* Create Batch Form - Sử dụng form chung từ ProductBatchManagement */}
      {showCreateBatchForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="bg-blue-600 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                Tạo lô hàng mới
              </h2>
              <button 
                onClick={() => setShowCreateBatchForm(false)} 
                className="text-white hover:text-gray-200"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              {/* Import form từ ProductBatchManagement */}
              <CreateBatchForm 
                onClose={() => setShowCreateBatchForm(false)}
                onSuccess={() => {
                  setShowCreateBatchForm(false);
                  loadAvailableBatches(); // Refresh danh sách lô hàng
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Create Import Order Modal */}
      {showCreateImportModal && (
        <CreateImportOrderForm
          onClose={() => setShowCreateImportModal(false)}
          onSuccess={() => {
            setShowCreateImportModal(false);
            // Refresh cell data immediately
            refreshCellData();
            // Force refresh of warehouse management page with delay
            setTimeout(() => {
              window.dispatchEvent(new CustomEvent('warehouseDataUpdated'));
            }, 500);
          }}
          preSelectedWarehouseId={cellData.warehouseId}
          preSelectedWarehouseCellId={cellData.id}
        />
      )}

      {/* Create Export Order Modal */}
      {showCreateExportModal && (
        <CreateExportOrderForm
          onClose={() => setShowCreateExportModal(false)}
          onSuccess={() => {
            setShowCreateExportModal(false);
            // Refresh cell data immediately
            refreshCellData();
            // Force refresh of warehouse management page with delay
            setTimeout(() => {
              window.dispatchEvent(new CustomEvent('warehouseDataUpdated'));
            }, 500);
          }}
          preSelectedWarehouseId={cellData.warehouseId}
          preSelectedWarehouseCellId={cellData.id}
        />
      )}

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirm}
        title={confirmTitle}
        message={confirmMessage}
        confirmText="Xác nhận"
        cancelText="Hủy"
        type="danger"
      />

    </div>;
};
export default WarehouseCellDetails;