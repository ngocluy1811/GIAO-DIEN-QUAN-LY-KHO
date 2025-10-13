import React, { useEffect, useState } from 'react';
import { FilterIcon, UploadIcon, DownloadIcon, WrenchIcon, ClipboardListIcon, RefreshCwIcon, SettingsIcon, ListIcon, GridIcon, UsersIcon, SlashIcon, Search, CheckCircleIcon, XCircleIcon, AlertCircleIcon, XIcon, MoveIcon, TrashIcon, LayersIcon, GripIcon, FolderPlusIcon, PlusIcon, LayoutDashboardIcon } from 'lucide-react';
import WarehouseGrid from '../components/warehouse/WarehouseGrid';
import WarehouseList from '../components/warehouse/WarehouseList';
import WarehouseStats from '../components/warehouse/WarehouseStats';
import WarehouseFilters from '../components/warehouse/WarehouseFilters';
import WarehouseCellDetails from '../components/warehouse/WarehouseCellDetails';
import CreateImportOrderForm from '../components/warehouse/CreateImportOrderForm';
import CreateExportOrderForm from '../components/warehouse/CreateExportOrderForm';
import MaintenanceModal from '../components/warehouse/MaintenanceModal';
import InventoryCheckModal from '../components/warehouse/InventoryCheckModal';
import InventoryManagementModal from '../components/warehouse/InventoryManagementModal';
import MaintenanceManagementModal from '../components/warehouse/MaintenanceManagementModal';
import WarehouseConfigModal from '../components/modals/WarehouseConfigModal';
import PermissionsModal from '../components/modals/PermissionsModal';
import DashboardPermissionToggle from '../components/permissions/DashboardPermissionToggle';
import ProductionControlModal from '../components/modals/ProductionControlModal';
import ClusterManager from '../components/warehouse/ClusterManager';
import { useUser } from '../context/UserContext';
import { usePermission } from '../context/PermissionContext';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Navigate } from 'react-router-dom';
import { warehouseService, Warehouse, CreateWarehouseRequest } from '../services/WarehouseService';
import { apiService } from '../services/ApiService';
// Define types for warehouse cells and clusters
type WarehouseCell = {
  id: number;
  code: string;
  type: 'cell' | 'path' | 'empty';
  position: {
    x: number;
    y: number;
  };
  clusterId?: string | null;
  product?: string | null;
  capacity?: number;
  status?: string;
  dimensions?: string;
  currentAmount?: number;
  maxCapacity?: number;
  unit?: string;
  temperature?: number;
  humidity?: number;
  lotNumber?: string | null;
  productionDate?: string | null;
  expiryDate?: string | null;
  supplier?: string | null;
  lastUpdated?: string | null;
  // New fields for realtime updates
  productName?: string | null;
  batchNumber?: string | null;
  ventilation?: string | null;
  sensorStatus?: string | null;
  electronicScale?: string | null;
  activities?: Array<{
    id: number;
    activityType: string;
    description: string;
    createdAt: string;
    createdBy: string;
  }> | [];
  staffResponsible?: Array<{
    id: string;
    name: string;
    present: boolean;
  }> | [];
  recentActivities?: Array<{
    activity: string;
    time: string;
    user: string;
    completed: boolean;
  }> | [];
};
type Cluster = {
  id: string;
  name: string;
  color: string;
  cells: number[];
};
const WarehouseManagement: React.FC = () => {
  const {
    currentUser
  } = useUser();
  const {
    hasPermission,
    isButtonVisible,
    permissionsLoaded
  } = usePermission();
  // Check if user has permission to access this page
  if (!hasPermission('view_warehouse')) {
    return <Navigate to="/dashboard" replace />;
  }
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedWarehouse, setSelectedWarehouse] = useState('Kho A');
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCell, setSelectedCell] = useState<any>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showInventoryCheckModal, setShowInventoryCheckModal] = useState(false);
  const [showInventoryManagement, setShowInventoryManagement] = useState(false);
  const [showMaintenanceManagement, setShowMaintenanceManagement] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showDashboardToggle, setShowDashboardToggle] = useState(false);
  const [showProductionControlModal, setShowProductionControlModal] = useState(false);
  const [showCreateWarehouseModal, setShowCreateWarehouseModal] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    product: 'all',
    capacity: 'all'
  });
  // warehouses state is now managed by API
  // State for warehouse cells and clusters
  const [warehouseCells, setWarehouseCells] = useState<WarehouseCell[]>([]);
  const [warehouseClusters, setWarehouseClusters] = useState<Cluster[]>([]);
  // New state variables for the added features
  const [isDragMode, setIsDragMode] = useState(false);
  const [dragModeType, setDragModeType] = useState<'position' | 'transfer'>('position');
  const [showClusterManager, setShowClusterManager] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [sourceCell, setSourceCell] = useState<WarehouseCell | null>(null);
  const [targetCell, setTargetCell] = useState<WarehouseCell | null>(null);
  const [transferAmount, setTransferAmount] = useState(0);
  const [showCreateClusterModal, setShowCreateClusterModal] = useState(false);
  const [newCluster, setNewCluster] = useState<{
    name: string;
    color: string;
  }>({
    name: '',
    color: '#3b82f6'
  });
  // Enhanced notification system
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    requiresConfirmation?: boolean;
    onConfirm?: () => void;
  }>({
    show: false,
    message: '',
    type: 'success',
    requiresConfirmation: false
  });
  // Store original cell types for restoration
  const [originalCellTypes, setOriginalCellTypes] = useState<Record<number, string>>({});
  
  // Fetch warehouses from API on component mount
  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        setLoading(true);
        // Check if user is authenticated
        // const token = localStorage.getItem('token');
        
        const warehousesData = await warehouseService.getWarehouses();
        
        if (Array.isArray(warehousesData) && warehousesData.length > 0) {
          setWarehouses(warehousesData);
          setSelectedWarehouse(warehousesData[0].name);
          setSelectedWarehouseId(warehousesData[0].id);
          // Load warehouse data
          await loadWarehouseData(warehousesData[0].id);
        } else {
          console.log('No warehouses found in database');
          setWarehouses([]);
          setWarehouseCells([]);
          setWarehouseClusters([]);
        }
      } catch (error) {
        console.error('Failed to fetch warehouses:', error);
        showNotification('Không thể tải danh sách kho', 'error');
        setWarehouses([]);
        setWarehouseCells([]);
        setWarehouseClusters([]);
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouses();
  }, []);

  // Load warehouse data (positions and clusters)
  const loadWarehouseData = async (warehouseId: number) => {
    try {
      
      if (!warehouseId || isNaN(warehouseId)) {
        console.error('Invalid warehouse ID:', warehouseId);
        showNotification('ID kho không hợp lệ', 'error');
        return;
      }

      const [warehouseData, positionsData, clustersData] = await Promise.all([
        warehouseService.getWarehouse(warehouseId).catch(err => {
          console.warn('Failed to get warehouse data:', err);
          return null;
        }),
        warehouseService.getWarehousePositions(warehouseId).catch(err => {
          console.warn('Failed to get positions data:', err);
          return [];
        }),
        warehouseService.getWarehouseClusters(warehouseId).catch(err => {
          console.warn('Failed to get clusters data:', err);
          return [];
        })
      ]);
      
      
      // Convert positions to cells format
      let cells: WarehouseCell[] = [];
      
      // Use ONLY real data from database - no mock data
      if (Array.isArray(positionsData) && positionsData.length > 0) {
        cells = positionsData.map((position) => {
          const currentAmount = position.currentAmount || 0;
          const maxCapacity = position.maxCapacity || 1000;
          const capacity = maxCapacity > 0 ? Math.round((currentAmount / maxCapacity) * 100) : 0;
          const hasProduct = !!(position.productName && position.productName.trim());
          const code = `${String.fromCharCode(65 + position.row - 1)}${position.column.toString().padStart(2, '0')}`;
          
          
          return {
            id: position.id,
            code,
            type: 'cell' as const,
            position: { x: position.column - 1, y: position.row - 1 },
            product: position.productName || null,
            productName: position.productName || null,
            capacity: capacity,
            status: capacity === 0 ? 'empty' : 
                    capacity > 0 && capacity < 40 ? 'low' : 
                    capacity >= 40 && capacity <= 69 ? 'medium' : 
                    capacity >= 70 && capacity <= 80 ? 'high' : 
                    capacity > 80 && capacity < 100 ? 'full' : 
                    capacity === 100 ? 'warning' : 'empty',
            dimensions: position.dimensions || '2.5m x 3m',
            currentAmount: currentAmount,
            maxCapacity: maxCapacity,
            temperature: position.temperature ? parseFloat(position.temperature) : null,
            humidity: position.humidity ? parseFloat(position.humidity) : null,
            lotNumber: position.batchNumber || null,
            batchNumber: position.batchNumber || null,
            productionDate: position.productionDate || null,
            expiryDate: position.expiryDate || null,
            supplier: position.supplier || null,
            lastUpdated: position.lastMoved ? new Date(position.lastMoved).toLocaleDateString('vi-VN') : null,
            staffResponsible: (position as any).assignedStaff ? [{
              id: '1',
              name: (position as any).assignedStaff,
              present: true
            }] : [],
            recentActivities: []
          };
        });
      } else if (warehouseData && warehouseData.width && warehouseData.height) {
        // Generate empty cells based on warehouse dimensions if no position data
        console.log(`No position data, generating empty cells for ${warehouseData.width}x${warehouseData.height}`);
        cells = generateCellsFromDimensions(warehouseData.width, warehouseData.height);
      } else {
        console.log('No warehouse or position data available');
        cells = [];
      }
      
      setWarehouseCells(cells);
      
      // Convert clusters - handle both array and non-array responses
      let convertedClusters: Cluster[] = [];
      
      if (Array.isArray(clustersData) && clustersData.length > 0) {
        convertedClusters = clustersData.map(cluster => ({
          id: cluster.id.toString(),
          name: cluster.name,
          color: '#3b82f6', // Default color since API doesn't have color field
          cells: [] // Will be populated based on positions
        }));
      } else {
        // Create default clusters if none exist
        convertedClusters = [
          {
            id: 'cluster-1',
            name: 'Khu vực A',
            color: '#3b82f6',
            cells: []
          },
          {
            id: 'cluster-2',
            name: 'Khu vực B',
            color: '#10b981',
            cells: []
          }
        ];
      }
      
      setWarehouseClusters(convertedClusters);
      
      // Store original cell types
      const origTypes: Record<number, string> = {};
      cells.forEach(cell => {
        origTypes[cell.id] = cell.type;
      });
      setOriginalCellTypes(origTypes);
      
      
    } catch (error) {
      console.error('Failed to load warehouse data:', error);
      showNotification('Không thể tải dữ liệu kho', 'error');
    }
  };
  // Auto-hide notifications after delay
  useEffect(() => {
    if (notification.show && !notification.requiresConfirmation) {
      const timer = setTimeout(() => {
        setNotification(prev => ({
          ...prev,
          show: false
        }));
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification.show, notification.requiresConfirmation]);
  // Load data when selected warehouse changes
  useEffect(() => {
    if (warehouseCells.length > 0) {
      loadFromLocalStorage(selectedWarehouse);
    }
  }, [selectedWarehouse]);

  // Listen for warehouse data updates
  useEffect(() => {
    const handleWarehouseDataUpdate = () => {
      // Refresh warehouse data when import/export operations complete
      const refreshData = async () => {
        try {
          // Only refresh cells for the current warehouse
          if (selectedWarehouseId) {
            const cellsData = await apiService.get(`/importorders/warehouse-cells/${selectedWarehouseId}`);
            if (Array.isArray(cellsData)) {
              // Merge new data with existing data to preserve layout and other properties
              setWarehouseCells(prevCells => {
                const updatedCells = prevCells.map(existingCell => {
                  const updatedCell = cellsData.find((c: any) => c.id === existingCell.id);
                  if (updatedCell) {
                    // Recalculate capacity and status based on currentAmount and maxCapacity
                    const currentAmount = updatedCell.currentAmount !== undefined ? updatedCell.currentAmount : existingCell.currentAmount;
                    const maxCapacity = updatedCell.maxCapacity !== undefined ? updatedCell.maxCapacity : existingCell.maxCapacity;
                    const capacity = maxCapacity > 0 ? Math.round((currentAmount / maxCapacity) * 100) : 0;
                    const status = capacity === 0 ? 'empty' : 
                                  capacity > 0 && capacity < 40 ? 'low' : 
                                  capacity >= 40 && capacity <= 69 ? 'medium' : 
                                  capacity >= 70 && capacity <= 80 ? 'high' : 
                                  capacity > 80 && capacity < 100 ? 'full' : 
                                  capacity === 100 ? 'warning' : 'empty';
                    
                    // Merge updated data with existing cell data
                    return {
                      ...existingCell,
                      // Update basic info
                      currentAmount: currentAmount,
                      maxCapacity: maxCapacity,
                      capacity: capacity,
                      status: status,
                      // Update product information
                      productName: updatedCell.productName !== undefined ? updatedCell.productName : existingCell.productName,
                      batchNumber: updatedCell.batchNumber !== undefined ? updatedCell.batchNumber : existingCell.batchNumber,
                      productionDate: updatedCell.productionDate !== undefined ? updatedCell.productionDate : existingCell.productionDate,
                      expiryDate: updatedCell.expiryDate !== undefined ? updatedCell.expiryDate : existingCell.expiryDate,
                      supplier: updatedCell.supplier !== undefined ? updatedCell.supplier : existingCell.supplier,
                      lastUpdated: updatedCell.lastUpdated !== undefined ? updatedCell.lastUpdated : existingCell.lastUpdated,
                      // Update environment information
                      temperature: updatedCell.temperature !== undefined ? updatedCell.temperature : existingCell.temperature,
                      humidity: updatedCell.humidity !== undefined ? updatedCell.humidity : existingCell.humidity,
                      ventilation: updatedCell.ventilation !== undefined ? updatedCell.ventilation : existingCell.ventilation,
                      sensorStatus: updatedCell.sensorStatus !== undefined ? updatedCell.sensorStatus : existingCell.sensorStatus,
                      electronicScale: updatedCell.electronicScale !== undefined ? updatedCell.electronicScale : existingCell.electronicScale,
                      // Update staff information
                      staffResponsible: updatedCell.staffResponsible !== undefined ? updatedCell.staffResponsible : existingCell.staffResponsible,
                      // Update activities
                      activities: updatedCell.activities !== undefined ? updatedCell.activities : existingCell.activities || []
                    };
                  }
                  return existingCell;
                });
                return updatedCells;
              });
            }
          }
        } catch (error) {
          console.error('Error refreshing warehouse data:', error);
        }
      };
      
      refreshData();
    };

    // Add event listener
    window.addEventListener('warehouseDataUpdated', handleWarehouseDataUpdate);

    // Cleanup
    return () => {
      window.removeEventListener('warehouseDataUpdated', handleWarehouseDataUpdate);
    };
  }, [selectedWarehouseId]);

  // Listen for maintenance updates
  useEffect(() => {
    const handleMaintenanceUpdate = () => {
      // Refresh warehouse data when maintenance status changes
      const refreshData = async () => {
        try {
          if (selectedWarehouseId) {
            const cellsData = await apiService.get(`/importorders/warehouse-cells/${selectedWarehouseId}`);
            if (Array.isArray(cellsData)) {
              setWarehouseCells(prevCells => {
                const updatedCells = prevCells.map(existingCell => {
                  const updatedCell = cellsData.find((c: any) => c.id === existingCell.id);
                  if (updatedCell) {
                    // Recalculate capacity and status based on currentAmount and maxCapacity
                    const currentAmount = updatedCell.currentAmount !== undefined ? updatedCell.currentAmount : existingCell.currentAmount;
                    const maxCapacity = updatedCell.maxCapacity !== undefined ? updatedCell.maxCapacity : existingCell.maxCapacity;
                    const capacity = maxCapacity > 0 ? Math.round((currentAmount / maxCapacity) * 100) : 0;
                    const status = capacity === 0 ? 'empty' : 
                                  capacity > 0 && capacity < 40 ? 'low' : 
                                  capacity >= 40 && capacity <= 69 ? 'medium' : 
                                  capacity >= 70 && capacity <= 80 ? 'high' : 
                                  capacity > 80 && capacity < 100 ? 'full' : 
                                  capacity === 100 ? 'warning' : 'empty';
                    
                    return {
                      ...existingCell,
                      currentAmount: currentAmount,
                      maxCapacity: maxCapacity,
                      capacity: capacity,
                      status: status,
                      productName: updatedCell.productName !== undefined ? updatedCell.productName : existingCell.productName,
                      batchNumber: updatedCell.batchNumber !== undefined ? updatedCell.batchNumber : existingCell.batchNumber,
                      productionDate: updatedCell.productionDate !== undefined ? updatedCell.productionDate : existingCell.productionDate,
                      expiryDate: updatedCell.expiryDate !== undefined ? updatedCell.expiryDate : existingCell.expiryDate,
                      supplier: updatedCell.supplier !== undefined ? updatedCell.supplier : existingCell.supplier,
                      lastUpdated: updatedCell.lastUpdated !== undefined ? updatedCell.lastUpdated : existingCell.lastUpdated,
                      temperature: updatedCell.temperature !== undefined ? updatedCell.temperature : existingCell.temperature,
                      humidity: updatedCell.humidity !== undefined ? updatedCell.humidity : existingCell.humidity,
                      ventilation: updatedCell.ventilation !== undefined ? updatedCell.ventilation : existingCell.ventilation,
                      sensorStatus: updatedCell.sensorStatus !== undefined ? updatedCell.sensorStatus : existingCell.sensorStatus,
                      electronicScale: updatedCell.electronicScale !== undefined ? updatedCell.electronicScale : existingCell.electronicScale,
                      staffResponsible: updatedCell.staffResponsible !== undefined ? updatedCell.staffResponsible : existingCell.staffResponsible,
                      activities: updatedCell.activities !== undefined ? updatedCell.activities : existingCell.activities || []
                    };
                  }
                  return existingCell;
                });
                return updatedCells;
              });
            }
          }
        } catch (error) {
          console.error('Error refreshing warehouse data after maintenance update:', error);
        }
      };
      
      refreshData();
    };

    // Add event listener
    window.addEventListener('maintenanceUpdated', handleMaintenanceUpdate);

    // Cleanup
    return () => {
      window.removeEventListener('maintenanceUpdated', handleMaintenanceUpdate);
    };
  }, [selectedWarehouseId]);
  // Show notification helper
  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success', requiresConfirmation: boolean = false, onConfirm?: () => void) => {
    setNotification({
      show: true,
      message,
      type,
      requiresConfirmation,
      onConfirm
    });
  };
  // Handle notification confirmation
  const handleConfirmNotification = () => {
    if (notification.onConfirm) {
      notification.onConfirm();
    }
    setNotification(prev => ({
      ...prev,
      show: false
    }));
  };

  // Generate cells based on warehouse dimensions
  const generateCellsFromDimensions = (width: number, height: number): WarehouseCell[] => {
    const cells: WarehouseCell[] = [];
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const id = y * width + x + 1;
        const code = `${String.fromCharCode(65 + y)}${(x + 1).toString().padStart(2, '0')}`;
        
        cells.push({
          id,
          code,
          type: 'cell',
          position: { x, y },
          clusterId: null,
          product: null,
          capacity: 0,
          status: 'empty',
          dimensions: '2.5m x 3m',
          currentAmount: 0,
          maxCapacity: 1000,
          temperature: 25 + Math.floor(Math.random() * 5),
          humidity: 45 + Math.floor(Math.random() * 20),
          lotNumber: null,
          productionDate: null,
          expiryDate: null,
          supplier: null,
          lastUpdated: null,
          staffResponsible: [],
          recentActivities: []
        });
      }
    }
    
    return cells;
  };

  // Save layout to localStorage
  const saveToLocalStorage = (cells: WarehouseCell[], clusters: Cluster[], originalTypes: Record<number, string>, warehouseId: string) => {
    try {
      localStorage.setItem(`warehouse_layout_${warehouseId}`, JSON.stringify({
        cells: cells.map(cell => ({
          id: cell.id,
          type: cell.type,
          position: cell.position,
          clusterId: cell.clusterId
        })),
        clusters: clusters,
        originalCellTypes: originalTypes,
        lastUpdated: new Date().toISOString()
      }));
      console.log(`Layout saved to localStorage for ${warehouseId} with`, clusters.length, 'clusters');
    } catch (error) {
      console.error(`Failed to save layout to localStorage for ${warehouseId}`, error);
    }
  };
  // Load layout from localStorage with improved synchronization
  const loadFromLocalStorage = (warehouseId: string) => {
    try {
      const savedLayout = localStorage.getItem(`warehouse_layout_${warehouseId}`);
      if (savedLayout) {
        const {
          cells: savedCells,
          clusters: savedClusters,
          originalCellTypes: savedOriginalTypes
        } = JSON.parse(savedLayout);
        console.log(`Loading from localStorage for ${warehouseId} with clusters:`, savedClusters);
        // Apply saved layout to cells
        if (savedCells && savedCells.length > 0) {
          setWarehouseCells(prevCells => {
            // Create a map of cell IDs to their saved properties
            const savedCellsMap = new Map(savedCells.map((sc: any) => [sc.id, sc]));
            return prevCells.map(cell => {
              const savedCell = savedCellsMap.get(cell.id) as any;
              if (savedCell && savedCell.type) {
                // If cell type changed to path or empty, clear product data
                if (savedCell.type !== 'cell' && cell.type === 'cell') {
                  return {
                    ...cell,
                    type: savedCell.type,
                    position: savedCell.position || cell.position,
                    clusterId: savedCell.clusterId,
                    product: null,
                    capacity: 0,
                    status: 'empty',
                    currentAmount: 0,
                    lotNumber: null,
                    productionDate: null,
                    expiryDate: null,
                    supplier: null,
                    lastUpdated: null,
                    staffResponsible: [],
                    recentActivities: []
                  };
                } else {
                  // Otherwise just update position, type and clusterId
                  return {
                    ...cell,
                    type: savedCell.type,
                    position: savedCell.position || cell.position,
                    clusterId: savedCell.clusterId
                  };
                }
              }
              return cell;
            });
          });
        }
        // Set saved clusters
        if (savedClusters && savedClusters.length > 0) {
          setWarehouseClusters(savedClusters);
        }
        // Restore original cell types if available
        if (savedOriginalTypes) {
          setOriginalCellTypes(savedOriginalTypes);
        }
        console.log(`Layout loaded from localStorage for ${warehouseId}`);
      }
    } catch (error) {
      console.error(`Failed to load layout from localStorage for ${warehouseId}`, error);
    }
  };
  // Filter cells based on filters and search query
  const filterCells = () => {
    return warehouseCells.filter(cell => {
      // Only show cells of type 'cell' in the main view (not paths or empty)
      if (cell.type !== 'cell') {
        return false;
      }
      
      // Apply status filter based on capacity only
      if (filters.status !== 'all') {
        const capacity = cell.capacity || 0;
        const hasProduct = !!(cell.product || cell.productName);
        let matchesStatus = false;
        
        
        switch (filters.status) {
          case 'empty':
            // 0% là trống
            matchesStatus = capacity === 0;
            break;
          case 'low':
            // Dưới 40% là còn trống nhiều
            matchesStatus = capacity > 0 && capacity < 40;
            break;
          case 'medium':
            // 40-69% là trung bình
            matchesStatus = capacity >= 40 && capacity <= 69;
            break;
          case 'high':
            // 70-80% là gần đầy
            matchesStatus = capacity >= 70 && capacity <= 80;
            break;
          case 'full':
            // Trên 80% là đầy
            matchesStatus = capacity > 80 && capacity < 100;
            break;
          case 'warning':
            // 100% là cảnh báo
            matchesStatus = capacity === 100;
            break;
          default:
            matchesStatus = true;
        }
        
        
        if (!matchesStatus) {
          return false;
        }
      }
      
      // Apply product filter - check both product and productName
      if (filters.product !== 'all') {
        const cellProduct = cell.product || cell.productName;
        if (cellProduct !== filters.product) {
          return false;
        }
      }
      
      // Apply capacity filter
      const capacity = cell.capacity || 0;
      if (filters.capacity === 'under50' && capacity >= 50) {
        return false;
      } else if (filters.capacity === '50to80' && (capacity < 50 || capacity > 80)) {
        return false;
      } else if (filters.capacity === 'over80' && capacity <= 80) {
        return false;
      }
      
      // Apply search filter - check both product and productName
      if (searchQuery) {
        const cellProduct = cell.product || cell.productName;
        const matchesCode = cell.code.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesProduct = cellProduct && cellProduct.toLowerCase().includes(searchQuery.toLowerCase());
        if (!matchesCode && !matchesProduct) {
          return false;
        }
      }
      
      return true;
    });
  };
  const filteredCells = filterCells();
  
  // Calculate stats for display
  const calculatedStats = {
    totalCells: warehouseCells.filter(cell => cell.type === 'cell').length,
    occupiedCells: warehouseCells.filter(cell => cell.type === 'cell' && (cell.capacity || 0) > 0).length,
    fullCells: warehouseCells.filter(cell => cell.type === 'cell' && (cell.capacity || 0) > 90).length,
    averageCapacity: Math.round(warehouseCells.filter(cell => cell.type === 'cell').reduce((acc, cell) => acc + (cell.capacity || 0), 0) / warehouseCells.filter(cell => cell.type === 'cell').length || 1),
    alerts: warehouseCells.filter(cell => cell.type === 'cell' && (cell.capacity || 0) > 90).length
  };
  // Handle cell click based on current mode
  const handleCellClick = (cell: any) => {
    if (isDragMode) {
      if (dragModeType === 'transfer') {
        // Transfer mode - select source and target cells for transferring goods
        if (!sourceCell) {
        // First click selects the source cell
        if (cell.type === 'cell' && (cell.currentAmount || 0) > 0) {
          setSourceCell(cell);
          showNotification(`Đã chọn ô nguồn: ${cell.code}`, 'info');
        } else {
          showNotification('Vui lòng chọn ô có hàng làm ô nguồn', 'warning');
        }
        } else {
          // Second click selects the target cell
          if (cell.id !== sourceCell.id && cell.type === 'cell') {
            setTargetCell(cell);
            setShowTransferModal(true);
          } else if (cell.id === sourceCell.id) {
            showNotification('Không thể chọn cùng một ô làm nguồn và đích', 'warning');
          } else {
            showNotification('Vui lòng chọn một ô hợp lệ làm đích', 'warning');
          }
        }
      } else {
        // Position mode - just select the cell to be handled by WarehouseGrid's drag and drop
        setSelectedCell(cell);
      }
    } else {
      // Normal mode, just show cell details
      // Add warehouseId to cell object
      const cellWithWarehouse = {
        ...cell,
        warehouseId: selectedWarehouseId
      };
      setSelectedCell(cellWithWarehouse);
    }
  };
  const handleFilterChange = (name: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };
  // Function to refresh the warehouse data
  const handleRefresh = async () => {
    try {
      // Load the latest data from API
      if (selectedWarehouseId) {
        await loadWarehouseData(selectedWarehouseId);
      }
      // Load the latest data from localStorage
      loadFromLocalStorage(selectedWarehouse);
      // Show notification that data has been refreshed
      showNotification(`✅ Dữ liệu ${selectedWarehouse} đã được làm mới từ server!`, 'success');
    } catch (error) {
      console.error('Error refreshing data:', error);
      showNotification('❌ Có lỗi xảy ra khi làm mới dữ liệu!', 'error');
    }
  };
  // Show config modal with selected warehouse
  const handleShowConfigModal = () => {
    setShowConfigModal(true);
  };

  // Handle create warehouse
  const handleCreateWarehouse = async (warehouseData: CreateWarehouseRequest) => {
    try {
      const response = await warehouseService.createWarehouse(warehouseData);
      console.log('Create warehouse response:', response);
      
      // Handle different response formats
      let warehouseId: number;
      let warehouseInfo: any = {};
      
      // Check if response indicates failure
      if (response && (response as any).success === false) {
        console.error('API returned failure:', (response as any).message);
        showNotification(`Lỗi từ server: ${(response as any).message}`, 'error');
        return;
      }
      
      if (response && typeof response === 'object') {
        // Direct response object
        warehouseId = (response as any).id || (response as any).warehouseId;
        warehouseInfo = response;
      } else if (response && (response as any).data) {
        // Response with data property
        warehouseId = (response as any).data.id || (response as any).data.warehouseId;
        warehouseInfo = (response as any).data;
      } else {
        console.error('Unexpected response format:', response);
        showNotification('Định dạng phản hồi không hợp lệ từ server', 'error');
        return;
      }
      
      if (!warehouseId || isNaN(warehouseId)) {
        console.error('No valid warehouse ID found in response:', response);
        showNotification('Không thể lấy ID kho từ server', 'error');
        return;
      }
      
      // Create warehouse object with the response data
      const newWarehouse: Warehouse = {
        id: warehouseId,
        name: warehouseInfo.name || warehouseData.name,
        description: warehouseInfo.description || warehouseData.description,
        width: warehouseInfo.width || warehouseData.width,
        height: warehouseInfo.height || warehouseData.height,
        isActive: warehouseInfo.isActive !== undefined ? warehouseInfo.isActive : true,
        createdAt: warehouseInfo.createdAt || new Date().toISOString(),
        updatedAt: undefined
      };
      
      console.log('New warehouse object:', newWarehouse);
      
      setWarehouses(prev => [...prev, newWarehouse]);
      setSelectedWarehouse(newWarehouse.name);
      setSelectedWarehouseId(newWarehouse.id);
      setShowCreateWarehouseModal(false);
      showNotification('Tạo kho mới thành công!', 'success');
      // Load data for the new warehouse
      await loadWarehouseData(newWarehouse.id);
    } catch (error) {
      console.error('Failed to create warehouse:', error);
      showNotification('Không thể tạo kho mới', 'error');
    }
  };

  // Handle delete warehouse
  const handleDeleteWarehouse = async () => {
    if (!selectedWarehouse) return;
    
    const currentWarehouse = warehouses.find(w => w.name === selectedWarehouse);
    if (!currentWarehouse) return;

    try {
      await warehouseService.deleteWarehouse(currentWarehouse.id);
      setWarehouses(prev => prev.filter(w => w.id !== currentWarehouse.id));
      
      // Switch to first available warehouse
      const remainingWarehouses = warehouses.filter(w => w.id !== currentWarehouse.id);
      if (remainingWarehouses.length > 0) {
        setSelectedWarehouse(remainingWarehouses[0].name);
        setSelectedWarehouseId(remainingWarehouses[0].id);
        await loadWarehouseData(remainingWarehouses[0].id);
      } else {
        setSelectedWarehouse('');
        setSelectedWarehouseId(null);
        setWarehouseCells([]);
        setWarehouseClusters([]);
      }
      
      showNotification('Xóa kho thành công!', 'success');
    } catch (error) {
      console.error('Failed to delete warehouse:', error);
      showNotification('Không thể xóa kho', 'error');
    }
  };
  // Handle grid size change - fixed to correctly handle rows and columns independently
  const handleGridSizeChange = async (rows: number, columns: number) => {
    console.log(`Grid size changed to ${rows} rows × ${columns} columns`);
    
    // Note: Database update is now handled by WarehouseConfigModal
    // This function only updates the frontend display
    
    // Generate new grid with specified dimensions
    const newCells: WarehouseCell[] = [];
    // Create a map of existing cells by position for data preservation
    const existingCellsMap = new Map();
    warehouseCells.forEach(cell => {
      const key = `${cell.position.y}-${cell.position.x}`;
      existingCellsMap.set(key, cell);
    });
    // Create grid with new dimensions
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const id = y * columns + x + 1;
        const code = `${String.fromCharCode(65 + y)}${(x + 1).toString().padStart(2, '0')}`;
        const key = `${y}-${x}`;
        // Check if this position had an existing cell
        if (existingCellsMap.has(key) && x < columns && y < rows) {
          // Use existing cell data but update ID and code
          const existingCell = existingCellsMap.get(key);
          newCells.push({
            ...existingCell,
            id,
            code,
            position: {
              x,
              y
            }
          });
        } else {
          // Create a new cell
          newCells.push({
            id,
            code,
            type: 'cell',
            position: {
              x,
              y
            },
            clusterId: null,
            product: null,
            capacity: 0,
            status: 'empty',
            dimensions: '2.5m x 3m',
            currentAmount: 0,
            maxCapacity: 1000,
            temperature: 25 + Math.floor(Math.random() * 5),
            humidity: 45 + Math.floor(Math.random() * 20),
            lotNumber: null,
            productionDate: null,
            expiryDate: null,
            supplier: null,
            lastUpdated: null,
            staffResponsible: [],
            recentActivities: []
          });
        }
      }
    }
    // Update original cell types for new grid
    const newOriginalTypes: Record<number, string> = {};
    newCells.forEach(cell => {
      newOriginalTypes[cell.id] = cell.type;
    });
    setOriginalCellTypes(newOriginalTypes);
    // Update clusters to remove references to cells that no longer exist
    const maxCellId = rows * columns;
    const updatedClusters = warehouseClusters.map(cluster => ({
      ...cluster,
      cells: cluster.cells.filter(cellId => cellId <= maxCellId)
    }));
    // Update state
    setWarehouseCells(newCells);
    setWarehouseClusters(updatedClusters);
    // Save the updated layout to localStorage
    saveToLocalStorage(newCells, updatedClusters, newOriginalTypes, selectedWarehouse);
    // Note: Success notification is now handled by WarehouseConfigModal
  };
  // New functions for the added features
  // Toggle drag mode
  const toggleDragMode = (mode: 'position' | 'transfer' = 'position') => {
    if (isDragMode && dragModeType === mode) {
      // Turn off drag mode if clicking the same mode button
      setIsDragMode(false);
      setDragModeType('position');
      setSourceCell(null);
      setTargetCell(null);
      showNotification('Đã tắt chế độ kéo thả.', 'info');
    } else {
      // Turn on drag mode with the selected mode
      setIsDragMode(true);
      setDragModeType(mode);
      setSourceCell(null);
      setTargetCell(null);
      if (mode === 'position') {
        showNotification('Đã bật chế độ kéo thả vị trí. Kéo các ô để hoán đổi vị trí.', 'info');
      } else {
        showNotification('Đã bật chế độ chuyển hàng. Chọn ô nguồn và ô đích để chuyển hàng.', 'info');
      }
    }
  };
  // Handle cluster creation
  const handleCreateCluster = (cluster: Omit<Cluster, 'cells'>) => {
    const newCluster: Cluster = {
      ...cluster,
      cells: []
    };
    setWarehouseClusters([...warehouseClusters, newCluster]);
    saveToLocalStorage(warehouseCells, [...warehouseClusters, newCluster], originalCellTypes, selectedWarehouse);
    showNotification(`Đã tạo cụm mới: ${cluster.name}`, 'success');
  };
  // Handle creating a new cluster from modal
  const handleCreateClusterFromModal = () => {
    if (!newCluster.name.trim()) {
      showNotification('Vui lòng nhập tên cụm', 'warning');
      return;
    }
    const clusterId = `cluster-${Date.now()}`;
    const cluster = {
      id: clusterId,
      name: newCluster.name,
      color: newCluster.color,
      cells: []
    };
    handleCreateCluster(cluster);
    setShowCreateClusterModal(false);
    setNewCluster({
      name: '',
      color: '#3b82f6'
    });
  };
  // Handle cluster update
  const handleUpdateCluster = (updatedCluster: Cluster) => {
    const newClusters = warehouseClusters.map(cluster => cluster.id === updatedCluster.id ? updatedCluster : cluster);
    setWarehouseClusters(newClusters);
    saveToLocalStorage(warehouseCells, newClusters, originalCellTypes, selectedWarehouse);
    showNotification(`Đã cập nhật cụm: ${updatedCluster.name}`, 'success');
  };
  // Handle cluster deletion
  const handleDeleteCluster = (clusterId: string) => {
    // Find the cluster to be deleted
    const clusterToDelete = warehouseClusters.find(c => c.id === clusterId);
    if (!clusterToDelete) return;
    // Update cells to remove the cluster association
    const updatedCells = warehouseCells.map(cell => {
      if (cell.clusterId === clusterId) {
        return {
          ...cell,
          clusterId: null
        };
      }
      return cell;
    });
    // Remove the cluster
    const newClusters = warehouseClusters.filter(cluster => cluster.id !== clusterId);
    setWarehouseCells(updatedCells);
    setWarehouseClusters(newClusters);
    saveToLocalStorage(updatedCells, newClusters, originalCellTypes, selectedWarehouse);
    showNotification(`Đã xóa cụm: ${clusterToDelete.name}`, 'success');
  };
  // Empty a cell
  const handleEmptyCell = () => {
    if (!selectedCell) {
      showNotification('Vui lòng chọn một ô để làm trống', 'warning');
      return;
    }
    // Confirm before emptying
    showNotification(`Bạn có chắc chắn muốn làm trống ô ${selectedCell.code}?`, 'warning', true, () => {
      // Update the cell to empty it
      const updatedCells = warehouseCells.map(cell => {
        if (cell.id === selectedCell.id) {
          return {
            ...cell,
            product: null,
            capacity: 0,
            status: 'empty',
            currentAmount: 0,
            lotNumber: null,
            productionDate: null,
            expiryDate: null,
            supplier: null,
            lastUpdated: new Date().toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            recentActivities: [{
              activity: 'Làm trống ô',
              time: new Date().toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }),
              user: currentUser?.username || 'Người dùng hệ thống',
              completed: true
            }, ...(cell.recentActivities || []).slice(0, 2)]
          };
        }
        return cell;
      });
      setWarehouseCells(updatedCells);
      setSelectedCell(null);
      // Save to localStorage
      saveToLocalStorage(updatedCells, warehouseClusters, originalCellTypes, selectedWarehouse);
      showNotification(`Đã làm trống ô ${selectedCell.code} thành công`, 'success');
    });
  };
  // Handle transfer of goods between cells
  const handleTransferGoods = () => {
    if (!sourceCell || !targetCell || transferAmount <= 0) {
      showNotification('Vui lòng chọn ô nguồn, ô đích và số lượng hợp lệ', 'error');
      return;
    }
    if (transferAmount > (sourceCell.currentAmount || 0)) {
      showNotification('Số lượng chuyển không thể lớn hơn số lượng hiện có', 'error');
      return;
    }
    const updatedCells = warehouseCells.map(cell => {
      if (cell.id === sourceCell.id) {
        const newAmount = (cell.currentAmount || 0) - transferAmount;
        const newCapacity = Math.round(newAmount / (cell.maxCapacity || 1000) * 100);
        const newStatus = newCapacity === 0 ? 'empty' : newCapacity < 40 ? 'low' : newCapacity < 70 ? 'medium' : newCapacity < 90 ? 'high' : 'full';
        return {
          ...cell,
          currentAmount: newAmount,
          capacity: newCapacity,
          status: newStatus,
          lastUpdated: new Date().toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }),
          recentActivities: [{
            activity: `Chuyển ${transferAmount} ${cell.unit || 'đơn vị'} sang ô ${targetCell.code}`,
            time: new Date().toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            user: currentUser?.username || 'Người dùng hệ thống',
            completed: true
          }, ...(cell.recentActivities || []).slice(0, 2)]
        };
      }
      if (cell.id === targetCell.id) {
        const newAmount = (cell.currentAmount || 0) + transferAmount;
        const newMaxCapacity = cell.maxCapacity || 1000;
        const newCapacity = Math.round(newAmount / newMaxCapacity * 100);
        const newStatus = newCapacity === 0 ? 'empty' : newCapacity < 40 ? 'low' : newCapacity < 70 ? 'medium' : newCapacity < 90 ? 'high' : 'full';
        return {
          ...cell,
          product: cell.product || sourceCell.product,
          currentAmount: newAmount,
          maxCapacity: newMaxCapacity,
          capacity: newCapacity,
          status: newStatus,
          lotNumber: cell.lotNumber || sourceCell.lotNumber,
          productionDate: cell.productionDate || sourceCell.productionDate,
          expiryDate: cell.expiryDate || sourceCell.expiryDate,
          supplier: cell.supplier || sourceCell.supplier,
          lastUpdated: new Date().toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }),
          recentActivities: [{
            activity: `Nhận ${transferAmount} ${sourceCell.unit || 'đơn vị'} từ ô ${sourceCell.code}`,
            time: new Date().toLocaleDateString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            user: currentUser?.username || 'Người dùng hệ thống',
            completed: true
          }, ...(cell.recentActivities || []).slice(0, 2)]
        };
      }
      return cell;
    });
    setWarehouseCells(updatedCells);
    setSourceCell(null);
    setTargetCell(null);
    setTransferAmount(0);
    setShowTransferModal(false);
    setIsDragMode(false);
    // Save to localStorage
    saveToLocalStorage(updatedCells, warehouseClusters, originalCellTypes, selectedWarehouse);
    showNotification('Đã chuyển hàng thành công', 'success');
  };
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCwIcon className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p>Đang tải dữ liệu kho...</p>
        </div>
      </div>
    );
  }

  return <DndProvider backend={HTML5Backend}>
      <div className="w-full px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Quản lý kho hàng</h1>
          <div className="flex space-x-2">
            {isButtonVisible('btn_create_warehouse') && <button className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={() => setShowCreateWarehouseModal(true)}>
                <PlusIcon className="h-5 w-5 mr-2" />
                Tạo kho mới
              </button>}
            {isButtonVisible('btn_delete_warehouse') && selectedWarehouse && <button className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleDeleteWarehouse}>
                <TrashIcon className="h-5 w-5 mr-2" />
                Xóa kho
              </button>}
            {isButtonVisible('btn_warehouse_config') && <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleShowConfigModal}>
                <SettingsIcon className="h-5 w-5 mr-2" />
                Tùy chỉnh kho
              </button>}
            {isButtonVisible('btn_permissions') && <button className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={() => setShowPermissionsModal(true)}>
                <UsersIcon className="h-5 w-5 mr-2" />
                Phân quyền
              </button>}
            <button className="bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={() => setShowDashboardToggle(true)}>
                <SettingsIcon className="h-5 w-5 mr-2" />
                Ẩn/Hiện Tổng quan
              </button>
            {isButtonVisible('btn_production') && <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={() => setShowProductionControlModal(true)}>
                <SlashIcon className="h-5 w-5 mr-2" />
                Sản xuất
              </button>}
          </div>
        </div>
        {/* Enhanced Notification System */}
        {notification.show && <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="absolute inset-0 bg-black bg-opacity-50"></div>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 relative z-10 overflow-hidden">
              <div className="p-6 text-center">
                {notification.type === 'success' && <CheckCircleIcon className="h-12 w-12 mx-auto text-green-500 mb-4" />}
                {notification.type === 'error' && <XCircleIcon className="h-12 w-12 mx-auto text-red-500 mb-4" />}
                {notification.type === 'warning' && <AlertCircleIcon className="h-12 w-12 mx-auto text-amber-500 mb-4" />}
                {notification.type === 'info' && <AlertCircleIcon className="h-12 w-12 mx-auto text-blue-500 mb-4" />}
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {notification.type === 'success' && 'Thành công'}
                  {notification.type === 'error' && 'Lỗi'}
                  {notification.type === 'warning' && 'Cảnh báo'}
                  {notification.type === 'info' && 'Thông báo'}
                </h3>
                <p className="text-gray-700">{notification.message}</p>
                {notification.requiresConfirmation && <div className="mt-6 flex justify-center space-x-3">
                    <button onClick={() => setNotification(prev => ({
                ...prev,
                show: false
              }))} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                      Hủy
                    </button>
                    <button onClick={handleConfirmNotification} className="px-4 py-2 bg-[#913d3e] text-white rounded-md hover:bg-[#7d3334]">
                      OK
                    </button>
                  </div>}
                {!notification.requiresConfirmation && <button onClick={() => setNotification(prev => ({
              ...prev,
              show: false
            }))} className="mt-6 px-8 py-2 bg-[#913d3e] text-white rounded-full hover:bg-[#7d3334] transition-colors">
                    OK
                  </button>}
              </div>
            </div>
          </div>}
        {/* Warehouse Selection and Actions */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="p-4 border-b">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kho hàng:
                  </label>
                  <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={selectedWarehouse} onChange={async (e) => {
                    const warehouseName = e.target.value;
                    setSelectedWarehouse(warehouseName);
                    const warehouse = warehouses.find(w => w.name === warehouseName);
                    if (warehouse) {
                      setSelectedWarehouseId(warehouse.id);
                      await loadWarehouseData(warehouse.id);
                    }
                  }}>
                    {Array.isArray(warehouses) && warehouses.length > 0 ? warehouses.map(warehouse => (
                      <option key={warehouse.id} value={warehouse.name}>
                        {warehouse.name} ({warehouse.width}x{warehouse.height})
                      </option>
                    )) : (
                      <option key="no-warehouse" value="">Không có kho nào</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Chế độ xem:
                  </label>
                  <div className="flex border border-gray-300 rounded-md overflow-hidden">
                    <button className={`px-3 py-1.5 flex items-center ${viewMode === 'grid' ? 'bg-indigo-100 text-indigo-700' : 'bg-white text-gray-700'}`} onClick={() => setViewMode('grid')}>
                      <GridIcon className="h-4 w-4 mr-1" />
                      Lưới
                    </button>
                    <button className={`px-3 py-1.5 flex items-center ${viewMode === 'list' ? 'bg-indigo-100 text-indigo-700' : 'bg-white text-gray-700'}`} onClick={() => setViewMode('list')}>
                      <ListIcon className="h-4 w-4 mr-1" />
                      Danh sách
                    </button>
                  </div>
                </div>
                {/* Search bar - Only show if user has permission */}
                {hasPermission('view_warehouse') && <div className="relative">
                    <Search className="absolute left-3 top-9 h-4 w-4 text-gray-400" />
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tìm kiếm:
                    </label>
                    <input type="text" placeholder="Tìm kiếm vị trí, sản phẩm..." className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  </div>}
                {/* Refresh button - Only show if user has permission */}
                {hasPermission('view_warehouse') && <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Làm mới:
                    </label>
                    <button 
                      className="bg-green-50 text-green-700 px-4 py-1.5 rounded-md flex items-center text-sm hover:bg-green-100 transition-colors" 
                      onClick={handleRefresh}
                    >
                      <RefreshCwIcon className="h-4 w-4 mr-1" />
                      Làm mới sơ đồ
                    </button>
                  </div>}
              </div>
              <div className="flex space-x-2">
                {isButtonVisible('btn_filter') && <button className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-blue-100" onClick={() => setShowFilters(!showFilters)}>
                    <FilterIcon className="h-4 w-4 mr-1" />
                    Bộ lọc
                  </button>}
                {isButtonVisible('btn_import') && <button className="bg-green-50 text-green-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-green-100" onClick={() => setShowImportModal(true)}>
                    <UploadIcon className="h-4 w-4 mr-1" />
                    Nhập kho
                  </button>}
                {isButtonVisible('btn_export') && <button className="bg-red-50 text-red-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-red-100" onClick={() => setShowExportModal(true)}>
                    <DownloadIcon className="h-4 w-4 mr-1" />
                    Xuất kho
                  </button>}
                {isButtonVisible('btn_maintenance') && <button className="bg-amber-50 text-amber-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-amber-100" onClick={() => setShowMaintenanceModal(true)}>
                    <WrenchIcon className="h-4 w-4 mr-1" />
                    Bảo trì
                  </button>}
                {isButtonVisible('btn_maintenance') && <button className="bg-orange-50 text-orange-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-orange-100" onClick={() => setShowMaintenanceManagement(true)}>
                    <SettingsIcon className="h-4 w-4 mr-1" />
                    Quản lý bảo trì
                  </button>}
                {isButtonVisible('btn_inventory') && <button className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-indigo-100" onClick={() => setShowInventoryCheckModal(true)}>
                    <ClipboardListIcon className="h-4 w-4 mr-1" />
                    Kiểm kê
                  </button>}
                {isButtonVisible('btn_inventory') && <button className="bg-purple-50 text-purple-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-purple-100" onClick={() => setShowInventoryManagement(true)}>
                    <ListIcon className="h-4 w-4 mr-1" />
                    Quản lý kiểm kê
                  </button>}
                {isButtonVisible('btn_refresh') && <button className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-gray-200" onClick={handleRefresh}>
                    <RefreshCwIcon className="h-4 w-4 mr-1" />
                    Làm mới
                  </button>}
              </div>
            </div>
          </div>
          {/* Filters */}
          {showFilters && selectedWarehouseId && (
            <WarehouseFilters 
              warehouseId={selectedWarehouseId}
              filters={filters} 
              onFilterChange={handleFilterChange} 
              onClose={() => setShowFilters(false)} 
            />
          )}
        </div>
        {/* Stats */}
        <WarehouseStats stats={calculatedStats} />
        {/* New feature buttons */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">
            Thao tác nâng cao:
          </h3>
          <div className="flex flex-wrap gap-2">
            {isButtonVisible('btn_drag_position') && <button className={`px-4 py-2 rounded-md flex items-center text-sm ${isDragMode && dragModeType === 'position' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`} onClick={() => toggleDragMode('position')}>
                <GripIcon className="h-4 w-4 mr-1" />
                {isDragMode && dragModeType === 'position' ? 'Tắt chế độ kéo thả vị trí' : 'Kéo thả vị trí'}
              </button>}
            {isButtonVisible('btn_transfer') && <button className={`px-4 py-2 rounded-md flex items-center text-sm ${isDragMode && dragModeType === 'transfer' ? 'bg-green-600 text-white' : 'bg-green-50 text-green-700 hover:bg-green-100'}`} onClick={() => toggleDragMode('transfer')}>
                <MoveIcon className="h-4 w-4 mr-1" />
                {isDragMode && dragModeType === 'transfer' ? 'Tắt chế độ chuyển hàng' : 'Chuyển hàng'}
              </button>}
            {isButtonVisible('btn_manage_cluster') && <button className="bg-purple-50 text-purple-700 px-4 py-2 rounded-md flex items-center text-sm hover:bg-purple-100" onClick={() => setShowClusterManager(true)}>
                <LayersIcon className="h-4 w-4 mr-1" />
                Quản lý cụm
              </button>}
            {isButtonVisible('btn_create_cluster') && <button className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-md flex items-center text-sm hover:bg-indigo-100" onClick={() => setShowCreateClusterModal(true)}>
                <FolderPlusIcon className="h-4 w-4 mr-1" />
                Tạo cụm mới
              </button>}
            {isButtonVisible('btn_empty_cell') && <button className="bg-red-50 text-red-700 px-4 py-2 rounded-md flex items-center text-sm hover:bg-red-100" onClick={handleEmptyCell} disabled={!selectedCell}>
                <TrashIcon className="h-4 w-4 mr-1" />
                Làm trống ô
              </button>}
          </div>
          {isDragMode && dragModeType === 'position' && <div className="mt-3 p-3 bg-blue-50 rounded-md text-sm text-blue-700">
              <p className="font-medium">Chế độ kéo thả vị trí đang bật</p>
              <p className="mt-1">
                Kéo và thả các ô để thay đổi vị trí của chúng. Vị trí sẽ được
                hoán đổi.
              </p>
            </div>}
          {isDragMode && dragModeType === 'transfer' && <div className="mt-3 p-3 bg-green-50 rounded-md text-sm text-green-700">
              <p className="font-medium">Chế độ chuyển hàng đang bật</p>
              <p className="mt-1">
                {!sourceCell ? '1. Chọn ô nguồn (có hàng) để bắt đầu.' : '2. Chọn ô đích để hoàn tất chuyển hàng.'}
              </p>
              {sourceCell && <div className="mt-2 p-2 bg-white rounded border border-green-200">
                  <p className="font-medium">
                    Đã chọn ô nguồn: {sourceCell.code}
                  </p>
                  <p>Sản phẩm: {sourceCell.product || 'Không có'}</p>
                  <p>
                    Số lượng: {sourceCell.currentAmount || 0}{' '}
                    {sourceCell.unit || 'đơn vị'}
                  </p>
                </div>}
            </div>}
        </div>
        {/* Legend */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Chú thích:</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center">
              <div className="w-4 h-4 bg-gray-100 border border-gray-200 rounded mr-2"></div>
              <span className="text-sm text-gray-600">Trống</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-green-100 border border-green-300 rounded mr-2"></div>
              <span className="text-sm text-gray-600">Thấp (10-39%)</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded mr-2"></div>
              <span className="text-sm text-gray-600">Trung bình (40-69%)</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded mr-2"></div>
              <span className="text-sm text-gray-600">Cao (70-89%)</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-red-100 border border-red-300 rounded mr-2"></div>
              <span className="text-sm text-gray-600">Đầy (90-100%)</span>
            </div>
          </div>
          {/* Cluster legend */}
          {warehouseClusters.length > 0 && <div className="mt-4">
              <h4 className="text-sm font-medium mb-2">Cụm:</h4>
              <div className="flex flex-wrap gap-4">
                {warehouseClusters.map(cluster => <div key={cluster.id} className="flex items-center">
                    <div className="w-4 h-4 rounded mr-2" style={{
                backgroundColor: cluster.color
              }}></div>
                    <span className="text-sm text-gray-600">
                      {cluster.name} ({cluster.cells.length} ô)
                    </span>
                  </div>)}
              </div>
            </div>}
        </div>
        {/* Sơ đồ kho - KHÔNG động đến */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium">
              Sơ đồ kho: {selectedWarehouse}
            </h2>
            <div className="flex items-center space-x-2 text-sm">
              <span className="text-gray-500">
                Tổng số vị trí: {filteredCells.length}
              </span>
              <span className="text-gray-300">|</span>
              <span className="flex items-center">
                <CheckCircleIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-gray-500">
                  Có hàng: {filteredCells.filter(c => (c.capacity || 0) > 0).length}
                </span>
              </span>
              <span className="text-gray-300">|</span>
              <span className="flex items-center">
                <XCircleIcon className="h-4 w-4 text-gray-500 mr-1" />
                <span className="text-gray-500">
                  Trống: {filteredCells.filter(c => (c.capacity || 0) === 0).length}
                </span>
              </span>
              <span className="text-gray-300">|</span>
              <span className="flex items-center">
                <AlertCircleIcon className="h-4 w-4 text-red-500 mr-1" />
                <span className="text-gray-500">
                  Cảnh báo:{' '}
                  {filteredCells.filter(c => (c.capacity || 0) > 90).length}
                </span>
              </span>
            </div>
          </div>
          {viewMode === 'grid' ? <WarehouseGrid cells={filteredCells} onCellClick={handleCellClick} /> : <WarehouseList cells={filteredCells} onCellClick={handleCellClick} userRole={currentUser?.role || ''} />}
        </div>
        
        {/* Form Tổng quan - Chỉ hiển thị khi có permission */}
        {permissionsLoaded && hasPermission('view_dashboard') && (
          <div className="bg-blue-50 rounded-lg shadow-sm p-6 mb-6 border-l-4 border-blue-500">
            <div className="flex items-center mb-4">
              <div className="bg-blue-500 text-white p-2 rounded-lg mr-3">
                <LayoutDashboardIcon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-medium text-blue-900">
                Form Tổng quan
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="font-medium text-gray-900 mb-2">Thống kê tổng quan</h3>
                <p className="text-sm text-gray-600">Đây là form tổng quan được hiển thị khi có permission view_dashboard</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="font-medium text-gray-900 mb-2">Báo cáo nhanh</h3>
                <p className="text-sm text-gray-600">Các báo cáo quan trọng nhất</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm">
                <h3 className="font-medium text-gray-900 mb-2">Hoạt động gần đây</h3>
                <p className="text-sm text-gray-600">Lịch sử hoạt động mới nhất</p>
              </div>
            </div>
          </div>
        )}
        {/* Cell Details Modal */}
        {selectedCell && !isDragMode && <WarehouseCellDetails cell={selectedCell} onClose={() => setSelectedCell(null)} userRole={currentUser?.role || ''} />}
        {/* Import Modal */}
        {showImportModal && <CreateImportOrderForm onClose={() => setShowImportModal(false)} onSuccess={() => setShowImportModal(false)} preSelectedWarehouseId={selectedWarehouseId || undefined} />}
        {/* Export Modal */}
        {showExportModal && <CreateExportOrderForm onClose={() => setShowExportModal(false)} onSuccess={() => setShowExportModal(false)} preSelectedWarehouseId={selectedWarehouseId || undefined} />}
        {/* Maintenance Modal */}
        {showMaintenanceModal && <MaintenanceModal 
          onClose={() => setShowMaintenanceModal(false)} 
          warehouse={selectedWarehouse} 
          warehouseId={selectedWarehouseId || undefined}
          warehouseCellId={selectedCell?.id}
        />}
        {/* Inventory Check Modal */}
        {showInventoryCheckModal && <InventoryCheckModal 
          onClose={() => setShowInventoryCheckModal(false)} 
          warehouse={selectedWarehouse} 
          warehouseId={selectedWarehouseId || 1}
        />}
        {/* Inventory Management Modal */}
        {showInventoryManagement && <InventoryManagementModal 
          onClose={() => setShowInventoryManagement(false)} 
          warehouseId={selectedWarehouseId || 1}
        />}
        {/* Maintenance Management Modal */}
        {showMaintenanceManagement && <MaintenanceManagementModal 
          onClose={() => setShowMaintenanceManagement(false)} 
          warehouseId={selectedWarehouseId || undefined}
        />}
        {/* Warehouse Config Modal */}
        {showConfigModal && <WarehouseConfigModal 
          onClose={() => setShowConfigModal(false)} 
          onSave={async (config) => {
            console.log('Saved config:', config);
            setShowConfigModal(false);
            // Update grid size and reload warehouse data
            handleGridSizeChange(config.gridRows, config.gridColumns);
            // Reload warehouse data to get updated cells from database
            if (selectedWarehouseId) {
              await loadWarehouseData(selectedWarehouseId);
            }
          }} 
          warehouseId={selectedWarehouseId || undefined} 
          warehouseData={warehouses.find(w => w.id === selectedWarehouseId)}
          onGridSizeChange={handleGridSizeChange} 
        />}
        {/* Permissions Modal */}
        {showPermissionsModal && <PermissionsModal onClose={() => setShowPermissionsModal(false)} onSave={async (permissionsData) => {
        console.log('Saved permissions:', permissionsData);
        setShowPermissionsModal(false);
        
        // Force page reload immediately to ensure UI updates
        window.location.reload();
      }} />}
      
      {/* Dashboard Permission Toggle Modal */}
      {showDashboardToggle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-orange-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-semibold">Ẩn/Hiện Form Tổng quan</h2>
              <button
                onClick={() => setShowDashboardToggle(false)}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <DashboardPermissionToggle />
            </div>
          </div>
        </div>
      )}
        {/* Production Control Modal */}
        {showProductionControlModal && <ProductionControlModal onClose={() => setShowProductionControlModal(false)} onSave={machines => {
        console.log('Saved machine settings:', machines);
        setShowProductionControlModal(false);
        showNotification('Đã lưu cài đặt sản xuất thành công!', 'success');
      }} />}
        {/* Cluster Manager Modal */}
        {showClusterManager && <ClusterManager clusters={warehouseClusters} onClose={() => setShowClusterManager(false)} onCreateCluster={handleCreateCluster} onUpdateCluster={handleUpdateCluster} onDeleteCluster={handleDeleteCluster} />}
        {/* Create Cluster Modal */}
        {showCreateClusterModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
              <div className="bg-purple-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
                <h2 className="text-xl font-semibold">Tạo cụm mới</h2>
                <button onClick={() => setShowCreateClusterModal(false)} className="text-white hover:text-gray-200">
                  <XIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên cụm:
                  </label>
                  <input type="text" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500" value={newCluster.name} onChange={e => setNewCluster({
                ...newCluster,
                name: e.target.value
              })} placeholder="Nhập tên cụm..." />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Màu cụm:
                  </label>
                  <div className="flex items-center">
                    <input type="color" className="h-10 w-10 rounded border border-gray-300 cursor-pointer" value={newCluster.color} onChange={e => setNewCluster({
                  ...newCluster,
                  color: e.target.value
                })} />
                    <span className="ml-3 text-sm text-gray-500">
                      {newCluster.color}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-8 gap-2">
                    {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#6366f1'].map(color => <div key={color} className={`h-6 w-6 rounded-full cursor-pointer hover:scale-110 transition-transform ${newCluster.color === color ? 'ring-2 ring-offset-2 ring-gray-500' : ''}`} style={{
                  backgroundColor: color
                }} onClick={() => setNewCluster({
                  ...newCluster,
                  color
                })} />)}
                  </div>
                </div>
                <div className="flex justify-end space-x-3">
                  <button onClick={() => setShowCreateClusterModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                    Hủy
                  </button>
                  <button onClick={handleCreateClusterFromModal} className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700">
                    Tạo cụm
                  </button>
                </div>
              </div>
            </div>
          </div>}
        {/* Transfer Goods Modal */}
        {showTransferModal && sourceCell && targetCell && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
              <div className="bg-blue-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
                <h2 className="text-xl font-semibold">Chuyển hàng</h2>
                <button onClick={() => {
              setShowTransferModal(false);
              setSourceCell(null);
              setTargetCell(null);
              setTransferAmount(0);
            }} className="text-white hover:text-gray-200">
                  <XIcon className="h-6 w-6" />
                </button>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <h3 className="font-medium mb-2">Từ ô:</h3>
                    <div className="text-sm">
                      <p>
                        <span className="font-medium">Mã:</span>{' '}
                        {sourceCell.code}
                      </p>
                      <p>
                        <span className="font-medium">Sản phẩm:</span>{' '}
                        {sourceCell.product || 'Không có'}
                      </p>
                      <p>
                        <span className="font-medium">Số lượng:</span>{' '}
                        {sourceCell.currentAmount} {sourceCell.unit || 'đơn vị'}
                      </p>
                    </div>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <h3 className="font-medium mb-2">Đến ô:</h3>
                    <div className="text-sm">
                      <p>
                        <span className="font-medium">Mã:</span>{' '}
                        {targetCell.code}
                      </p>
                      <p>
                        <span className="font-medium">Sản phẩm:</span>{' '}
                        {targetCell.product || 'Không có'}
                      </p>
                      <p>
                        <span className="font-medium">Số lượng:</span>{' '}
                        {targetCell.currentAmount || 0}{' '}
                        {targetCell.unit || 'đơn vị'}                       </p>
                    </div>
                  </div>
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng cần chuyển:
                  </label>
                  <input type="number" min="1" max={sourceCell.currentAmount || 0} value={transferAmount} onChange={e => setTransferAmount(parseInt(e.target.value) || 0)} className="border border-gray-300 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <p className="text-sm text-gray-500 mt-1">
                    Tối đa: {sourceCell.currentAmount || 0}{' '}
                    {sourceCell.unit || 'đơn vị'}
                  </p>
                </div>
                <div className="flex justify-end space-x-3">
                  <button onClick={() => {
                setShowTransferModal(false);
                setSourceCell(null);
                setTargetCell(null);
                setTransferAmount(0);
              }} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                    Hủy
                  </button>
                  <button onClick={handleTransferGoods} disabled={transferAmount <= 0 || transferAmount > (sourceCell.currentAmount || 0)} className={`px-4 py-2 bg-blue-600 text-white rounded-md ${transferAmount <= 0 || transferAmount > (sourceCell.currentAmount || 0) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}>
                    Xác nhận chuyển
                  </button>
                </div>
              </div>
            </div>
          </div>}

        {/* Create Warehouse Modal */}
        {showCreateWarehouseModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">Tạo kho mới</h2>
                <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              const warehouseData: CreateWarehouseRequest = {
                name: formData.get('name') as string,
                description: formData.get('description') as string,
                address: formData.get('address') as string,
                width: parseInt(formData.get('width') as string) || 10,
                height: parseInt(formData.get('height') as string) || 4
              };
              handleCreateWarehouse(warehouseData);
            }}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên kho
                      </label>
                      <input type="text" name="name" required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mô tả
                      </label>
                      <textarea name="description" rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Địa chỉ
                      </label>
                      <input type="text" name="address" required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Số cột
                        </label>
                        <input type="number" name="width" min="1" max="20" defaultValue={10} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Số hàng
                        </label>
                        <input type="number" name="height" min="1" max="20" defaultValue={4} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 mt-6">
                    <button type="button" onClick={() => setShowCreateWarehouseModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                      Hủy
                    </button>
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                      Tạo kho
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>}
      </div>
    </DndProvider>;
};
export default WarehouseManagement;






