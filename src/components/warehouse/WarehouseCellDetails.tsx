import React, { useCallback, useEffect, useState } from 'react';
import { XIcon, CheckIcon, EditIcon, UploadIcon, DownloadIcon, WrenchIcon, ClipboardListIcon, ChevronDownIcon, ChevronUpIcon, ClockIcon, UserIcon, TrashIcon, SaveIcon, RefreshCwIcon, AlertCircleIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { useNotification } from '../modals/NotificationSystem';
import CreateBatchForm from './CreateBatchForm';
import CreateImportOrderForm from './CreateImportOrderForm';
import CreateExportOrderForm from './CreateExportOrderForm';
import ConfirmModal from '../common/ConfirmModal';
import { warehouseCellService, UpdateCellRequest } from '../../services/WarehouseCellService';
import { apiService } from '../../services/ApiService';
import { useUser } from '../../context/UserContext';
import { toast } from 'sonner';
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
  const { currentUser } = useUser();

  // Helper function to check if cell is empty (negative ID)
  const isEmptyCell = (cellId: number) => {
    return cellId < 0;
  };
  const [isEditing, setIsEditing] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    environment: true,
    product: true,
    staff: true,
    activity: true
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  // Create a local copy of cell data that we can modify
  const [cellData, setCellData] = useState({
    ...cell
  });
  
  // State for all products in this cell
  const [cellProducts, setCellProducts] = useState<any[]>([]);
  
  // Debug effect to track cellProducts changes - DISABLED
  // useEffect(() => {
  //   console.log('🔄 cellProducts state changed:', cellProducts, 'Length:', cellProducts?.length);
  // }, [cellProducts]);
  // Update local state when cell prop changes
  useEffect(() => {
    // Don't set cellData immediately - wait for API response
    // setCellData({
    //   ...cell
    // });
    
    // Force refresh data when component mounts or cell changes
    if (cell.id) {
      // console.log('🚀 Component mounted, forcing refresh for cell:', cell.id);
      refreshCellData();
    }
  }, [cell.id, cell.warehouseId]);

  // Debug effect to track cellData changes - DISABLED
  // useEffect(() => {
  //   console.log('🔄 cellData changed:', {
  //     temperature: cellData.temperature,
  //     humidity: cellData.humidity,
  //     ventilation: cellData.ventilation,
  //     sensorStatus: cellData.sensorStatus,
  //     electronicScale: cellData.electronicScale,
  //     dimensions: cellData.dimensions
  //   });
  // }, [cellData.temperature, cellData.humidity, cellData.ventilation, cellData.sensorStatus, cellData.electronicScale, cellData.dimensions]);


  // Load cell products when component mounts or cell changes
  useEffect(() => {
    const loadCellProducts = async () => {
      try {
        // console.log('🔄 Loading cell products on mount for cell:', cell.id);
        
        // Check if this is an empty cell (negative ID)
        if (isEmptyCell(cell.id)) {
          console.log('Empty cell detected, skipping cell products load');
          setCellProducts([]);
          return;
        }
        
        const warehouseId = cell.warehouseId || cellData.warehouseId;
        if (!warehouseId) {
          console.warn('No warehouseId found for cell:', cell);
          return;
        }
        
        // Get all products in this cell from WarehouseCellProducts
        // console.log('🔍 Loading products for cell:', cell.id);
        try {
          const cellProductsResponse = await apiService.get(`/importorders/cell-products/${cell.id}`) as any[];
          // console.log('📦 Cell products response on mount:', cellProductsResponse);
          // console.log('📦 Cell products length on mount:', cellProductsResponse?.length);
          
          if (cellProductsResponse && cellProductsResponse.length > 0) {
            // console.log('✅ Using data from WarehouseCellProducts on mount');
            // console.log('🔄 Setting cellProducts to:', cellProductsResponse);
            setCellProducts(cellProductsResponse);
          } else {
            // console.log('⚠️ No data in WarehouseCellProducts on mount, using fallback...');
            // Fallback: get from ImportOrderDetails
            const importOrdersResponse = await apiService.get(`/importorders?warehouseId=${warehouseId}`) as any;
            // console.log('📋 All import orders on mount:', importOrdersResponse);
            
            // Check if response is an array or has data property
            const orders = Array.isArray(importOrdersResponse) ? importOrdersResponse : (importOrdersResponse?.data || []);
            // console.log('📋 Orders array on mount:', orders);
            
            const cellProductsFromDetails = orders
              .filter((order: any) => order.orderType === 'Import')
              .flatMap((order: any) => {
                // console.log('📦 Processing order on mount:', order.orderNumber, 'with details:', order.importOrderDetails);
                return order.importOrderDetails?.filter((detail: any) => detail.warehouseCellId === cell.id) || [];
              })
              .map((detail: any) => ({
                id: detail.id,
                productName: detail.productName,
                quantity: detail.quantity,
                unit: detail.unit || 'kg',
                totalPrice: detail.totalPrice,
                batchNumber: detail.batchNumber,
                productionDate: detail.productionDate,
                expiryDate: detail.expiryDate,
                supplier: detail.supplier,
                orderNumber: detail.orderNumber,
                orderDate: detail.orderDate
              }));
            
            // console.log('📦 Cell products from ImportOrderDetails on mount:', cellProductsFromDetails);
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
      // console.log('🚀 refreshCellData called for cell:', cell.id);
      setIsLoading(true);
      
      // Check if this is an empty cell (negative ID)
      if (isEmptyCell(cell.id)) {
        console.log('Empty cell detected, skipping API calls');
        setIsLoading(false);
        return;
      }
      
      const warehouseId = cell.warehouseId || cellData.warehouseId;
      if (!warehouseId) {
        console.warn('No warehouseId found for cell:', cell);
        return;
      }
      
      // console.log('🔄 Refreshing cell data from API...');
      
      // Get cell basic info from proper endpoint with cache busting
      const timestamp = new Date().getTime();
      const cellResponse = await apiService.get(`/warehouses/${warehouseId}/cells/${cell.id}?t=${timestamp}`) as any;
      const updatedCell = cellResponse;
      
      // Debug: Log environment data from API - DISABLED
      // console.log('🔍 Environment data from API:', {
      //   temperature: updatedCell.temperature,
      //   humidity: updatedCell.humidity,
      //   ventilation: updatedCell.ventilation,
      //   sensorStatus: updatedCell.sensorStatus,
      //   electronicScale: updatedCell.electronicScale,
      //   dimensions: updatedCell.dimensions
      // });
      
      // Get all products in this cell from WarehouseCellProducts
      // console.log('🔍 Loading products for cell:', cell.id);
      let loadedCellProducts: any[] = [];
      
      try {
        const cellProductsResponse = await apiService.get(`/importorders/cell-products/${cell.id}`) as any[];
        // console.log('📦 Cell products response:', cellProductsResponse);
        // console.log('📦 Cell products length:', cellProductsResponse?.length);
        
        if (cellProductsResponse && cellProductsResponse.length > 0) {
          // console.log('✅ Using data from WarehouseCellProducts');
          // console.log('🔄 Setting cellProducts to:', cellProductsResponse);
          
          // Debug first product details
          // if (cellProductsResponse[0]) {
          //   console.log('🔍 First product details:', {
          //     id: cellProductsResponse[0].id,
          //     productId: cellProductsResponse[0].productId,
          //     productName: cellProductsResponse[0].productName,
          //     quantity: cellProductsResponse[0].quantity,
          //     batchNumber: cellProductsResponse[0].batchNumber,
          //     productionDate: cellProductsResponse[0].productionDate,
          //     expiryDate: cellProductsResponse[0].expiryDate,
          //     supplier: cellProductsResponse[0].supplier,
          //     orderNumber: cellProductsResponse[0].orderNumber,
          //     orderDate: cellProductsResponse[0].orderDate
          //   });
          // }
          
          loadedCellProducts = cellProductsResponse;
          setCellProducts(cellProductsResponse);
        } else {
          // console.log('⚠️ No data in WarehouseCellProducts, using fallback...');
          // Fallback: get from ImportOrderDetails
          const importOrdersResponse = await apiService.get(`/importorders?warehouseId=${warehouseId}`) as any;
          // console.log('📋 All import orders:', importOrdersResponse);
          
          // Check if response is an array or has data property
          const orders = Array.isArray(importOrdersResponse) ? importOrdersResponse : (importOrdersResponse?.data || []);
          // console.log('📋 Orders array:', orders);
          
          const cellProductsFromDetails = orders
            .filter((order: any) => order.orderType === 'Import')
            .flatMap((order: any) => {
              // console.log('📦 Processing order:', order.orderNumber, 'with details:', order.importOrderDetails);
              return order.importOrderDetails?.filter((detail: any) => detail.warehouseCellId === cell.id) || [];
            })
            .map((detail: any) => ({
              id: detail.id,
              productName: detail.productName,
              quantity: detail.quantity,
              unit: detail.unit || 'kg',
              totalPrice: detail.totalPrice,
              batchNumber: detail.batchNumber,
              productionDate: detail.productionDate,
              expiryDate: detail.expiryDate,
              supplier: detail.supplier,
              orderNumber: detail.orderNumber,
              orderDate: detail.orderDate
            }));
          
          // console.log('📦 Cell products from ImportOrderDetails:', cellProductsFromDetails);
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
        
        // console.log('🔄 Refreshing cell data:', {
        //   cellId: cell.id,
        //   updatedCell,
        //   isEmpty,
        //   currentAmount: updatedCell.currentAmount,
        //   productName: updatedCell.productName,
        //   loadedCellProducts: loadedCellProducts
        // });
        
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
          // Environment fields - use updatedCell values first, then fallback to cellData
          temperature: updatedCell.temperature || cellData.temperature,
          humidity: updatedCell.humidity || cellData.humidity,
          ventilation: updatedCell.ventilation || cellData.ventilation,
          sensorStatus: updatedCell.sensorStatus || cellData.sensorStatus,
          electronicScale: updatedCell.electronicScale || cellData.electronicScale,
          dimensions: updatedCell.dimensions || cellData.dimensions,
          staffResponsible: updatedCell.staffResponsible || cellData.staffResponsible,
          activities: updatedCell.activities || cellData.activities || []
        };
        
        setCellData(newCellData);
        
        // Force re-render by updating refresh key
        setRefreshKey(prev => prev + 1);
        
        // Debug: Log updated cell data
        // console.log('✅ Cell data refreshed:', {
        //   temperature: newCellData.temperature,
        //   humidity: newCellData.humidity,
        //   ventilation: newCellData.ventilation,
        //   sensorStatus: newCellData.sensorStatus,
        //   electronicScale: newCellData.electronicScale,
        //   dimensions: newCellData.dimensions
        // });
        
        // Update formData with new values from API
        setFormData({
          dimensions: newCellData.dimensions || '',
          maxCapacity: newCellData.maxCapacity || 1000,
          temperature: newCellData.temperature || '',
          humidity: newCellData.humidity || '',
          ventilation: newCellData.ventilation || '',
          sensorStatus: newCellData.sensorStatus || '',
          electronicScale: newCellData.electronicScale || ''
        });
        
        // Force re-render by updating cellData again after a short delay
        setTimeout(() => {
          setCellData((prevData: any) => {
            const updatedData = {
              ...prevData,
              ...newCellData,
              // Force update timestamp to trigger re-render
              lastUpdated: new Date().toISOString()
            };
            console.log('🔄 Force updating cellData:', {
              temperature: updatedData.temperature,
              humidity: updatedData.humidity,
              ventilation: updatedData.ventilation,
              sensorStatus: updatedData.sensorStatus,
              electronicScale: updatedData.electronicScale,
              dimensions: updatedData.dimensions
            });
            return updatedData;
          });
        }, 100);
        
        // console.log('🔄 FormData updated with new values:', {
        //   temperature: newCellData.temperature || '',
        //   humidity: newCellData.humidity || '',
        //   ventilation: newCellData.ventilation || '',
        //   sensorStatus: newCellData.sensorStatus || '',
        //   electronicScale: newCellData.electronicScale || '',
        //   dimensions: newCellData.dimensions || ''
        // });
        
        // Update parent component
        if (onCellUpdate) {
          onCellUpdate(newCellData);
        }
      }
    } catch (error) {
      console.error('Error refreshing cell data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [cell.id, cell.warehouseId, cellData.warehouseId, onCellUpdate]);

  // Remove realtime listener to avoid conflicts
  
  // Force re-render when staff data changes
  useEffect(() => {
    // Staff data changed, forcing re-render
  }, [cellData.staffResponsible]);

  // Helper function to format date for input fields - REMOVED (not used anymore)
  // Form state for editing - ONLY size, capacity and environment
  const [formData, setFormData] = useState({
    dimensions: cellData.dimensions || '',
    maxCapacity: cellData.maxCapacity || 1000,
    temperature: cellData.temperature || '',
    humidity: cellData.humidity || '',
    ventilation: cellData.ventilation || '',
    sensorStatus: cellData.sensorStatus || '',
    electronicScale: cellData.electronicScale || ''
  });
  // Update form data when cell data changes - ONLY size, capacity and environment
  useEffect(() => {
    setFormData({
      dimensions: cellData.dimensions || '',
      maxCapacity: cellData.maxCapacity || 1000,
      temperature: cellData.temperature || '',
      humidity: cellData.humidity || '',
      ventilation: cellData.ventilation || '',
      sensorStatus: cellData.sensorStatus || '',
      electronicScale: cellData.electronicScale || ''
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
    productId: 0,
    amount: 0,
    lotNumber: '',
    productionDate: '',
    expiryDate: '',
    supplier: '',
    unitPrice: 0,
    productBatchId: 0
  });
  
  // Available products and batches for import
  const [availableProducts, setAvailableProducts] = useState<Array<{id: number, name: string}>>([]);
  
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
    title: '',
    description: '',
    maintenanceType: 'regular',
    priority: 'medium',
    assignedTo: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    estimatedDuration: '',
    notes: ''
  });
  // Inventory form data
  const [inventoryData, setInventoryData] = useState({
    checkNumber: '',
    description: '',
    checkDate: new Date().toISOString().split('T')[0],
    notes: '',
    items: []
  });

  // Auto-generate check number
  const generateCheckNumber = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const time = now.getTime().toString().slice(-4);
    return `KK${year}${month}${day}${time}`;
  };

  // Initialize form with auto-generated check number
  useEffect(() => {
    if (showInventoryForm && !inventoryData.checkNumber) {
      setInventoryData(prev => ({
        ...prev,
        checkNumber: generateCheckNumber()
      }));
    }
  }, [showInventoryForm]);

  // Employees for dropdowns
  const [employees, setEmployees] = useState<any[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  // Maintenance management
  const [maintenanceRequests, setMaintenanceRequests] = useState<any[]>([]);
  const [activeMaintenance, setActiveMaintenance] = useState<any>(null);
  const [showMaintenanceHistory, setShowMaintenanceHistory] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [progressData, setProgressData] = useState({
    progress: 0,
    notes: ''
  });

  // Load employees on mount
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setLoadingEmployees(true);
        const response = await apiService.get('/employees') as any;
        if (Array.isArray(response)) {
          setEmployees(response);
        } else if (response.success && Array.isArray(response.data)) {
          setEmployees(response.data);
        } else {
          setEmployees([]);
        }
      } catch (error) {
        console.error('Error loading employees:', error);
        toast.error('❌ Lỗi khi tải danh sách nhân viên', {
          description: 'Vui lòng thử lại sau',
          duration: 4000,
        });
      } finally {
        setLoadingEmployees(false);
      }
    };
    loadEmployees();
  }, []);

  // Load maintenance requests for this cell
  useEffect(() => {
    const loadMaintenanceRequests = async () => {
      try {
        const response = await apiService.get(`/maintenance/cell/${cell.id}`) as any;
        if (response.success) {
          setMaintenanceRequests(response.data);
          // Find active maintenance (in_progress or pending)
          const active = response.data.find((req: any) => 
            req.status === 'in_progress' || req.status === 'pending'
          );
          setActiveMaintenance(active);
        }
      } catch (error) {
        console.error('Error loading maintenance requests:', error);
      }
    };
    loadMaintenanceRequests();
  }, [cell.id]);

  // Listen for maintenance updates
  useEffect(() => {
    const handleMaintenanceUpdate = () => {
      const loadMaintenanceRequests = async () => {
        try {
          const response = await apiService.get(`/maintenance/cell/${cell.id}`) as any;
          if (response.success) {
            setMaintenanceRequests(response.data);
            // Find active maintenance (in_progress or pending)
            const active = response.data.find((req: any) => 
              req.status === 'in_progress' || req.status === 'pending'
            );
            setActiveMaintenance(active);
          }
        } catch (error) {
          console.error('Error loading maintenance requests:', error);
        }
      };
      loadMaintenanceRequests();
    };

    window.addEventListener('maintenanceUpdated', handleMaintenanceUpdate);
    return () => {
      window.removeEventListener('maintenanceUpdated', handleMaintenanceUpdate);
    };
  }, [cell.id]);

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
  // Handle save form data - ONLY size, capacity and environment
  const handleSaveEdit = async () => {
    try {
      // Validate environment data before sending
      const environmentData = {
        temperature: formData.temperature,
        humidity: formData.humidity,
        ventilation: formData.ventilation,
        sensorStatus: formData.sensorStatus,
        electronicScale: formData.electronicScale,
        dimensions: formData.dimensions
      };

      const validation = warehouseCellService.validateEnvironmentData(environmentData);
      if (!validation.isValid) {
        showNotification({
          message: `Lỗi validation: ${validation.errors.join(', ')}`,
          type: 'error',
          duration: 5000
        });
        return;
      }

      const updateData: UpdateCellRequest = {
        MaxCapacity: parseInt(formData.maxCapacity.toString()),
        Temperature: formData.temperature?.trim() || null,
        Humidity: formData.humidity?.trim() || null,
        Ventilation: formData.ventilation?.trim() || null,
        SensorStatus: formData.sensorStatus?.trim() || null,
        ElectronicScale: formData.electronicScale?.trim() || null,
        Dimensions: formData.dimensions?.trim() || null,
        Notes: `Cập nhật thông tin môi trường: Kích thước: ${formData.dimensions}, Nhiệt độ: ${formData.temperature}, Độ ẩm: ${formData.humidity}`
      };

      // Debug: Log request data - DISABLED
      // console.log('🔍 Sending update request:', {
      //   warehouseId: cell.warehouseId,
      //   cellId: cell.id,
      //   updateData
      // });
      
      // Debug: Log environment fields specifically - DISABLED
      // console.log('🌡️ Environment fields being sent:', {
      //   Temperature: updateData.Temperature,
      //   Humidity: updateData.Humidity,
      //   Ventilation: updateData.Ventilation,
      //   SensorStatus: updateData.SensorStatus,
      //   ElectronicScale: updateData.ElectronicScale,
      //   Dimensions: updateData.Dimensions
      // });

      const response = await warehouseCellService.updateCell(cell.warehouseId, cell.id, updateData);
      
      // Clear any cached data and force refresh
      setRefreshKey(prev => prev + 1);
      
      // Reload data from API to get the latest data
      await refreshCellData();
      
      setIsEditing(false);
      
      // Show success message with details
      const environmentChanges = (response as any).environmentChanges || 0;
      showNotification({
        message: `Thông tin đã được cập nhật thành công! ${environmentChanges > 0 ? `(${environmentChanges} thay đổi môi trường)` : ''}`,
        type: 'success',
        duration: 3000
      });
    } catch (error: any) {
      console.error('Error updating cell:', error);
      
      // Show specific error message
      const errorMessage = error.response?.data?.message || error.message || 'Có lỗi xảy ra khi cập nhật thông tin!';
      showNotification({
        message: errorMessage,
        type: 'error',
        duration: 5000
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
        productId: importData.productId,
        productName: importData.product,
        amount: importData.amount,
        batchNumber: importData.lotNumber,
        productionDate: importData.productionDate,
        expiryDate: importData.expiryDate,
        supplier: importData.supplier,
        unitPrice: importData.unitPrice,
        productBatchId: importData.productBatchId || undefined,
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
        productId: 0,
        amount: 0,
        lotNumber: '',
        productionDate: '',
        expiryDate: '',
        supplier: '',
        unitPrice: 0,
        productBatchId: 0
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
      // Validate form data
      if (!maintenanceData.title || !maintenanceData.assignedTo) {
        toast.error('❌ Vui lòng nhập đầy đủ thông tin bảo trì!', {
          description: 'Tiêu đề và nhân viên phụ trách là bắt buộc',
          duration: 4000,
        });
        return;
      }

      // Ensure scheduledDate is in UTC format
      const scheduledDate = new Date(maintenanceData.scheduledDate + 'T00:00:00.000Z');
      
      const requestData = {
        title: maintenanceData.title,
        description: maintenanceData.description,
        location: `Vị trí ${cellData.code}`,
        maintenanceType: maintenanceData.maintenanceType,
        priority: maintenanceData.priority,
        assignedTo: maintenanceData.assignedTo,
        scheduledDate: scheduledDate.toISOString(),
        estimatedDuration: maintenanceData.estimatedDuration,
        notes: maintenanceData.notes,
        warehouseId: cell.warehouseId,
        warehouseCellId: cell.id,
        createdBy: currentUser?.username || 'System'
      };

      // Debug logs removed for cleaner console

      const response = await apiService.post('/maintenance', requestData) as any;
      
      if (response.message) {
        setShowMaintenanceForm(false);
        toast.success('✅ Yêu cầu bảo trì đã được tạo thành công!', {
          description: `Vị trí ${cellData.code} - ${maintenanceData.title}`,
          duration: 4000,
        });

        // Reset maintenance form
        setMaintenanceData({
          title: '',
          description: '',
          maintenanceType: 'regular',
          priority: 'medium',
          assignedTo: '',
          scheduledDate: new Date().toISOString().split('T')[0],
          estimatedDuration: '',
          notes: ''
        });

        // Reload maintenance requests to update active maintenance
        const maintenanceResponse = await apiService.get(`/maintenance/cell/${cell.id}`) as any;
        if (maintenanceResponse.success) {
          setMaintenanceRequests(maintenanceResponse.data);
          const active = maintenanceResponse.data.find((req: any) => 
            req.status === 'in_progress' || req.status === 'pending'
          );
          setActiveMaintenance(active);
          
          // Dispatch custom event for realtime update across components
          if (active) {
            window.dispatchEvent(new CustomEvent('maintenanceUpdated', {
              detail: { 
                cellId: cell.id, 
                maintenanceData: active 
              }
            }));
          }
        }

        // Reload cell data to refresh activities
        await refreshCellData();
      }

    } catch (error) {
      console.error('Error creating maintenance request:', error);
      toast.error('❌ Có lỗi xảy ra khi tạo yêu cầu bảo trì!', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    }
  };
  // Handle maintenance progress update
  const handleUpdateProgress = async () => {
    if (!activeMaintenance) return;
    
    try {
      const response = await apiService.put(`/maintenance/${activeMaintenance.id}/progress`, {
        progress: progressData.progress,
        notes: progressData.notes,
        updatedBy: currentUser?.username || 'System'
      }) as any;

      if (response.success) {
        toast.success('✅ Cập nhật tiến độ thành công!', {
          description: `Tiến độ: ${progressData.progress}%`,
          duration: 4000,
        });
        
        // Update activeMaintenance state immediately for realtime UI
        const updatedMaintenance = {
          ...activeMaintenance,
          progress: progressData.progress,
          status: progressData.progress >= 100 ? 'completed' : 
                  progressData.progress > 0 ? 'in_progress' : 'pending',
          updatedAt: new Date().toISOString()
        };
        
        setActiveMaintenance(updatedMaintenance);
        
        // Update maintenanceRequests array immediately
        setMaintenanceRequests(prev => 
          prev.map(req => 
            req.id === activeMaintenance.id 
              ? updatedMaintenance
              : req
          )
        );
        
        // Dispatch custom event for realtime update across components
        window.dispatchEvent(new CustomEvent('maintenanceUpdated', {
          detail: { 
            cellId: cell.id, 
            maintenanceData: updatedMaintenance 
          }
        }));
        
        setShowProgressModal(false);
        setProgressData({ progress: 0, notes: '' });
        
        // Reload maintenance requests to ensure data consistency
        const maintenanceResponse = await apiService.get(`/maintenance/cell/${cell.id}`) as any;
        if (maintenanceResponse.success) {
          setMaintenanceRequests(maintenanceResponse.data);
          const active = maintenanceResponse.data.find((req: any) => 
            req.status === 'in_progress' || req.status === 'pending'
          );
          setActiveMaintenance(active);
        }
        
        // Refresh cell data to update activities
        await refreshCellData();
      }
    } catch (error) {
      console.error('Error updating progress:', error);
      toast.error('❌ Có lỗi xảy ra khi cập nhật tiến độ!', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    }
  };

  // Handle complete maintenance
  const handleCompleteMaintenance = async () => {
    if (!activeMaintenance) return;
    
    try {
      const response = await apiService.put(`/maintenance/${activeMaintenance.id}/complete`, {
        notes: progressData.notes,
        completedBy: currentUser?.username || 'System'
      }) as any;

      if (response.success) {
        toast.success('✅ Hoàn thành bảo trì thành công!', {
          description: `Yêu cầu: ${activeMaintenance.title}`,
          duration: 4000,
        });
        
        // Update activeMaintenance state immediately for realtime UI
        const completedMaintenance = {
          ...activeMaintenance,
          progress: 100,
          status: 'completed',
          completedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        setActiveMaintenance(completedMaintenance);
        
        // Update maintenanceRequests array immediately
        setMaintenanceRequests(prev => 
          prev.map(req => 
            req.id === activeMaintenance.id 
              ? completedMaintenance
              : req
          )
        );
        
        // Dispatch custom event for realtime update across components
        window.dispatchEvent(new CustomEvent('maintenanceUpdated', {
          detail: { 
            cellId: cell.id, 
            maintenanceData: completedMaintenance 
          }
        }));
        
        setShowProgressModal(false);
        setProgressData({ progress: 0, notes: '' });
        
        // Reload maintenance requests to ensure data consistency
        const maintenanceResponse = await apiService.get(`/maintenance/cell/${cell.id}`) as any;
        if (maintenanceResponse.success) {
          setMaintenanceRequests(maintenanceResponse.data);
          // No active maintenance after completion
          setActiveMaintenance(null);
        }
        
        // Refresh cell data to update activities
        await refreshCellData();
      }
    } catch (error) {
      console.error('Error completing maintenance:', error);
      toast.error('❌ Có lỗi xảy ra khi hoàn thành bảo trì!', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    }
  };

  // Handle inventory check
  const handleInventoryCheck = async () => {
    try {
      // Validate form data
      if (!inventoryData.checkNumber || !inventoryData.description) {
        toast.error('❌ Vui lòng nhập đầy đủ thông tin kiểm kê!', {
          description: 'Số phiếu kiểm kê và mô tả là bắt buộc',
          duration: 4000,
        });
        return;
      }

      // Check if there are products to check
      if (!cellProducts || cellProducts.length === 0) {
        toast.error('❌ Không có sản phẩm để kiểm kê!', {
          description: 'Vị trí này hiện đang trống',
          duration: 4000,
        });
        return;
      }

      // Generate check items for products in this cell
      const checkItems = cellProducts.map(product => ({
        productId: product.productId || product.id,
        warehouseCellId: cell.id,
        productCode: product.productCode || product.batchNumber || '',
        productName: product.productName || '',
        location: cellData.code,
        systemQuantity: product.quantity || 0,
        actualQuantity: product.quantity || 0, // For now, use system quantity as actual
        notes: '',
        createdBy: currentUser?.username || 'System'
      }));

      const requestData = {
        checkNumber: inventoryData.checkNumber,
        description: inventoryData.description,
        checkDate: inventoryData.checkDate,
        notes: inventoryData.notes,
        warehouseId: cell.warehouseId,
        items: checkItems,
        createdBy: currentUser?.username || 'System'
      };

      const response = await apiService.post('/inventorycheck', requestData) as any;
      
      if (response.success || response.message) {
        setShowInventoryForm(false);
        toast.success('✅ Phiếu kiểm kê đã được tạo thành công!', {
          description: `Số phiếu: ${inventoryData.checkNumber} - Vị trí ${cellData.code}`,
          duration: 4000,
        });
      
        // Reset inventory form
        setInventoryData({
          checkNumber: '',
          description: '',
          checkDate: new Date().toISOString().split('T')[0],
          notes: '',
          items: []
        });

        // Refresh cell data to update activities
        await refreshCellData();
      } else {
        throw new Error(response.message || 'Unknown error');
      }

    } catch (error) {
      console.error('Error creating inventory check:', error);
      toast.error('❌ Có lỗi xảy ra khi tạo phiếu kiểm kê!', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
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
      // Debug logs removed for cleaner console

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
        
      // Debug logs removed for cleaner console
      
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
        // Debug logs removed for cleaner console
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
          // Debug logs removed for cleaner console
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
        dimensions: cellData.dimensions || '',
        maxCapacity: cellData.maxCapacity || 1000,
        temperature: cellData.temperature || '',
        humidity: cellData.humidity || '',
        ventilation: cellData.ventilation || '',
        sensorStatus: cellData.sensorStatus || '',
        electronicScale: cellData.electronicScale || ''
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
            user: activity.User || activity.UserName || activity.user || activity.userName || 'Hệ thống',
            time: activity.Timestamp || activity.timestamp || activity.time,
            completed: activity.Status === 'Completed' || activity.status === 'Completed' || activity.completed !== false,
            type: activity.Type || activity.ActivityType || activity.type || activity.ActivityType || 'Unknown',
            productName: activity.ProductName || activity.productName,
            quantity: activity.Quantity || activity.quantity,
            unit: activity.Unit || activity.unit
          }));
          
          // Debug logs removed for cleaner console
          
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
          // console.log('🔄 No activities found for cell:', cell.id);
          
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
      
      // console.log('🔄 Using mock activities due to error:', error);
      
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
        dimensions: cellData.dimensions || '',
        maxCapacity: cellData.maxCapacity || 1000,
        temperature: cellData.temperature || '',
        humidity: cellData.humidity || '',
        ventilation: cellData.ventilation || '',
        sensorStatus: cellData.sensorStatus || '',
        electronicScale: cellData.electronicScale || ''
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
        productId: 0,
        amount: 0,
        lotNumber: '',
        productionDate: '',
        expiryDate: '',
        supplier: '',
        unitPrice: 0,
        productBatchId: 0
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
      const response = await apiService.get('/employees') as any;
      
      if (Array.isArray(response)) {
        setAvailableStaff(response);
      } else if (response.success && Array.isArray(response.data)) {
        setAvailableStaff(response.data);
      } else {
        console.error('Failed to load staff:', response);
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
      const { apiService } = await import('../../services/ApiService');
      const response = await apiService.get('/productlist') as any;
      if (response.success && response.data) {
        const products = response.data.map((product: any) => ({
          id: product.id,
          name: product.productName
        }));
        setAvailableProducts(products);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      // Fallback to empty list if API fails
      setAvailableProducts([]);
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
  // Show loading state while fetching data
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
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
          <div className="flex items-center justify-center p-8">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-2 text-gray-600">Đang tải dữ liệu...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div key={refreshKey} className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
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
            {canEdit && !isEditing && (
              <button onClick={() => setIsEditing(true)} className="flex items-center space-x-1 text-indigo-600 hover:text-indigo-800">
                <EditIcon className="h-4 w-4" />
                <span>Chỉnh sửa</span>
              </button>
            )}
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
                  {isEditing ? <input type="text" name="dimensions" className="border border-gray-300 rounded px-2 py-1 text-sm w-32 text-right" value={formData.dimensions} onChange={handleInputChange} placeholder="VD: 2.5m x 3m" /> : <span className="font-medium">{cellData.dimensions || 'Chưa có thông tin'}</span>}
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sức chứa:</span>
                  {isEditing ? <input type="number" name="maxCapacity" className="border border-gray-300 rounded px-2 py-1 text-sm w-32 text-right" value={formData.maxCapacity} onChange={handleInputChange} min="1" /> : <span className="font-medium">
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
                    {isEditing ? <input type="text" name="temperature" className="border border-gray-300 rounded px-2 py-1 text-sm w-20 text-right" value={formData.temperature} onChange={handleInputChange} placeholder="26°C" /> : <span className="font-medium flex items-center">
                      {(() => {
                        // console.log('🌡️ Rendering temperature:', cellData.temperature);
                        return cellData.temperature || 'Chưa có thông tin';
                      })()}
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Độ ẩm:</span>
                    {isEditing ? <input type="text" name="humidity" className="border border-gray-300 rounded px-2 py-1 text-sm w-20 text-right" value={formData.humidity} onChange={handleInputChange} placeholder="53%" /> : <span className="font-medium flex items-center">
                      {cellData.humidity || 'Chưa có thông tin'}
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Thông gió:</span>
                    {isEditing ? <input type="text" name="ventilation" className="border border-gray-300 rounded px-2 py-1 text-sm w-24 text-right" value={formData.ventilation} onChange={handleInputChange} placeholder="Hoạt động" /> : <span className="font-medium flex items-center">
                      {cellData.ventilation || 'Chưa có thông tin'}
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cảm biến:</span>
                    {isEditing ? <input type="text" name="sensorStatus" className="border border-gray-300 rounded px-2 py-1 text-sm w-24 text-right" value={formData.sensorStatus} onChange={handleInputChange} placeholder="Bình thường" /> : <span className="font-medium flex items-center">
                      {cellData.sensorStatus || 'Chưa có thông tin'}
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cân điện tử:</span>
                    {isEditing ? <input type="text" name="electronicScale" className="border border-gray-300 rounded px-2 py-1 text-sm w-24 text-right" value={formData.electronicScale} onChange={handleInputChange} placeholder="Kết nối" /> : <span className="font-medium flex items-center">
                      {cellData.electronicScale || 'Chưa có thông tin'}
                      <CheckIcon className="h-4 w-4 text-green-500 ml-1" />
                    </span>}
                  </div>
                </div>}
            </div>
          </div>
          {/* Product Details - Hidden when editing */}
          {!isEditing && <div className="mt-4 bg-gray-50 rounded-lg p-4">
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
                      <h4 className="font-medium text-lg">
                        {cellProducts && cellProducts.length > 0 && cellProducts[0].productName 
                          ? cellProducts[0].productName
                          : (cellData.product || 'Chưa có sản phẩm')}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
                        <div>
                          <p className="text-sm text-gray-600">Số lượng:</p>
                          <p className="font-medium">
                            {cellData.currentAmount}/{cellData.maxCapacity}{' '}
                            kg
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Dung tích:</p>
                          <p className="font-medium">
                            {Math.round((cellData.currentAmount / cellData.maxCapacity) * 100)}%
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Lô sản xuất:</p>
                          <p className="font-medium">
                            {cellProducts && cellProducts.length > 0 
                              ? cellProducts[0].batchNumber || 'Chưa có thông tin'
                              : (cellData.lotNumber || 'Chưa có thông tin')}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">
                            Ngày sản xuất:
                          </p>
                          <p className="font-medium">
                            {(() => {
                              if (cellProducts && cellProducts.length > 0) {
                                const firstProduct = cellProducts[0];
                                if (firstProduct.productionDate) {
                                  return new Date(firstProduct.productionDate).toLocaleDateString('vi-VN');
                                }
                              }
                              return cellData.productionDate || 'Chưa có thông tin';
                            })()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Hạn sử dụng:</p>
                          <p className="font-medium">
                            {(() => {
                              if (cellProducts && cellProducts.length > 0) {
                                const firstProduct = cellProducts[0];
                                if (firstProduct.expiryDate) {
                                  return new Date(firstProduct.expiryDate).toLocaleDateString('vi-VN');
                                }
                              }
                              return cellData.expiryDate || 'Chưa có thông tin';
                            })()}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Nhà cung cấp:</p>
                          <p className="font-medium">
                            {(() => {
                              if (cellProducts && cellProducts.length > 0) {
                                const firstProduct = cellProducts[0];
                                if (firstProduct.supplier) {
                                  return firstProduct.supplier;
                                }
                              }
                              return cellData.supplier || 'Chưa có thông tin';
                            })()}
                          </p>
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
                                    {product.unitPrice && product.unitPrice > 0 ? 
                                      product.unitPrice.toLocaleString() + 'đ/kg' :
                                      (product.totalPrice && product.quantity && product.quantity > 0 ? 
                                        (product.totalPrice / product.quantity).toLocaleString() + 'đ/kg' : 
                                        '0đ/kg')
                                    }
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
                      
                      {/* Action buttons when product exists but is empty - Only show when NOT under maintenance */}
                      {!activeMaintenance && ((cellProducts && cellProducts.length > 0 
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
                    {!activeMaintenance && canImport && (
              <button className="mt-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-md text-sm hover:bg-green-100 transition-colors flex items-center mx-auto" onClick={() => setShowCreateImportModal(true)}>
                <UploadIcon className="h-4 w-4 mr-1" />
                Nhập hàng vào vị trí này
              </button>
            )}
                  </div>}
              </div>}
          </div>}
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
                  {hasPermission('assign_staff') && (
                    <button className="bg-white p-3 rounded-lg shadow-sm border border-dashed border-gray-300 flex items-center justify-center text-gray-500 hover:bg-gray-50" onClick={() => setShowAddStaffForm(true)}>
                      <UserIcon className="h-4 w-4 mr-1" />
                      <span className="text-sm">Thêm nhân viên</span>
                    </button>
                  )}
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
          {/* Action Buttons - Only show when NOT under maintenance */}
          {!activeMaintenance && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {canImport && (
                <button className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center space-x-2 hover:bg-green-700 transition-colors" onClick={() => setShowCreateImportModal(true)}>
                  <UploadIcon className="h-4 w-4" />
                  <span>Nhập hàng</span>
                </button>
              )}
              {canExport && cellData.capacity > 0 && (
                <button className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center space-x-2 hover:bg-red-700 transition-colors" onClick={() => setShowCreateExportModal(true)}>
                  <DownloadIcon className="h-4 w-4" />
                  <span>Xuất hàng</span>
                </button>
              )}
            </div>
          )}
            {/* Maintenance Warning */}
            {activeMaintenance && (
              <div className="col-span-2 bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 rounded-lg p-6 mb-4 shadow-lg animate-pulse">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="animate-bounce bg-amber-500 w-4 h-4 rounded-full shadow-md"></div>
                  <span className="text-amber-800 font-bold text-lg">⚠️ ĐANG BẢO TRÌ</span>
                </div>
                <p className="text-amber-700 text-base font-medium mb-3">
                  {activeMaintenance.title}
                </p>
                <p className="text-amber-600 text-sm mb-4">
                  Tiến độ: {activeMaintenance.progress}% | Người phụ trách: {activeMaintenance.assignedTo}
                </p>
                
                {/* Enhanced Progress Bar */}
                <div className="mb-4">
                  <div className="w-full bg-amber-200 rounded-full h-3 shadow-inner">
                    <div 
                      className="bg-gradient-to-r from-amber-500 to-orange-500 h-3 rounded-full transition-all duration-500 ease-out shadow-sm"
                      style={{ width: `${activeMaintenance.progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-sm text-amber-600 mt-2 font-medium">
                    <span>0%</span>
                    <span className="text-amber-800 font-bold">{activeMaintenance.progress}%</span>
                    <span>100%</span>
                  </div>
                </div>
                
                {/* Maintenance Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  <button 
                    className="px-4 py-2 bg-amber-500 text-white text-sm rounded-lg hover:bg-amber-600 transition-colors shadow-md flex items-center space-x-2"
                    onClick={() => setShowProgressModal(true)}
                  >
                    <WrenchIcon className="h-4 w-4" />
                    <span>Cập nhật tiến độ</span>
                  </button>
                  <button 
                    className="px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors shadow-md flex items-center space-x-2"
                    onClick={handleCompleteMaintenance}
                  >
                    <CheckIcon className="h-4 w-4" />
                    <span>Hoàn thành</span>
                  </button>
                  <button 
                    className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors shadow-md flex items-center space-x-2"
                    onClick={() => setShowMaintenanceHistory(true)}
                  >
                    <ClipboardListIcon className="h-4 w-4" />
                    <span>Lịch sử bảo trì</span>
                  </button>
                </div>
                
                {/* Blinking status indicator */}
                <div className="mt-4 flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-ping"></div>
                  <span className="text-amber-600 text-sm font-medium">Đang thực hiện bảo trì...</span>
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
                </div>
              </div>
            )}

          {/* Action Buttons - Only show when NOT under maintenance */}
          {!activeMaintenance && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {canMaintenance && (
                <button className="px-4 py-2 bg-amber-500 text-white rounded-lg flex items-center space-x-2 hover:bg-amber-600 transition-colors" onClick={() => setShowMaintenanceForm(true)}>
                  <WrenchIcon className="h-4 w-4" />
                  <span>Bảo trì</span>
                </button>
              )}
              {canInventory && (
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center space-x-2 hover:bg-blue-700 transition-colors" onClick={() => setShowInventoryForm(true)}>
                  <ClipboardListIcon className="h-4 w-4" />
                  <span>Kiểm kê</span>
                </button>
              )}
              {maintenanceRequests.length > 0 && (
                <button className="px-4 py-2 bg-gray-500 text-white rounded-lg flex items-center space-x-2 hover:bg-gray-600 transition-colors" onClick={() => setShowMaintenanceHistory(true)}>
                  <ClockIcon className="h-4 w-4" />
                  <span>Lịch sử bảo trì</span>
                </button>
              )}
              {canDeleteCell && (
                <button className="px-4 py-2 bg-gray-700 text-white rounded-lg flex items-center space-x-2 hover:bg-gray-800 transition-colors" onClick={() => showConfirm(
                  'Xác nhận xóa vị trí',
                  `Bạn có chắc chắn muốn xóa sạch vị trí ${cellData.code}? Hành động này sẽ xóa sạch tất cả sản phẩm và chi tiết sản phẩm trong vị trí này. Vị trí sẽ trở thành trống nhưng vẫn giữ nguyên trong sơ đồ kho.`,
                  handleDeleteCell
                )}>
                  <TrashIcon className="h-4 w-4" />
                  <span>Xóa vị trí</span>
                </button>
              )}
              {/* Add Refresh Button */}
              <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg flex items-center space-x-2 hover:bg-indigo-700 transition-colors" onClick={refreshCell}>
                <RefreshCwIcon className="h-4 w-4" />
                <span>Làm mới</span>
              </button>
            </div>
          )}
        </div>
      </div>
      {/* Import Form */}
      {showImportForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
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
                  <select className="w-full border border-gray-300 rounded-md px-3 py-2" value={importData.product} onChange={e => {
                const selectedOption = e.target.selectedOptions[0];
                const productId = selectedOption ? parseInt(selectedOption.getAttribute('data-product-id') || '0') : 0;
                setImportData({
                  ...importData,
                  product: e.target.value,
                  productId: productId
                });
              }}>
                    <option value="">-- Chọn sản phẩm --</option>
                    {availableProducts.map((product, index) => (
                      <option key={index} value={product.name} data-product-id={product.id}>{product.name}</option>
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Đơn giá (VNĐ)
                  </label>
                  <input type="number" className="w-full border border-gray-300 rounded-md px-3 py-2" value={importData.unitPrice} onChange={e => setImportData({
                ...importData,
                unitPrice: parseFloat(e.target.value) || 0
              })} min="0" step="0.01" />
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
        </div>
      )}
      {/* Export Form */}
      {showExportForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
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
        </div>
      )}
      {/* Maintenance Form */}
      {showMaintenanceForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white p-6 rounded-t-lg flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="bg-white bg-opacity-20 p-2 rounded-full">
                  <WrenchIcon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    Tạo yêu cầu bảo trì
                  </h2>
                  <p className="text-amber-100 text-sm">Vị trí {cellData.code}</p>
                </div>
              </div>
              <button onClick={() => setShowMaintenanceForm(false)} className="text-white hover:text-amber-200 transition-colors">
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Tiêu đề bảo trì *
                    </label>
                    <input 
                      type="text" 
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all" 
                      value={maintenanceData.title} 
                      onChange={e => setMaintenanceData({
                        ...maintenanceData,
                        title: e.target.value
                      })} 
                      placeholder="Nhập tiêu đề bảo trì..."
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Loại bảo trì
                    </label>
                    <select className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all" value={maintenanceData.maintenanceType} onChange={e => setMaintenanceData({
                  ...maintenanceData,
                  maintenanceType: e.target.value
                })}>
                      <option value="regular">🔧 Bảo trì định kỳ</option>
                      <option value="repair">🔨 Sửa chữa</option>
                      <option value="inspection">🔍 Kiểm tra</option>
                      <option value="cleaning">🧹 Vệ sinh</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Ưu tiên
                    </label>
                    <select className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all" value={maintenanceData.priority} onChange={e => setMaintenanceData({
                  ...maintenanceData,
                  priority: e.target.value
                })}>
                      <option value="low">🟢 Thấp</option>
                      <option value="medium">🟡 Trung bình</option>
                      <option value="high">🟠 Cao</option>
                      <option value="urgent">🔴 Khẩn cấp</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Ngày thực hiện
                    </label>
                    <input type="date" className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all" value={maintenanceData.scheduledDate} onChange={e => setMaintenanceData({
                  ...maintenanceData,
                  scheduledDate: e.target.value
                })} />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Nhân viên phụ trách *
                    </label>
                    <select 
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all" 
                      value={maintenanceData.assignedTo} 
                      onChange={e => setMaintenanceData({
                        ...maintenanceData,
                        assignedTo: e.target.value
                      })}
                      disabled={loadingEmployees}
                      required
                    >
                      <option value="">
                        {loadingEmployees ? '⏳ Đang tải danh sách nhân viên...' : '👤 Chọn nhân viên'}
                      </option>
                      {employees.map(employee => (
                        <option key={employee.id} value={employee.username}>
                          {employee.fullName || employee.username} ({employee.username})
                        </option>
                      ))}
                    </select>
                    {loadingEmployees && (
                      <p className="text-sm text-amber-600 mt-2 flex items-center">
                        <span className="animate-spin mr-2">⏳</span>
                        Đang tải danh sách nhân viên...
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Thời gian dự kiến
                    </label>
                    <input 
                      type="text" 
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all" 
                      value={maintenanceData.estimatedDuration} 
                      onChange={e => setMaintenanceData({
                        ...maintenanceData,
                        estimatedDuration: e.target.value
                      })} 
                      placeholder="VD: 2 giờ, 1 ngày, 3 ngày..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Mô tả chi tiết
                    </label>
                    <textarea 
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 h-24 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all resize-none" 
                      value={maintenanceData.description} 
                      onChange={e => setMaintenanceData({
                        ...maintenanceData,
                        description: e.target.value
                      })}
                      placeholder="Mô tả chi tiết công việc cần thực hiện..."
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Ghi chú thêm
                    </label>
                    <textarea 
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 h-20 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all resize-none" 
                      value={maintenanceData.notes} 
                      onChange={e => setMaintenanceData({
                        ...maintenanceData,
                        notes: e.target.value
                      })}
                      placeholder="Ghi chú thêm về yêu cầu bảo trì..."
                    ></textarea>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 flex justify-end space-x-4">
                <button 
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium" 
                  onClick={() => setShowMaintenanceForm(false)}
                >
                  Hủy
                </button>
                <button 
                  className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all font-medium shadow-lg hover:shadow-xl" 
                  onClick={handleMaintenance}
                >
                  <WrenchIcon className="h-4 w-4 inline mr-2" />
                  Tạo yêu cầu bảo trì
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Inventory Check Form - Enhanced */}
      {showInventoryForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-lg flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="bg-white bg-opacity-20 p-2 rounded-full">
                  <ClipboardListIcon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    Tạo phiếu kiểm kê
                  </h2>
                  <p className="text-blue-100 text-sm">Vị trí {cellData.code}</p>
                </div>
              </div>
              <button onClick={() => setShowInventoryForm(false)} className="text-white hover:text-blue-200 transition-colors">
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Số phiếu kiểm kê *
                    </label>
                    <div className="flex space-x-2">
                      <input 
                        type="text" 
                        className="flex-1 border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all" 
                        value={inventoryData.checkNumber} 
                        onChange={e => setInventoryData({
                          ...inventoryData,
                          checkNumber: e.target.value
                        })} 
                        placeholder="VD: KK20241027001"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setInventoryData(prev => ({
                          ...prev,
                          checkNumber: generateCheckNumber()
                        }))}
                        className="px-4 py-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors flex items-center"
                        title="Tạo số phiếu mới"
                      >
                        <RefreshCwIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Số phiếu sẽ được tạo tự động, bạn có thể chỉnh sửa nếu cần
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Ngày kiểm kê
                    </label>
                    <input 
                      type="date" 
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all" 
                      value={inventoryData.checkDate} 
                      onChange={e => setInventoryData({
                        ...inventoryData,
                        checkDate: e.target.value
                      })} 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Mô tả chi tiết *
                    </label>
                    <textarea 
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 h-24 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-none" 
                      value={inventoryData.description} 
                      onChange={e => setInventoryData({
                        ...inventoryData,
                        description: e.target.value
                      })}
                      placeholder="Mô tả chi tiết về việc kiểm kê..."
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Ghi chú thêm
                    </label>
                    <textarea 
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 h-24 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-none" 
                      value={inventoryData.notes} 
                      onChange={e => setInventoryData({
                        ...inventoryData,
                        notes: e.target.value
                      })}
                      placeholder="Ghi chú thêm về việc kiểm kê..."
                    />
                  </div>
                  
                  {/* Products Summary */}
                  {cellProducts && cellProducts.length > 0 ? (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-blue-800 mb-3 flex items-center">
                        <ClipboardListIcon className="h-4 w-4 mr-2" />
                        Sản phẩm sẽ được kiểm kê ({cellProducts.length} sản phẩm)
                      </h4>
                      <div className="space-y-3 max-h-48 overflow-y-auto">
                        {cellProducts.map((product, index) => (
                          <div key={index} className="bg-white rounded-lg p-3 border border-blue-100">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex-1">
                                <div className="text-sm font-medium text-blue-900">{product.productName}</div>
                                {product.batchNumber && (
                                  <div className="text-xs text-blue-600">Lô: {product.batchNumber}</div>
                                )}
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-semibold text-blue-700">
                                  {product.quantity} {product.unit || 'kg'}
                                </div>
                              </div>
                            </div>
                            <div className="flex justify-between text-xs text-gray-600">
                              <span>Vị trí: {cellData.code}</span>
                              {product.supplier && (
                                <span>NCC: {product.supplier}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <AlertCircleIcon className="h-5 w-5 text-amber-600 mr-2" />
                        <div>
                          <p className="text-sm font-medium text-amber-800">Không có sản phẩm để kiểm kê</p>
                          <p className="text-xs text-amber-600">Vị trí này hiện đang trống</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-start space-x-2">
                      <div className="text-amber-600 mt-0.5">ℹ️</div>
                      <div className="text-sm text-amber-700">
                        <p className="font-medium mb-1">Lưu ý quan trọng:</p>
                        <ul className="list-disc list-inside space-y-1">
                          <li>Phiếu kiểm kê sẽ được tạo cho tất cả sản phẩm trong vị trí này</li>
                          <li>Bạn có thể cập nhật số lượng thực tế sau khi tạo phiếu</li>
                          <li>Hệ thống sẽ tự động tính toán chênh lệch giữa số lượng hệ thống và thực tế</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 flex justify-end space-x-4">
                <button 
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium" 
                  onClick={() => setShowInventoryForm(false)}
                >
                  Hủy
                </button>
                <button 
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all font-medium shadow-lg hover:shadow-xl" 
                  onClick={handleInventoryCheck}
                >
                  <ClipboardListIcon className="h-4 w-4 inline mr-2" />
                  Tạo phiếu kiểm kê
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Progress Update Modal */}
      {showProgressModal && activeMaintenance && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
            <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white p-6 rounded-t-lg flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="bg-white bg-opacity-20 p-2 rounded-full">
                  <ClockIcon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    Cập nhật tiến độ bảo trì
                  </h2>
                  <p className="text-amber-100 text-sm">{activeMaintenance.title}</p>
                </div>
              </div>
              <button onClick={() => setShowProgressModal(false)} className="text-white hover:text-amber-200 transition-colors">
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-amber-800">Tiến độ hiện tại</span>
                  <span className="text-lg font-bold text-amber-900">{activeMaintenance.progress}%</span>
                </div>
                <div className="w-full bg-amber-200 rounded-full h-3">
                  <div 
                    className="bg-amber-500 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${activeMaintenance.progress}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Tiến độ mới (%)
                  </label>
                  <div className="relative">
                    <input 
                      type="number" 
                      min="0" 
                      max="100" 
                      className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 text-lg font-medium focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all" 
                      value={progressData.progress} 
                      onChange={e => setProgressData({
                        ...progressData,
                        progress: parseInt(e.target.value) || 0
                      })} 
                      placeholder="Nhập tiến độ (0-100)"
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 font-medium">
                      %
                    </div>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-gray-500">
                    <span>0%</span>
                    <span>25%</span>
                    <span>50%</span>
                    <span>75%</span>
                    <span>100%</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Ghi chú cập nhật
                  </label>
                  <textarea 
                    className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 h-24 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all resize-none" 
                    value={progressData.notes} 
                    onChange={e => setProgressData({
                      ...progressData,
                      notes: e.target.value
                    })} 
                    placeholder="Mô tả chi tiết về tiến độ bảo trì hiện tại..."
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-4 mt-8">
                <button 
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium" 
                  onClick={() => setShowProgressModal(false)}
                >
                  Hủy
                </button>
                <button 
                  className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all font-medium shadow-lg hover:shadow-xl" 
                  onClick={handleUpdateProgress}
                >
                  <ClockIcon className="h-4 w-4 inline mr-2" />
                  Cập nhật tiến độ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance History Modal */}
      {showMaintenanceHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-gray-600 to-gray-700 text-white p-6 rounded-t-lg flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="bg-white bg-opacity-20 p-2 rounded-full">
                  <ClockIcon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">
                    Lịch sử bảo trì
                  </h2>
                  <p className="text-gray-200 text-sm">Vị trí {cellData.code}</p>
                </div>
              </div>
              <button onClick={() => setShowMaintenanceHistory(false)} className="text-white hover:text-gray-200 transition-colors">
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                {maintenanceRequests.map((request) => (
                  <div key={request.id} className="bg-white border-2 border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{request.title}</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">{request.description}</p>
                      </div>
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                        request.status === 'completed' ? 'bg-green-100 text-green-800' :
                        request.status === 'in_progress' ? 'bg-amber-100 text-amber-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {request.status === 'completed' ? '✅ Hoàn thành' :
                         request.status === 'in_progress' ? '🔄 Đang thực hiện' :
                         '⏳ Chờ xử lý'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500 font-medium">Loại:</span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          request.maintenanceType === 'regular' ? 'bg-blue-100 text-blue-800' :
                          request.maintenanceType === 'repair' ? 'bg-red-100 text-red-800' :
                          request.maintenanceType === 'inspection' ? 'bg-green-100 text-green-800' :
                          request.maintenanceType === 'cleaning' ? 'bg-purple-100 text-purple-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {request.maintenanceType === 'regular' ? 'Bảo trì định kỳ' :
                           request.maintenanceType === 'repair' ? 'Sửa chữa' :
                           request.maintenanceType === 'inspection' ? 'Kiểm tra' :
                           request.maintenanceType === 'cleaning' ? 'Vệ sinh' :
                           request.maintenanceType}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500 font-medium">Ưu tiên:</span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          request.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                          request.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                          request.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          request.priority === 'low' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {request.priority === 'urgent' ? 'Khẩn cấp' :
                           request.priority === 'high' ? 'Cao' :
                           request.priority === 'medium' ? 'Trung bình' :
                           request.priority === 'low' ? 'Thấp' :
                           request.priority}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500 font-medium">Người phụ trách:</span>
                        <span className="text-gray-900 font-medium">{request.assignedTo}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500 font-medium">Tiến độ:</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full">
                            <div 
                              className={`h-2 rounded-full transition-all duration-300 ${
                                request.progress >= 100 ? 'bg-green-500' :
                                request.progress >= 70 ? 'bg-blue-500' :
                                request.progress >= 40 ? 'bg-yellow-500' :
                                'bg-red-500'
                              }`}
                              style={{ width: `${request.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-gray-900 font-medium text-xs">{request.progress}%</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500 font-medium">Ngày tạo:</span>
                        <span className="text-gray-900">{new Date(request.createdAt).toLocaleString('vi-VN')}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500 font-medium">Ngày dự kiến:</span>
                        <span className="text-gray-900">{new Date(request.scheduledDate).toLocaleDateString('vi-VN')}</span>
                      </div>
                    </div>
                    {request.notes && (
                      <div className="mt-2 text-sm text-gray-600">
                        <strong>Ghi chú:</strong> {request.notes}
                      </div>
                    )}
                  </div>
                ))}
                {maintenanceRequests.length === 0 && (
                  <div className="text-center text-gray-500 py-8">
                    Chưa có lịch sử bảo trì nào cho vị trí này
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {/* Add Staff Form */}
      {showAddStaffForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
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
        </div>
      )}
      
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

    </div>
  );
};

export default WarehouseCellDetails;