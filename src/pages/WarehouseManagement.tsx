import React, { useEffect, useState, useId } from 'react';
import { FilterIcon, PlusIcon, UploadIcon, DownloadIcon, WrenchIcon, ClipboardListIcon, RefreshCwIcon, SettingsIcon, ListIcon, GridIcon, UsersIcon, SlashIcon, Search, CheckCircleIcon, XCircleIcon, AlertCircleIcon, XIcon, MoveIcon, TrashIcon, LayersIcon, GripIcon, ArrowRightIcon, FolderPlusIcon } from 'lucide-react';
import WarehouseGrid from '../components/warehouse/WarehouseGrid';
import WarehouseList from '../components/warehouse/WarehouseList';
import WarehouseStats from '../components/warehouse/WarehouseStats';
import WarehouseFilters from '../components/warehouse/WarehouseFilters';
import WarehouseCellDetails from '../components/warehouse/WarehouseCellDetails';
import ImportModal from '../components/warehouse/ImportModal';
import ExportModal from '../components/warehouse/ExportModal';
import MaintenanceModal from '../components/warehouse/MaintenanceModal';
import InventoryCheckModal from '../components/warehouse/InventoryCheckModal';
import WarehouseConfigModal from '../components/modals/WarehouseConfigModal';
import PermissionsModal from '../components/modals/PermissionsModal';
import ProductionControlModal from '../components/modals/ProductionControlModal';
import ClusterManager from '../components/warehouse/ClusterManager';
import { useUser } from '../context/UserContext';
import { usePermission } from '../context/PermissionContext';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Navigate } from 'react-router-dom';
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
  temperature?: number;
  humidity?: number;
  lotNumber?: string | null;
  productionDate?: string | null;
  expiryDate?: string | null;
  supplier?: string | null;
  lastUpdated?: string | null;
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
    isButtonVisible
  } = usePermission();
  // Check if user has permission to access this page
  if (!hasPermission('view_warehouse')) {
    return <Navigate to="/dashboard" replace />;
  }
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedWarehouse, setSelectedWarehouse] = useState('Kho A');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCell, setSelectedCell] = useState<any>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [showInventoryCheckModal, setShowInventoryCheckModal] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showProductionControlModal, setShowProductionControlModal] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    product: 'all',
    capacity: 'all'
  });
  const warehouses = ['Kho A', 'Kho B', 'Kho C', 'Kho D', 'Kho E'];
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
  // Initialize mock data on component mount
  useEffect(() => {
    // Generate mock data for cells if none exist
    if (warehouseCells.length === 0) {
      const initialCells = generateMockCells();
      setWarehouseCells(initialCells);
      // Store original cell types
      const origTypes: Record<number, string> = {};
      initialCells.forEach(cell => {
        origTypes[cell.id] = cell.type;
      });
      setOriginalCellTypes(origTypes);
      // Generate initial clusters
      const initialClusters: Cluster[] = [{
        id: 'cluster-1',
        name: 'Khu vực A',
        color: '#3b82f6',
        cells: [1, 2, 3, 11, 12, 13]
      }, {
        id: 'cluster-2',
        name: 'Khu vực B',
        color: '#10b981',
        cells: [88, 89, 98, 99]
      }];
      setWarehouseClusters(initialClusters);
      // Try to load from localStorage
      loadFromLocalStorage(selectedWarehouse);
    }
  }, []);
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
  // Generate mock data for cells
  const generateMockCells = (): WarehouseCell[] => {
    return Array(100).fill(0).map((_, i) => {
      const row = Math.floor(i / 10) + 1;
      const col = i % 10 + 1;
      const code = `${String.fromCharCode(64 + row)}${col.toString().padStart(2, '0')}`;
      const capacity = Math.floor(Math.random() * 101);
      const status = capacity === 0 ? 'empty' : capacity < 40 ? 'low' : capacity < 70 ? 'medium' : capacity < 90 ? 'high' : 'full';
      return {
        id: i + 1,
        code,
        type: 'cell',
        position: {
          x: col - 1,
          y: row - 1
        },
        dimensions: '2.5m x 3m',
        product: capacity > 0 ? ['NPK 16-16-8', 'Ure', 'DAP', 'Kali', 'Lân', 'Quick'][i % 6] : null,
        capacity,
        status,
        currentAmount: capacity > 0 ? Math.floor(capacity * 10) : 0,
        maxCapacity: 1000,
        temperature: 25 + Math.floor(Math.random() * 5),
        humidity: 45 + Math.floor(Math.random() * 20),
        lotNumber: capacity > 0 ? `LOT-${2023}-${1000 + i}` : null,
        productionDate: capacity > 0 ? '2023-05-15' : null,
        expiryDate: capacity > 0 ? '2025-05-15' : null,
        supplier: capacity > 0 ? ['Công ty A', 'Công ty B', 'Công ty C'][i % 3] : null,
        lastUpdated: capacity > 0 ? '15/05/2023 08:30' : null,
        staffResponsible: capacity > 0 ? [{
          id: `NV${1000 + i % 5}`,
          name: ['Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C', 'Phạm Thị D', 'Hoàng Văn E'][i % 5],
          present: i % 3 !== 0
        }] : [],
        recentActivities: capacity > 0 ? [{
          activity: 'Kiểm kê hàng tồn',
          time: '15/05/2023 14:30',
          user: 'Nguyễn Văn Minh',
          completed: true
        }, {
          activity: 'Nhập thêm 100 bao',
          time: '14/05/2023 09:15',
          user: 'Trần Thị Hoa',
          completed: true
        }, {
          activity: 'Xuất 50 bao',
          time: '13/05/2023 16:45',
          user: 'Lê Văn Tùng',
          completed: true
        }] : []
      };
    });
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
              const savedCell = savedCellsMap.get(cell.id);
              if (savedCell) {
                // If cell type changed to path or empty, clear product data
                if (savedCell.type !== 'cell' && cell.type === 'cell') {
                  return {
                    ...cell,
                    type: savedCell.type,
                    position: savedCell.position,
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
                    position: savedCell.position,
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
      // Apply status filter
      if (filters.status !== 'all' && cell.status !== filters.status) {
        return false;
      }
      // Apply product filter
      if (filters.product !== 'all' && cell.product !== filters.product) {
        return false;
      }
      // Apply capacity filter
      if (filters.capacity === 'under50' && cell.capacity >= 50) {
        return false;
      } else if (filters.capacity === '50to80' && (cell.capacity < 50 || cell.capacity > 80)) {
        return false;
      } else if (filters.capacity === 'over80' && cell.capacity <= 80) {
        return false;
      }
      // Apply search filter
      if (searchQuery && !(cell.code.toLowerCase().includes(searchQuery.toLowerCase()) || cell.product && cell.product.toLowerCase().includes(searchQuery.toLowerCase()))) {
        return false;
      }
      return true;
    });
  };
  const filteredCells = filterCells();
  // Calculate stats
  const stats = {
    totalCells: warehouseCells.filter(cell => cell.type === 'cell').length,
    occupiedCells: warehouseCells.filter(cell => cell.type === 'cell' && cell.capacity > 0).length,
    fullCells: warehouseCells.filter(cell => cell.type === 'cell' && cell.capacity > 90).length,
    averageCapacity: Math.round(warehouseCells.filter(cell => cell.type === 'cell').reduce((acc, cell) => acc + (cell.capacity || 0), 0) / warehouseCells.filter(cell => cell.type === 'cell').length || 1),
    alerts: warehouseCells.filter(cell => cell.type === 'cell' && cell.capacity > 90).length
  };
  // Handle cell click based on current mode
  const handleCellClick = (cell: any) => {
    if (isDragMode) {
      if (dragModeType === 'transfer') {
        // Transfer mode - select source and target cells for transferring goods
        if (!sourceCell) {
          // First click selects the source cell
          if (cell.type === 'cell' && cell.capacity > 0) {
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
      setSelectedCell(cell);
    }
  };
  // Handle cell position swap/change
  const handleCellMove = (sourceId: number, targetId: number) => {
    // Find the source and target cells
    const sourceCellIndex = warehouseCells.findIndex(cell => cell.id === sourceId);
    const targetCellIndex = warehouseCells.findIndex(cell => cell.id === targetId);
    if (sourceCellIndex === -1 || targetCellIndex === -1) return;
    const sourceCell = warehouseCells[sourceCellIndex];
    const targetCell = warehouseCells[targetCellIndex];
    // Swap the positions
    const updatedCells = [...warehouseCells];
    const sourcePosition = {
      ...sourceCell.position
    };
    updatedCells[sourceCellIndex] = {
      ...sourceCell,
      position: {
        ...targetCell.position
      }
    };
    updatedCells[targetCellIndex] = {
      ...targetCell,
      position: sourcePosition
    };
    setWarehouseCells(updatedCells);
    saveToLocalStorage(updatedCells, warehouseClusters, originalCellTypes, selectedWarehouse);
    showNotification(`Đã di chuyển ô ${sourceCell.code} đến vị trí của ô ${targetCell.code}`, 'success');
  };
  const handleFilterChange = (name: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };
  // Function to refresh the warehouse data
  const handleRefresh = () => {
    // Load the latest data from localStorage
    loadFromLocalStorage(selectedWarehouse);
    // Show notification that data has been refreshed
    showNotification(`Dữ liệu ${selectedWarehouse} đã được làm mới!`, 'info');
  };
  // Show config modal with selected warehouse
  const handleShowConfigModal = () => {
    setShowConfigModal(true);
  };
  // Handle grid size change - fixed to correctly handle rows and columns independently
  const handleGridSizeChange = (rows: number, columns: number) => {
    console.log(`Grid size changed to ${rows} rows × ${columns} columns`);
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
    // Show notification of real-time update
    showNotification(`Kích thước lưới đã được cập nhật thành ${rows} hàng × ${columns} cột`, 'success');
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
    if (transferAmount > sourceCell.currentAmount) {
      showNotification('Số lượng chuyển không thể lớn hơn số lượng hiện có', 'error');
      return;
    }
    const updatedCells = warehouseCells.map(cell => {
      if (cell.id === sourceCell.id) {
        const newAmount = cell.currentAmount - transferAmount;
        const newCapacity = Math.round(newAmount / cell.maxCapacity * 100);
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
  return <DndProvider backend={HTML5Backend}>
      <div className="w-full px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Quản lý kho hàng</h1>
          <div className="flex space-x-2">
            {isButtonVisible('btn_warehouse_config') && <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleShowConfigModal}>
                <SettingsIcon className="h-5 w-5 mr-2" />
                Tùy chỉnh kho
              </button>}
            {isButtonVisible('btn_permissions') && <button className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={() => setShowPermissionsModal(true)}>
                <UsersIcon className="h-5 w-5 mr-2" />
                Phân quyền
              </button>}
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
                  <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={selectedWarehouse} onChange={e => setSelectedWarehouse(e.target.value)}>
                    {warehouses.map(warehouse => <option key={warehouse} value={warehouse}>
                        {warehouse}
                      </option>)}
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
                {isButtonVisible('btn_inventory') && <button className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-indigo-100" onClick={() => setShowInventoryCheckModal(true)}>
                    <ClipboardListIcon className="h-4 w-4 mr-1" />
                    Kiểm kê
                  </button>}
                {isButtonVisible('btn_refresh') && <button className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-gray-200" onClick={handleRefresh}>
                    <RefreshCwIcon className="h-4 w-4 mr-1" />
                    Làm mới
                  </button>}
              </div>
            </div>
          </div>
          {/* Filters */}
          {showFilters && <WarehouseFilters filters={filters} onFilterChange={handleFilterChange} onClose={() => setShowFilters(false)} />}
        </div>
        {/* Stats */}
        <WarehouseStats stats={stats} />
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
                  Có hàng: {filteredCells.filter(c => c.capacity > 0).length}
                </span>
              </span>
              <span className="text-gray-300">|</span>
              <span className="flex items-center">
                <XCircleIcon className="h-4 w-4 text-gray-500 mr-1" />
                <span className="text-gray-500">
                  Trống: {filteredCells.filter(c => c.capacity === 0).length}
                </span>
              </span>
              <span className="text-gray-300">|</span>
              <span className="flex items-center">
                <AlertCircleIcon className="h-4 w-4 text-red-500 mr-1" />
                <span className="text-gray-500">
                  Cảnh báo:{' '}
                  {filteredCells.filter(c => c.capacity > 90).length}
                </span>
              </span>
            </div>
          </div>
          {viewMode === 'grid' ? <WarehouseGrid cells={filteredCells} onCellClick={handleCellClick} isDragMode={isDragMode && dragModeType === 'position'} onCellMove={handleCellMove} clusters={warehouseClusters} /> : <WarehouseList cells={filteredCells} onCellClick={handleCellClick} userRole={currentUser?.role || ''} />}
        </div>
        {/* Cell Details Modal */}
        {selectedCell && !isDragMode && <WarehouseCellDetails cell={selectedCell} onClose={() => setSelectedCell(null)} userRole={currentUser?.role || ''} />}
        {/* Import Modal */}
        {showImportModal && <ImportModal onClose={() => setShowImportModal(false)} warehouse={selectedWarehouse} />}
        {/* Export Modal */}
        {showExportModal && <ExportModal onClose={() => setShowExportModal(false)} warehouse={selectedWarehouse} />}
        {/* Maintenance Modal */}
        {showMaintenanceModal && <MaintenanceModal onClose={() => setShowMaintenanceModal(false)} warehouse={selectedWarehouse} />}
        {/* Inventory Check Modal */}
        {showInventoryCheckModal && <InventoryCheckModal onClose={() => setShowInventoryCheckModal(false)} warehouse={selectedWarehouse} />}
        {/* Warehouse Config Modal */}
        {showConfigModal && <WarehouseConfigModal onClose={() => setShowConfigModal(false)} onSave={config => {
        console.log('Saved config:', config);
        setShowConfigModal(false);
        showNotification('Đã lưu cấu hình kho thành công!', 'success');
        // Update grid size
        handleGridSizeChange(config.gridRows, config.gridColumns);
      }} warehouse={selectedWarehouse} onGridSizeChange={handleGridSizeChange} />}
        {/* Permissions Modal */}
        {showPermissionsModal && <PermissionsModal onClose={() => setShowPermissionsModal(false)} onSave={permissionsData => {
        console.log('Saved permissions:', permissionsData);
        setShowPermissionsModal(false);
        showNotification('Đã lưu phân quyền thành công!', 'success');
      }} />}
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
                        {targetCell.unit || 'đơn vị'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng cần chuyển:
                  </label>
                  <input type="number" min="1" max={sourceCell.currentAmount} value={transferAmount} onChange={e => setTransferAmount(parseInt(e.target.value) || 0)} className="border border-gray-300 rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <p className="text-sm text-gray-500 mt-1">
                    Tối đa: {sourceCell.currentAmount}{' '}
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
                  <button onClick={handleTransferGoods} disabled={transferAmount <= 0 || transferAmount > sourceCell.currentAmount} className={`px-4 py-2 bg-blue-600 text-white rounded-md ${transferAmount <= 0 || transferAmount > sourceCell.currentAmount ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}>
                    Xác nhận chuyển
                  </button>
                </div>
              </div>
            </div>
          </div>}
      </div>
    </DndProvider>;
};
export default WarehouseManagement;