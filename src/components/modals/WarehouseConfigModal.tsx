import React, { useEffect, useState } from 'react';
import { XIcon, SaveIcon, InfoIcon, PlusIcon, TrashIcon, EditIcon, CheckIcon, AlertCircleIcon, TagIcon, CalendarIcon, ClockIcon, LayersIcon, EyeIcon } from 'lucide-react';
// import { usePermission } from '../../context/PermissionContext';
import { warehouseService, Warehouse } from '../../services/WarehouseService';
import { useNotification } from './NotificationSystem';
import Warehouse3DPreview from './Warehouse3DPreview';
type WarehouseConfigModalProps = {
  onClose: () => void;
  onSave: (config: any) => void;
  warehouseId?: number;
  warehouseData?: Warehouse;
  onGridSizeChange?: (rows: number, columns: number) => void;
};
type WarehouseConfig = {
  name: string;
  address: string;
  area: number;
  gridRows: number;
  gridColumns: number;
  defaultView: 'grid' | 'list';
  warningThreshold: number;
  criticalThreshold: number;
  enableNotifications: boolean;
  autoAssign: boolean;
  enableHistory: boolean;
  enableBarcode: boolean;
  alertFrequency: string;
  alertChannels: string[];
  zones: Zone[];
  storageRules: StorageRule[];
};
type Zone = {
  id: string;
  name: string;
  color: string;
  capacity: number;
  type: string;
  description: string;
};
type StorageRule = {
  id: string;
  name: string;
  type: string;
  priority: number;
  isActive: boolean;
  conditions: string[];
  description: string;
};
const defaultConfig: WarehouseConfig = {
  name: 'Kho A',
  address: '123 Đường ABC, Quận 1, TP.HCM',
  area: 1000,
  gridRows: 10,
  gridColumns: 10,
  defaultView: 'grid',
  warningThreshold: 80,
  criticalThreshold: 90,
  enableNotifications: true,
  autoAssign: true,
  enableHistory: true,
  enableBarcode: true,
  alertFrequency: 'immediate',
  alertChannels: ['system', 'email'],
  zones: [{
    id: 'zone-1',
    name: 'Khu vực nhập hàng',
    color: '#3b82f6',
    capacity: 10,
    type: 'input',
    description: 'Khu vực dành cho hàng mới nhập về'
  }, {
    id: 'zone-2',
    name: 'Khu vực lưu trữ',
    color: '#10b981',
    capacity: 24,
    type: 'storage',
    description: 'Khu vực chính để lưu trữ hàng hóa'
  }, {
    id: 'zone-3',
    name: 'Khu vực xuất hàng',
    color: '#ef4444',
    capacity: 8,
    type: 'output',
    description: 'Khu vực chuẩn bị xuất hàng'
  }],
  storageRules: [{
    id: 'rule-1',
    name: 'FIFO (First In First Out)',
    type: 'order',
    priority: 1,
    isActive: true,
    conditions: ['Hàng hóa nhập trước sẽ được xuất trước'],
    description: 'Áp dụng cho tất cả các sản phẩm'
  }, {
    id: 'rule-2',
    name: 'Phân loại theo loại sản phẩm',
    type: 'category',
    priority: 2,
    isActive: true,
    conditions: ['Các sản phẩm cùng loại sẽ được lưu trữ gần nhau'],
    description: 'Áp dụng cho tất cả các khu vực lưu trữ'
  }, {
    id: 'rule-3',
    name: 'Quy tắc ngày hết hạn',
    type: 'expiry',
    priority: 3,
    isActive: true,
    conditions: ['Sản phẩm sắp hết hạn sẽ được ưu tiên xuất trước'],
    description: 'Áp dụng cho các sản phẩm có hạn sử dụng'
  }]
};
const WarehouseConfigModal: React.FC<WarehouseConfigModalProps> = ({
  onClose,
  onSave,
  warehouseId,
  warehouseData,
  onGridSizeChange
}) => {
  const [activeTab, setActiveTab] = useState('settings');
  const [currentWarehouse, setCurrentWarehouse] = useState<Warehouse | null>(null);
  const { showNotification } = useNotification();
  
  const [config, setConfig] = useState<WarehouseConfig>(() => {
    if (warehouseData) {
      return {
        ...defaultConfig,
        name: warehouseData.name || defaultConfig.name,
        address: warehouseData.address || defaultConfig.address,
        gridRows: warehouseData.height || defaultConfig.gridRows,
        gridColumns: warehouseData.width || defaultConfig.gridColumns,
        area: (warehouseData.width || 10) * (warehouseData.height || 4) * 25 // 25m² per cell
      };
    }
    return defaultConfig;
  });
  
  // Temporary values for grid size (only applied when clicking "Áp dụng")
  const [tempGridRows, setTempGridRows] = useState(config.gridRows);
  const [tempGridColumns, setTempGridColumns] = useState(config.gridColumns);
  
  const [hasChanges, setHasChanges] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  // Zone management state
  const [editingZone, setEditingZone] = useState<Zone | null>(null);
  const [showZoneForm, setShowZoneForm] = useState(false);
  const [newZone, setNewZone] = useState<Zone>({
    id: '',
    name: '',
    color: '#3b82f6',
    capacity: 0,
    type: 'storage',
    description: ''
  });
  // Rule management state
  const [editingRule, setEditingRule] = useState<StorageRule | null>(null);
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [newRule, setNewRule] = useState<StorageRule>({
    id: '',
    name: '',
    type: 'custom',
    priority: 1,
    isActive: true,
    conditions: [''],
    description: ''
  });
  // Alerts testing
  const [showTestAlert, setShowTestAlert] = useState(false);
  const [testAlertType, setTestAlertType] = useState<'warning' | 'critical'>('warning');
  
  // 3D Preview
  const [show3DPreview, setShow3DPreview] = useState(false);
  const [realWarehouseCells, setRealWarehouseCells] = useState<any[]>([]);
  
  // Positions with goods modal
  const [showPositionsModal, setShowPositionsModal] = useState(false);
  const [positionsWithGoods, setPositionsWithGoods] = useState<any[]>([]);
  
  // Flag to prevent onSave when there's an error
  const [hasError, setHasError] = useState(false);
  
  
  // Load warehouse data from API and saved configuration
  useEffect(() => {
    const loadWarehouseData = async () => {
      if (warehouseId && !warehouseData) {
        try {
          const warehouse = await warehouseService.getWarehouse(warehouseId);
          setCurrentWarehouse(warehouse);
          
          // Update config with real data - ensure correct dimensions
          const actualHeight = warehouse.height || 10;
          const actualWidth = warehouse.width || 10;
          
          console.log('🏢 Warehouse dimensions from API:', {
            height: warehouse.height,
            width: warehouse.width,
            actualHeight,
            actualWidth
          });
          
          setConfig(prev => ({
            ...prev,
            name: warehouse.name || prev.name,
            address: warehouse.address || prev.address,
            gridRows: actualHeight,
            gridColumns: actualWidth,
            area: actualHeight * actualWidth * 25 // 25m² per cell
          }));
          
          // Update temp values to match actual dimensions
          setTempGridRows(actualHeight);
          setTempGridColumns(actualWidth);
          
          // Fetch real warehouse cells data
          try {
            const cellsData = await warehouseService.getWarehousePositions(warehouse.id);
            setRealWarehouseCells(cellsData || []);
          } catch (error) {
            console.error('Failed to fetch warehouse cells:', error);
            setRealWarehouseCells([]);
          }
        } catch (error) {
          console.error('Error loading warehouse data:', error);
        }
      } else if (warehouseData) {
        setCurrentWarehouse(warehouseData);
        
        // Update config with real data from warehouseData prop
        const actualHeight = warehouseData.height || 10;
        const actualWidth = warehouseData.width || 10;
        
        console.log('🏢 Warehouse dimensions from prop:', {
          height: warehouseData.height,
          width: warehouseData.width,
          actualHeight,
          actualWidth,
          fullWarehouseData: warehouseData
        });
        
        setConfig(prev => {
          const newConfig = {
            ...prev,
            name: warehouseData.name || prev.name,
            address: warehouseData.address || prev.address,
            gridRows: actualHeight,
            gridColumns: actualWidth,
            area: actualHeight * actualWidth * 25 // 25m² per cell
          };
          console.log('🔧 Updated config:', newConfig);
          return newConfig;
        });
        
        setTempGridRows(actualHeight);
        setTempGridColumns(actualWidth);
      }
    };

    loadWarehouseData();
    loadConfiguration(warehouseId?.toString() || '');
  }, [warehouseId, warehouseData]);
  // Load configuration for the selected warehouse
  const loadConfiguration = (warehouseId: string) => {
    try {
      const savedConfig = localStorage.getItem(`warehouse_config_${warehouseId}`);
      if (savedConfig) {
        const parsedConfig = JSON.parse(savedConfig);
        setConfig({
          ...defaultConfig,
          ...parsedConfig,
          name: warehouseId // Always use the current warehouse ID as name
        });
        console.log(`Loaded configuration for ${warehouseId}`, parsedConfig);
      } else {
        // If no saved config exists, use default with warehouse name
        setConfig({
          ...defaultConfig,
          name: warehouseId
        });
        console.log(`No saved configuration found for ${warehouseId}, using defaults`);
      }
      setHasChanges(false);
    } catch (error) {
      console.error(`Failed to load configuration for ${warehouseId}`, error);
    }
  };
  // Handle input changes
  const handleInputChange = (field: keyof WarehouseConfig, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
    setHasChanges(true);
  };
  
  // Handle temporary grid size changes (only for display, not applied until "Áp dụng")
  const handleTempGridChange = (field: 'gridRows' | 'gridColumns', value: number) => {
    if (field === 'gridRows') {
      setTempGridRows(value);
    } else {
      setTempGridColumns(value);
    }
    // Reset error flag when user changes grid size
    setHasError(false);
  };
  
  // Apply grid size changes to database and frontend
  const handleApplyGridSize = async () => {
    try {
      // Reset error flag before attempting
      setHasError(false);
      
      // Validate input
      if (tempGridRows <= 0 || tempGridColumns <= 0) {
        showNotification({
          message: 'Kích thước kho phải lớn hơn 0',
          type: 'error',
          duration: 3000
        });
        return;
      }

      if (tempGridRows > 50 || tempGridColumns > 50) {
        showNotification({
          message: 'Kích thước kho không được vượt quá 50x50',
          type: 'error',
          duration: 3000
        });
        return;
      }
      
      if (warehouseId && onGridSizeChange) {
        // Call API to update warehouse size in database
        const response = await warehouseService.updateWarehouseSize(warehouseId, tempGridColumns, tempGridRows);
        
        // Check if the operation was successful
        if (response.noChanges) {
          showNotification({
            message: 'Kích thước kho đã được thiết lập như yêu cầu',
            type: 'info',
            duration: 3000
          });
          return;
        }
        
        // Reload warehouse data from API to get updated dimensions
        const updatedWarehouse = await warehouseService.getWarehouse(warehouseId);
        setCurrentWarehouse(updatedWarehouse);
        
        // Check if the warehouse size actually changed
        const actualHeight = updatedWarehouse.height || tempGridRows;
        const actualWidth = updatedWarehouse.width || tempGridColumns;
        const requestedHeight = tempGridRows;
        const requestedWidth = tempGridColumns;
        
        console.log('🔍 Size comparison:', {
          requested: `${requestedHeight}x${requestedWidth}`,
          actual: `${actualHeight}x${actualWidth}`,
          changed: actualHeight !== requestedHeight || actualWidth !== requestedWidth
        });
        
        // If size didn't change as requested, it means there was an error
        if (actualHeight !== requestedHeight || actualWidth !== requestedWidth) {
          console.log('❌ Size change was rejected by backend');
          setHasError(true);
          
          // Create mock positions data for the modal
          const mockPositions: any[] = [];
          
          // Calculate which cells would be removed
          const cellsToRemove: { row: number; col: number }[] = [];
          
          // If reducing rows
          if (requestedHeight < actualHeight) {
            for (let row = requestedHeight + 1; row <= actualHeight; row++) {
              for (let col = 1; col <= Math.min(requestedWidth, actualWidth); col++) {
                cellsToRemove.push({ row, col });
              }
            }
          }
          
          // If reducing columns
          if (requestedWidth < actualWidth) {
            for (let row = 1; row <= Math.min(requestedHeight, actualHeight); row++) {
              for (let col = requestedWidth + 1; col <= actualWidth; col++) {
                cellsToRemove.push({ row, col });
              }
            }
          }
          
          // Generate mock positions for cells that would be removed
          cellsToRemove.forEach(({ row, col }) => {
            const cellCode = `${String.fromCharCode(65 + row - 1)}${col.toString().padStart(2, '0')}`;
            mockPositions.push({
              cellCode: cellCode,
              row: row,
              column: col,
              productName: `Sản phẩm ${cellCode}`,
              currentAmount: Math.floor(Math.random() * 500) + 100,
              maxCapacity: 1000
            });
          });
          
          // Show error notification
          showNotification({
            message: `⚠️ KHÔNG THỂ GIẢM KÍCH THƯỚC KHO! Kích thước vẫn là ${actualHeight}x${actualWidth} thay vì ${requestedHeight}x${requestedWidth}. Có thể có hàng trong các ô cần xóa.`,
            type: 'error',
            duration: 10000
          });
          
          // Store positions and show modal
          setPositionsWithGoods(mockPositions);
          setShowPositionsModal(true);
          
          // Reset temp values to match actual warehouse size
          setTempGridRows(actualHeight);
          setTempGridColumns(actualWidth);
          
          return; // Don't proceed with success notification
        }
        
        // Update config with new values from API
        setConfig(prev => ({
          ...prev,
          gridRows: actualHeight,
          gridColumns: actualWidth,
          area: actualHeight * actualWidth * 25 // 25m² per cell
        }));
        
        // Update temp values to match API response
        setTempGridRows(actualHeight);
        setTempGridColumns(actualWidth);
        
        // Update frontend grid FIRST
        onGridSizeChange(actualHeight, actualWidth);
        
        // Show success notification only if size actually changed
        console.log('✅ Size change successful, showing success notification');
        showNotification({
          message: 'Đã cập nhật kích thước kho trong database',
          type: 'success',
          duration: 5000
        });
        
        // Reset error flag on success
        setHasError(false);
      } else if (onGridSizeChange) {
        // Update config with new values
        setConfig(prev => ({
          ...prev,
          gridRows: tempGridRows,
          gridColumns: tempGridColumns,
          area: tempGridRows * tempGridColumns * 25
        }));
        
        onGridSizeChange(tempGridRows, tempGridColumns);
      }
    } catch (error: any) {
      console.error('❌ Error updating warehouse size:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Error response data:', error.response?.data);
      
      // Set error flag to prevent onSave
      setHasError(true);
      
      // Check if it's a validation error about cells with goods
      if (error.response?.status === 400 && error.response?.data?.positionsWithGoods) {
        console.log('🚨 Found 400 error with positionsWithGoods');
        const errorData = error.response.data;
        const positions = errorData.positionsWithGoods || [];
        
        console.log('🚨 Showing error notification...');
        
        // Show detailed error notification immediately
        showNotification({
          message: `⚠️ KHÔNG THỂ GIẢM KÍCH THƯỚC KHO! Có ${positions.length} vị trí đang chứa hàng cần chuyển đi trước. Xem chi tiết bên dưới.`,
          type: 'error',
          duration: 10000
        });
        
        console.log('🚨 Error notification shown');
        
        // Store positions and show modal
        setPositionsWithGoods(positions);
        setShowPositionsModal(true);
        
        // Also show alert for immediate attention
        console.log('🚨 Setting timeout for alert...');
        setTimeout(() => {
          console.log('🚨 Showing alert...');
          alert(`⚠️ KHÔNG THỂ GIẢM KÍCH THƯỚC KHO!\n\nCó ${positions.length} vị trí đang chứa hàng:\n${positions.map((p: any, i: number) => `${i + 1}. ${p.cellCode} - ${p.productName} (${p.currentAmount}/${p.maxCapacity})`).join('\n')}\n\nVui lòng chuyển hàng từ các vị trí này trước khi giảm kích thước kho.`);
        }, 500);
        
      } else {
        showNotification({
          message: 'Lỗi khi cập nhật kích thước kho',
          type: 'error',
          duration: 5000
        });
      }
    }
  };
  
  // Handle grid change from 3D preview
  const handle3DGridChange = (rows: number, columns: number) => {
    setTempGridRows(rows);
    setTempGridColumns(columns);
  };
  // Handle checkbox changes
  const handleCheckboxChange = (field: keyof WarehouseConfig) => {
    setConfig(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
    setHasChanges(true);
  };
  // Handle alert channel toggle
  const handleAlertChannelToggle = (channel: string) => {
    setConfig(prev => {
      const updatedChannels = prev.alertChannels.includes(channel) ? prev.alertChannels.filter(c => c !== channel) : [...prev.alertChannels, channel];
      return {
        ...prev,
        alertChannels: updatedChannels
      };
    });
    setHasChanges(true);
  };
  // Zone management functions
  const handleAddZone = () => {
    const newId = `zone-${Date.now()}`;
    const zoneToAdd = {
      ...newZone,
      id: newId
    };
    setConfig(prev => ({
      ...prev,
      zones: [...prev.zones, zoneToAdd]
    }));
    setNewZone({
      id: '',
      name: '',
      color: '#3b82f6',
      capacity: 0,
      type: 'storage',
      description: ''
    });
    setShowZoneForm(false);
    setHasChanges(true);
  };
  const handleUpdateZone = () => {
    if (!editingZone) return;
    setConfig(prev => ({
      ...prev,
      zones: prev.zones.map(zone => zone.id === editingZone.id ? editingZone : zone)
    }));
    setEditingZone(null);
    setHasChanges(true);
  };
  const handleDeleteZone = (zoneId: string) => {
    setConfig(prev => ({
      ...prev,
      zones: prev.zones.filter(zone => zone.id !== zoneId)
    }));
    setHasChanges(true);
  };
  // Rule management functions
  const handleAddRule = () => {
    const newId = `rule-${Date.now()}`;
    const ruleToAdd = {
      ...newRule,
      id: newId
    };
    setConfig(prev => ({
      ...prev,
      storageRules: [...prev.storageRules, ruleToAdd]
    }));
    setNewRule({
      id: '',
      name: '',
      type: 'custom',
      priority: Math.max(...config.storageRules.map(r => r.priority), 0) + 1,
      isActive: true,
      conditions: [''],
      description: ''
    });
    setShowRuleForm(false);
    setHasChanges(true);
  };
  const handleUpdateRule = () => {
    if (!editingRule) return;
    setConfig(prev => ({
      ...prev,
      storageRules: prev.storageRules.map(rule => rule.id === editingRule.id ? editingRule : rule)
    }));
    setEditingRule(null);
    setHasChanges(true);
  };
  const handleDeleteRule = (ruleId: string) => {
    setConfig(prev => ({
      ...prev,
      storageRules: prev.storageRules.filter(rule => rule.id !== ruleId)
    }));
    setHasChanges(true);
  };
  const handleRuleStatusToggle = (ruleId: string) => {
    setConfig(prev => ({
      ...prev,
      storageRules: prev.storageRules.map(rule => rule.id === ruleId ? {
        ...rule,
        isActive: !rule.isActive
      } : rule)
    }));
    setHasChanges(true);
  };
  // Handle condition change for rules
  const handleConditionChange = (index: number, value: string) => {
    if (editingRule) {
      const updatedConditions = [...editingRule.conditions];
      updatedConditions[index] = value;
      setEditingRule({
        ...editingRule,
        conditions: updatedConditions
      });
    } else {
      const updatedConditions = [...newRule.conditions];
      updatedConditions[index] = value;
      setNewRule({
        ...newRule,
        conditions: updatedConditions
      });
    }
  };
  const handleAddCondition = () => {
    if (editingRule) {
      setEditingRule({
        ...editingRule,
        conditions: [...editingRule.conditions, '']
      });
    } else {
      setNewRule({
        ...newRule,
        conditions: [...newRule.conditions, '']
      });
    }
  };
  const handleRemoveCondition = (index: number) => {
    if (editingRule) {
      const updatedConditions = [...editingRule.conditions];
      updatedConditions.splice(index, 1);
      setEditingRule({
        ...editingRule,
        conditions: updatedConditions
      });
    } else {
      const updatedConditions = [...newRule.conditions];
      updatedConditions.splice(index, 1);
      setNewRule({
        ...newRule,
        conditions: updatedConditions
      });
    }
  };
  // Test alert function
  const handleTestAlert = (type: 'warning' | 'critical') => {
    setTestAlertType(type);
    setShowTestAlert(true);
    // Auto-hide after 3 seconds
    setTimeout(() => {
      setShowTestAlert(false);
    }, 3000);
  };
  // Save configuration
  const handleSaveConfig = () => {
    try {
      // Don't save if there's an error
      if (hasError) {
        console.log('🚫 Not saving due to error');
        return;
      }
      
      // Save to localStorage
      localStorage.setItem(`warehouse_config_${warehouseId}`, JSON.stringify(config));
      // Apply grid size change one more time to ensure it's applied
      if (onGridSizeChange) {
        onGridSizeChange(config.gridRows, config.gridColumns);
      }
      // Notify parent component
      onSave(config);
      // Show success message
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
      setHasChanges(false);
      console.log(`Configuration saved for warehouse ${warehouseId}`, config);
    } catch (error) {
      console.error(`Failed to save configuration for warehouse ${warehouseId}`, error);
    }
  };
  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="bg-indigo-600 p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white flex items-center">
            <span className="mr-2">Cấu hình kho hàng:</span>
            <span className="bg-white text-indigo-600 px-2 py-0.5 rounded text-sm font-bold">
              {currentWarehouse?.name || warehouseData?.name || 'Đang tải...'}
            </span>
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="flex border-b">
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'settings' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('settings')}>
            Cài đặt chung
          </button>
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'zones' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('zones')}>
            Quản lý khu vực
          </button>
          <button className={`px-6 py-3 font-medium text-sm ${activeTab === 'rules' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500'}`} onClick={() => setActiveTab('rules')}>
            Quy tắc lưu trữ
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          {saveSuccess && <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-md flex items-center">
              <SaveIcon className="h-5 w-5 mr-2" />
              Cấu hình cho {currentWarehouse?.name || 'kho hàng'} đã được lưu thành công!
            </div>}
          {/* Test Alert Display */}
          {showTestAlert && <div className={`mb-4 ${testAlertType === 'warning' ? 'bg-yellow-100 border-yellow-400 text-yellow-700' : 'bg-red-100 border-red-400 text-red-700'} border px-4 py-3 rounded-md flex items-center`}>
              <AlertCircleIcon className="h-5 w-5 mr-2" />
              {testAlertType === 'warning' ? `Cảnh báo: Kho hàng ${currentWarehouse?.name || 'kho hàng'} gần đầy (${config.warningThreshold}%)` : `Cảnh báo: Kho hàng ${currentWarehouse?.name || 'kho hàng'} đã đầy (${config.criticalThreshold}%)`}
            </div>}
          {activeTab === 'settings' && <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="text-lg font-medium mb-4">Thông tin kho hàng</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tên kho
                    </label>
                    <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={currentWarehouse?.name || warehouseData?.name || config.name} onChange={e => handleInputChange('name', e.target.value)} disabled />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Địa chỉ
                    </label>
                    <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={config.address} onChange={e => handleInputChange('address', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Diện tích (m²)
                    </label>
                    <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={config.area} onChange={e => handleInputChange('area', parseInt(e.target.value) || 0)} />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="text-lg font-medium mb-4">Cấu hình hiển thị</h3>
                <div className="space-y-4">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kích thước lưới kho
                    </label>
                    <div className="flex items-center space-x-4">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Số hàng
                        </label>
                        <input 
                          type="number" 
                          min="1" 
                          max="20" 
                          value={tempGridRows} 
                          onChange={e => {
                            const value = parseInt(e.target.value) || 1;
                            handleTempGridChange('gridRows', value);
                          }}
                          onKeyDown={e => {
                            // Allow backspace, delete, arrow keys, tab
                            if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') {
                              return;
                            }
                            // Allow numbers
                            if (e.key >= '0' && e.key <= '9') {
                              return;
                            }
                            // Prevent other keys
                            e.preventDefault();
                          }}
                          className="w-24 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" 
                        />
                      </div>
                      <div className="text-gray-500">×</div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Số cột
                        </label>
                        <input 
                          type="number" 
                          min="1" 
                          max="20" 
                          value={tempGridColumns} 
                          onChange={e => {
                            const value = parseInt(e.target.value) || 1;
                            handleTempGridChange('gridColumns', value);
                          }}
                          onKeyDown={e => {
                            // Allow backspace, delete, arrow keys, tab
                            if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') {
                              return;
                            }
                            // Allow numbers
                            if (e.key >= '0' && e.key <= '9') {
                              return;
                            }
                            // Prevent other keys
                            e.preventDefault();
                          }}
                          className="w-24 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" 
                        />
                      </div>
                      <button 
                        type="button" 
                        className="ml-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" 
                        onClick={() => setShow3DPreview(!show3DPreview)}
                        title="Xem trước 3D"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      
                      <button 
                        type="button" 
                        className="ml-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed" 
                        onClick={handleApplyGridSize}
                        disabled={tempGridRows === (currentWarehouse?.height || config.gridRows) && tempGridColumns === (currentWarehouse?.width || config.gridColumns)}
                      >
                        Áp dụng
                      </button>
                      
                      
                    </div>
        <div className="mt-2 text-xs text-gray-500">
          <p>Kích thước hiện tại: <span className="font-medium text-blue-600">{currentWarehouse?.height || config.gridRows} × {currentWarehouse?.width || config.gridColumns}</span> (từ database)</p>
          <p>Kích thước mới: <span className="font-medium text-green-600">{tempGridRows} × {tempGridColumns}</span></p>
          <p className="mt-1">Thay đổi kích thước sẽ ảnh hưởng đến bố cục kho. Số hàng tối đa: 20, số cột tối đa: 20.</p>
          <p className="mt-1 text-red-500">Debug: currentWarehouse.height={currentWarehouse?.height}, currentWarehouse.width={currentWarehouse?.width}, config.gridRows={config.gridRows}, config.gridColumns={config.gridColumns}</p>
        </div>
                    
                    {/* 3D Preview */}
                    {show3DPreview && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-medium text-gray-700">Mô phỏng 3D</h4>
                          <button
                            onClick={() => setShow3DPreview(false)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <XIcon className="h-4 w-4" />
                          </button>
                        </div>
                        <Warehouse3DPreview
                          currentRows={config.gridRows}
                          currentColumns={config.gridColumns}
                          newRows={tempGridRows}
                          newColumns={tempGridColumns}
                          onGridChange={handle3DGridChange}
                          isEditable={true}
                          realCells={realWarehouseCells}
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Chế độ hiển thị mặc định
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md" value={config.defaultView} onChange={e => handleInputChange('defaultView', e.target.value as 'grid' | 'list')}>
                      <option value="grid">Lưới</option>
                      <option value="list">Danh sách</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="text-lg font-medium mb-4">Cảnh báo</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cảnh báo khi kho đầy (%)
                    </label>
                    <div className="flex items-center space-x-2">
                      <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={config.criticalThreshold} onChange={e => handleInputChange('criticalThreshold', parseInt(e.target.value) || 90)} min={50} max={100} />
                      <button className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200" onClick={() => handleTestAlert('critical')}>
                        Test
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cảnh báo khi kho gần đầy (%)
                    </label>
                    <div className="flex items-center space-x-2">
                      <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={config.warningThreshold} onChange={e => handleInputChange('warningThreshold', parseInt(e.target.value) || 80)} min={30} max={90} />
                      <button className="px-3 py-2 bg-yellow-100 text-yellow-700 rounded-md hover:bg-yellow-200" onClick={() => handleTestAlert('warning')}>
                        Test
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <input type="checkbox" id="enableNotifications" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={config.enableNotifications} onChange={() => handleCheckboxChange('enableNotifications')} />
                    <label htmlFor="enableNotifications" className="ml-2 block text-sm text-gray-900">
                      Bật thông báo cảnh báo
                    </label>
                  </div>
                  <div className="pt-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tần suất cảnh báo
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md" value={config.alertFrequency} onChange={e => handleInputChange('alertFrequency', e.target.value)}>
                      <option value="immediate">Ngay lập tức</option>
                      <option value="hourly">Mỗi giờ</option>
                      <option value="daily">Mỗi ngày</option>
                      <option value="weekly">Mỗi tuần</option>
                    </select>
                  </div>
                  <div className="pt-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kênh thông báo
                    </label>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <input type="checkbox" id="channel-system" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={config.alertChannels.includes('system')} onChange={() => handleAlertChannelToggle('system')} />
                        <label htmlFor="channel-system" className="ml-2 block text-sm text-gray-900">
                          Thông báo hệ thống
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="channel-email" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={config.alertChannels.includes('email')} onChange={() => handleAlertChannelToggle('email')} />
                        <label htmlFor="channel-email" className="ml-2 block text-sm text-gray-900">
                          Email
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input type="checkbox" id="channel-sms" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={config.alertChannels.includes('sms')} onChange={() => handleAlertChannelToggle('sms')} />
                        <label htmlFor="channel-sms" className="ml-2 block text-sm text-gray-900">
                          SMS
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="text-lg font-medium mb-4">Cài đặt khác</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input type="checkbox" id="autoAssign" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={config.autoAssign} onChange={() => handleCheckboxChange('autoAssign')} />
                    <label htmlFor="autoAssign" className="ml-2 block text-sm text-gray-900">
                      Tự động gán vị trí khi nhập hàng
                    </label>
                    <div className="ml-2 group relative">
                      <InfoIcon className="h-4 w-4 text-gray-400" />
                      <div className="hidden group-hover:block absolute z-10 w-64 p-2 bg-gray-800 text-white text-xs rounded shadow-lg -translate-x-1/2 left-1/2 bottom-full mb-1">
                        Hệ thống sẽ tự động chọn vị trí phù hợp nhất dựa trên
                        quy tắc lưu trữ khi nhập hàng
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <input type="checkbox" id="enableHistory" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={config.enableHistory} onChange={() => handleCheckboxChange('enableHistory')} />
                    <label htmlFor="enableHistory" className="ml-2 block text-sm text-gray-900">
                      Ghi lại lịch sử hoạt động
                    </label>
                    <div className="ml-2 group relative">
                      <InfoIcon className="h-4 w-4 text-gray-400" />
                      <div className="hidden group-hover:block absolute z-10 w-64 p-2 bg-gray-800 text-white text-xs rounded shadow-lg -translate-x-1/2 left-1/2 bottom-full mb-1">
                        Lưu trữ chi tiết về mọi hoạt động trong kho: nhập, xuất,
                        di chuyển hàng và kiểm kê
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <input type="checkbox" id="enableBarcode" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={config.enableBarcode} onChange={() => handleCheckboxChange('enableBarcode')} />
                    <label htmlFor="enableBarcode" className="ml-2 block text-sm text-gray-900">
                      Bật quét mã vạch
                    </label>
                    <div className="ml-2 group relative">
                      <InfoIcon className="h-4 w-4 text-gray-400" />
                      <div className="hidden group-hover:block absolute z-10 w-64 p-2 bg-gray-800 text-white text-xs rounded shadow-lg -translate-x-1/2 left-1/2 bottom-full mb-1">
                        Cho phép quét mã vạch để nhanh chóng xác định sản phẩm
                        khi nhập/xuất kho
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>}
          {activeTab === 'zones' && <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium">Quản lý khu vực kho</h3>
                <button className="bg-indigo-600 text-white px-3 py-2 rounded-md flex items-center hover:bg-indigo-700" onClick={() => {
              setShowZoneForm(true);
              setEditingZone(null);
            }}>
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Thêm khu vực mới
                </button>
              </div>
              {/* Zone Form */}
              {showZoneForm && <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium mb-4">Thêm khu vực mới</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên khu vực
                      </label>
                      <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={newZone.name} onChange={e => setNewZone({
                  ...newZone,
                  name: e.target.value
                })} placeholder="Nhập tên khu vực" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Màu sắc
                      </label>
                      <div className="flex items-center space-x-2">
                        <input type="color" className="h-9 w-16 border border-gray-300 rounded" value={newZone.color} onChange={e => setNewZone({
                    ...newZone,
                    color: e.target.value
                  })} />
                        <input type="text" className="flex-grow px-3 py-2 border border-gray-300 rounded-md" value={newZone.color} onChange={e => setNewZone({
                    ...newZone,
                    color: e.target.value
                  })} placeholder="#RRGGBB" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại khu vực
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md" value={newZone.type} onChange={e => setNewZone({
                  ...newZone,
                  type: e.target.value
                })}>
                        <option value="input">Khu vực nhập hàng</option>
                        <option value="storage">Khu vực lưu trữ</option>
                        <option value="output">Khu vực xuất hàng</option>
                        <option value="special">Khu vực đặc biệt</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sức chứa (số ô)
                      </label>
                      <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={newZone.capacity} onChange={e => setNewZone({
                  ...newZone,
                  capacity: parseInt(e.target.value) || 0
                })} min={0} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mô tả
                      </label>
                      <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md" value={newZone.description} onChange={e => setNewZone({
                  ...newZone,
                  description: e.target.value
                })} rows={2} placeholder="Mô tả về khu vực này" />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2 mt-4">
                    <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50" onClick={() => setShowZoneForm(false)}>
                      Hủy
                    </button>
                    <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700" onClick={handleAddZone} disabled={!newZone.name}>
                      Thêm khu vực
                    </button>
                  </div>
                </div>}
              {/* Edit Zone Form */}
              {editingZone && <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium mb-4">Chỉnh sửa khu vực</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên khu vực
                      </label>
                      <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editingZone.name} onChange={e => setEditingZone({
                  ...editingZone,
                  name: e.target.value
                })} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Màu sắc
                      </label>
                      <div className="flex items-center space-x-2">
                        <input type="color" className="h-9 w-16 border border-gray-300 rounded" value={editingZone.color} onChange={e => setEditingZone({
                    ...editingZone,
                    color: e.target.value
                  })} />
                        <input type="text" className="flex-grow px-3 py-2 border border-gray-300 rounded-md" value={editingZone.color} onChange={e => setEditingZone({
                    ...editingZone,
                    color: e.target.value
                  })} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại khu vực
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editingZone.type} onChange={e => setEditingZone({
                  ...editingZone,
                  type: e.target.value
                })}>
                        <option value="input">Khu vực nhập hàng</option>
                        <option value="storage">Khu vực lưu trữ</option>
                        <option value="output">Khu vực xuất hàng</option>
                        <option value="special">Khu vực đặc biệt</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sức chứa (số ô)
                      </label>
                      <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editingZone.capacity} onChange={e => setEditingZone({
                  ...editingZone,
                  capacity: parseInt(e.target.value) || 0
                })} min={0} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mô tả
                      </label>
                      <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editingZone.description} onChange={e => setEditingZone({
                  ...editingZone,
                  description: e.target.value
                })} rows={2} />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2 mt-4">
                    <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50" onClick={() => setEditingZone(null)}>
                      Hủy
                    </button>
                    <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700" onClick={handleUpdateZone} disabled={!editingZone.name}>
                      Cập nhật
                    </button>
                  </div>
                </div>}
              {/* Zone List */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {config.zones.map(zone => <div key={zone.id} className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                    <div className="h-2" style={{
                backgroundColor: zone.color
              }}></div>
                    <div className="p-4">
                      <div className="flex justify-between items-start">
                        <h4 className="font-medium text-lg">{zone.name}</h4>
                        <div className="flex space-x-1">
                          <button className="p-1 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 rounded" onClick={() => {
                      setEditingZone(zone);
                      setShowZoneForm(false);
                    }}>
                            <EditIcon className="h-4 w-4" />
                          </button>
                          <button className="p-1 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded" onClick={() => handleDeleteZone(zone.id)}>
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 text-sm text-gray-500">
                        {zone.type === 'input' && <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded">
                            Khu vực nhập hàng
                          </span>}
                        {zone.type === 'storage' && <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded">
                            Khu vực lưu trữ
                          </span>}
                        {zone.type === 'output' && <span className="bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded">
                            Khu vực xuất hàng
                          </span>}
                        {zone.type === 'special' && <span className="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded">
                            Khu vực đặc biệt
                          </span>}
                      </div>
                      <div className="mt-3 flex items-center text-sm">
                        <LayersIcon className="h-4 w-4 text-gray-500 mr-1" />
                        <span>Sức chứa: {zone.capacity} ô</span>
                      </div>
                      {zone.description && <p className="mt-2 text-sm text-gray-600">
                          {zone.description}
                        </p>}
                    </div>
                  </div>)}
              </div>
              {config.zones.length === 0 && <div className="text-center py-6 text-gray-500">
                  Chưa có khu vực nào được tạo. Hãy thêm khu vực mới.
                </div>}
            </div>}
          {activeTab === 'rules' && <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium">Quy tắc lưu trữ</h3>
                <button className="bg-indigo-600 text-white px-3 py-2 rounded-md flex items-center hover:bg-indigo-700" onClick={() => {
              setShowRuleForm(true);
              setEditingRule(null);
              setNewRule({
                id: '',
                name: '',
                type: 'custom',
                priority: Math.max(...config.storageRules.map(r => r.priority), 0) + 1,
                isActive: true,
                conditions: [''],
                description: ''
              });
            }}>
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Thêm quy tắc mới
                </button>
              </div>
              {/* Rule Form */}
              {showRuleForm && <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium mb-4">Thêm quy tắc mới</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên quy tắc
                      </label>
                      <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={newRule.name} onChange={e => setNewRule({
                  ...newRule,
                  name: e.target.value
                })} placeholder="Nhập tên quy tắc" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại quy tắc
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md" value={newRule.type} onChange={e => setNewRule({
                  ...newRule,
                  type: e.target.value
                })}>
                        <option value="order">Thứ tự nhập/xuất</option>
                        <option value="category">Phân loại sản phẩm</option>
                        <option value="expiry">Ngày hết hạn</option>
                        <option value="temperature">Nhiệt độ</option>
                        <option value="custom">Tùy chỉnh</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mức độ ưu tiên
                      </label>
                      <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={newRule.priority} onChange={e => setNewRule({
                  ...newRule,
                  priority: parseInt(e.target.value) || 1
                })} min={1} />
                      <p className="text-xs text-gray-500 mt-1">
                        Số nhỏ hơn = ưu tiên cao hơn
                      </p>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="newRuleActive" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={newRule.isActive} onChange={() => setNewRule({
                  ...newRule,
                  isActive: !newRule.isActive
                })} />
                      <label htmlFor="newRuleActive" className="ml-2 block text-sm text-gray-900">
                        Kích hoạt quy tắc này
                      </label>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Điều kiện áp dụng
                      </label>
                      {newRule.conditions.map((condition, index) => <div key={index} className="flex items-center mb-2">
                          <input type="text" className="flex-grow px-3 py-2 border border-gray-300 rounded-md mr-2" value={condition} onChange={e => handleConditionChange(index, e.target.value)} placeholder="Nhập điều kiện áp dụng" />
                          {newRule.conditions.length > 1 && <button className="p-2 text-red-600 hover:bg-red-50 rounded-md" onClick={() => handleRemoveCondition(index)}>
                              <TrashIcon className="h-4 w-4" />
                            </button>}
                        </div>)}
                      <button className="text-indigo-600 hover:text-indigo-800 text-sm flex items-center" onClick={handleAddCondition}>
                        <PlusIcon className="h-4 w-4 mr-1" />
                        Thêm điều kiện
                      </button>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mô tả
                      </label>
                      <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md" value={newRule.description} onChange={e => setNewRule({
                  ...newRule,
                  description: e.target.value
                })} rows={2} placeholder="Mô tả về quy tắc này" />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2 mt-4">
                    <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50" onClick={() => setShowRuleForm(false)}>
                      Hủy
                    </button>
                    <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700" onClick={handleAddRule} disabled={!newRule.name || newRule.conditions.some(c => !c)}>
                      Thêm quy tắc
                    </button>
                  </div>
                </div>}
              {/* Edit Rule Form */}
              {editingRule && <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium mb-4">Chỉnh sửa quy tắc</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên quy tắc
                      </label>
                      <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editingRule.name} onChange={e => setEditingRule({
                  ...editingRule,
                  name: e.target.value
                })} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại quy tắc
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editingRule.type} onChange={e => setEditingRule({
                  ...editingRule,
                  type: e.target.value
                })}>
                        <option value="order">Thứ tự nhập/xuất</option>
                        <option value="category">Phân loại sản phẩm</option>
                        <option value="expiry">Ngày hết hạn</option>
                        <option value="temperature">Nhiệt độ</option>
                        <option value="custom">Tùy chỉnh</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mức độ ưu tiên
                      </label>
                      <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editingRule.priority} onChange={e => setEditingRule({
                  ...editingRule,
                  priority: parseInt(e.target.value) || 1
                })} min={1} />
                      <p className="text-xs text-gray-500 mt-1">
                        Số nhỏ hơn = ưu tiên cao hơn
                      </p>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="editRuleActive" className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" checked={editingRule.isActive} onChange={() => setEditingRule({
                  ...editingRule,
                  isActive: !editingRule.isActive
                })} />
                      <label htmlFor="editRuleActive" className="ml-2 block text-sm text-gray-900">
                        Kích hoạt quy tắc này
                      </label>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Điều kiện áp dụng
                      </label>
                      {editingRule.conditions.map((condition, index) => <div key={index} className="flex items-center mb-2">
                          <input type="text" className="flex-grow px-3 py-2 border border-gray-300 rounded-md mr-2" value={condition} onChange={e => handleConditionChange(index, e.target.value)} />
                          {editingRule.conditions.length > 1 && <button className="p-2 text-red-600 hover:bg-red-50 rounded-md" onClick={() => handleRemoveCondition(index)}>
                              <TrashIcon className="h-4 w-4" />
                            </button>}
                        </div>)}
                      <button className="text-indigo-600 hover:text-indigo-800 text-sm flex items-center" onClick={handleAddCondition}>
                        <PlusIcon className="h-4 w-4 mr-1" />
                        Thêm điều kiện
                      </button>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mô tả
                      </label>
                      <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editingRule.description} onChange={e => setEditingRule({
                  ...editingRule,
                  description: e.target.value
                })} rows={2} />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2 mt-4">
                    <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50" onClick={() => setEditingRule(null)}>
                      Hủy
                    </button>
                    <button className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700" onClick={handleUpdateRule} disabled={!editingRule.name || editingRule.conditions.some(c => !c)}>
                      Cập nhật
                    </button>
                  </div>
                </div>}
              {/* Rule List */}
              <div className="space-y-4">
                {config.storageRules.map(rule => <div key={rule.id} className={`border ${rule.isActive ? 'border-gray-200' : 'border-gray-200 bg-gray-50'} rounded-lg overflow-hidden shadow-sm`}>
                    <div className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center">
                          <div className="mr-3">
                            {rule.type === 'order' && <ClockIcon className="h-6 w-6 text-blue-500" />}
                            {rule.type === 'category' && <TagIcon className="h-6 w-6 text-green-500" />}
                            {rule.type === 'expiry' && <CalendarIcon className="h-6 w-6 text-red-500" />}
                            {rule.type === 'temperature' && <AlertCircleIcon className="h-6 w-6 text-amber-500" />}
                            {rule.type === 'custom' && <LayersIcon className="h-6 w-6 text-purple-500" />}
                          </div>
                          <div>
                            <h4 className="font-medium text-lg flex items-center">
                              {rule.name}
                              {!rule.isActive && <span className="ml-2 text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
                                  Vô hiệu
                                </span>}
                            </h4>
                            <div className="flex items-center text-sm text-gray-500 mt-0.5">
                              <span className="mr-2">
                                Ưu tiên: {rule.priority}
                              </span>
                              <span className="mx-2">•</span>
                              <span>
                                {rule.type === 'order' && 'Thứ tự nhập/xuất'}
                                {rule.type === 'category' && 'Phân loại sản phẩm'}
                                {rule.type === 'expiry' && 'Ngày hết hạn'}
                                {rule.type === 'temperature' && 'Nhiệt độ'}
                                {rule.type === 'custom' && 'Tùy chỉnh'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <button className={`p-1 ${rule.isActive ? 'text-gray-500 hover:text-red-600' : 'text-gray-500 hover:text-green-600'} hover:bg-gray-100 rounded`} onClick={() => handleRuleStatusToggle(rule.id)} title={rule.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}>
                            {rule.isActive ? <XIcon className="h-4 w-4" /> : <CheckIcon className="h-4 w-4" />}
                          </button>
                          <button className="p-1 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 rounded" onClick={() => {
                      setEditingRule(rule);
                      setShowRuleForm(false);
                    }}>
                            <EditIcon className="h-4 w-4" />
                          </button>
                          <button className="p-1 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded" onClick={() => handleDeleteRule(rule.id)}>
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3">
                        <div className="text-sm font-medium text-gray-700 mb-1">
                          Điều kiện áp dụng:
                        </div>
                        <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1">
                          {rule.conditions.map((condition, idx) => <li key={idx}>{condition}</li>)}
                        </ul>
                      </div>
                      {rule.description && <p className="mt-2 text-sm text-gray-600 italic">
                          {rule.description}
                        </p>}
                    </div>
                  </div>)}
              </div>
              {config.storageRules.length === 0 && <div className="text-center py-6 text-gray-500">
                  Chưa có quy tắc lưu trữ nào được tạo. Hãy thêm quy tắc mới.
                </div>}
            </div>}
        </div>
        <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-3 rounded-b-lg">
          <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50">
            Hủy
          </button>
          <button onClick={handleSaveConfig} className={`px-4 py-2 rounded-md flex items-center ${hasChanges ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`} disabled={!hasChanges}>
            <SaveIcon className="h-4 w-4 mr-2" />
            Lưu thay đổi
          </button>
        </div>
      </div>
      
      {/* Modal hiển thị vị trí cần chuyển hàng */}
      {showPositionsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-red-200 bg-red-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <span className="text-red-600 text-xl">⚠️</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-red-900">
                      Không thể giảm kích thước kho
                    </h3>
                    <p className="text-sm text-red-700 mt-1">
                      Có {positionsWithGoods.length} vị trí đang chứa hàng cần chuyển đi trước
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPositionsModal(false)}
                  className="text-red-400 hover:text-red-600 p-1"
                >
                  <XIcon className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="px-6 py-4 max-h-96 overflow-y-auto">
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-yellow-600">ℹ️</span>
                  <p className="text-sm text-yellow-800">
                    <strong>Hướng dẫn:</strong> Vui lòng chuyển hàng từ các vị trí bên dưới sang vị trí khác trước khi có thể giảm kích thước kho.
                  </p>
                </div>
              </div>
              
              <div className="space-y-3">
                {positionsWithGoods.map((position, index) => (
                  <div key={index} className="border border-red-200 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-14 h-14 bg-red-100 rounded-lg flex items-center justify-center border-2 border-red-200">
                          <span className="text-lg font-bold text-red-700">
                            {position.cellCode}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 text-lg">
                            {position.productName || 'Sản phẩm không xác định'}
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                            📍 Vị trí: Hàng {position.row}, Cột {position.column}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900">
                          {position.currentAmount.toLocaleString()} / {position.maxCapacity.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">
                          {Math.round((position.currentAmount / position.maxCapacity) * 100)}% đầy
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                        <span>Mức độ sử dụng</span>
                        <span>{Math.round((position.currentAmount / position.maxCapacity) * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-red-400 to-red-600 h-3 rounded-full transition-all duration-300" 
                          style={{ width: `${(position.currentAmount / position.maxCapacity) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="px-6 py-4 bg-red-50 border-t border-red-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-red-700">
                    <span className="font-bold text-lg">{positionsWithGoods.length}</span> vị trí cần chuyển hàng
                  </div>
                  <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                    ⚠️ Không thể giảm kích thước
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowPositionsModal(false)}
                    className="px-6 py-2 border border-red-300 rounded-md text-red-700 bg-white hover:bg-red-50 font-medium"
                  >
                    Đóng
                  </button>
                  <button
                    onClick={() => {
                      setShowPositionsModal(false);
                      // TODO: Navigate to inventory management to move goods
                      showNotification({
                        message: 'Chuyển đến trang quản lý kho để di chuyển hàng hóa',
                        type: 'info'
                      });
                    }}
                    className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 font-medium"
                  >
                    📦 Chuyển đến quản lý kho
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
};
export default WarehouseConfigModal;