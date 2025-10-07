import React, { useState, useEffect } from 'react';
import { XIcon, RefreshCwIcon, CheckIcon, Search, DownloadIcon, ClipboardListIcon } from 'lucide-react';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';
import { useUser } from '../../context/UserContext';
type InventoryCheckModalProps = {
  onClose: () => void;
  warehouse: string;
  warehouseId?: number;
};
const InventoryCheckModal: React.FC<InventoryCheckModalProps> = ({
  onClose,
  warehouse,
  warehouseId
}) => {
  const { currentUser } = useUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  // Handle select all checkbox
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedItems(new Set());
      setSelectAll(false);
    } else {
      const nonEmptyItems = items.filter(item => !item.isEmpty);
      const newSelectedItems = new Set(nonEmptyItems.map(item => item.id));
      setSelectedItems(newSelectedItems);
      setSelectAll(true);
    }
  };

  // Handle individual checkbox
  const handleItemSelect = (itemId: string) => {
    const newSelectedItems = new Set(selectedItems);
    if (newSelectedItems.has(itemId)) {
      newSelectedItems.delete(itemId);
    } else {
      newSelectedItems.add(itemId);
    }
    setSelectedItems(newSelectedItems);
    
    // Update select all state
    const nonEmptyItems = items.filter(item => !item.isEmpty);
    setSelectAll(newSelectedItems.size === nonEmptyItems.length);
  };

  // Handle refresh data
  const handleRefresh = async () => {
    setLoading(true);
    try {
      const allCellsResponse = await apiService.get(`/inventorycheck/warehouse/${warehouseId || 19}/all-cells`) as any;
      
      if (allCellsResponse.success) {
        const items = allCellsResponse.data.map((item: any) => {
          const isEmpty = !item.productId || item.productId === null || item.systemQuantity <= 0;
          
          return {
            id: isEmpty ? `empty-${item.warehouseCellId || 'new'}` : `${item.productId}-${item.warehouseCellId}`,
            productId: item.productId,
            warehouseCellId: item.warehouseCellId,
            code: isEmpty ? 'TRỐNG' : item.productCode,
            name: isEmpty ? 'Vị trí trống' : item.productName,
            location: item.location,
            systemQuantity: item.systemQuantity || 0,
            actualQuantity: item.actualQuantity || 0,
            difference: item.difference || 0,
            status: item.status || (isEmpty ? 'empty' : 'pending'),
            statusValue: isEmpty ? 'Trống' : (item.systemQuantity > 0 ? `${item.systemQuantity} đơn vị` : '0 đơn vị'),
            notes: item.notes || '',
            isEmpty: isEmpty,
            batchNumber: item.batchNumber,
            productionDate: item.productionDate,
            expiryDate: item.expiryDate,
            supplier: item.supplier,
            unitPrice: item.unitPrice
          };
        });
        
        items.sort((a: any, b: any) => {
          if (a.isEmpty && !b.isEmpty) return 1;
          if (!a.isEmpty && b.isEmpty) return -1;
          return a.location.localeCompare(b.location);
        });
        
        setItems(items);
        setSelectedItems(new Set());
        setSelectAll(false);
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast.error('❌ Lỗi khi tải lại dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  // Handle export report
  const handleExportReport = () => {
    const selectedItemsData = items.filter(item => selectedItems.has(item.id));
    
    if (selectedItemsData.length === 0) {
      toast.error('❌ Vui lòng chọn ít nhất một sản phẩm để xuất báo cáo');
      return;
    }

    // Create CSV content
    const headers = ['Mã sản phẩm', 'Tên sản phẩm', 'Vị trí', 'Tồn kho hệ thống', 'Kiểm kê thực tế', 'Chênh lệch', 'Trạng thái', 'Ghi chú'];
    const csvContent = [
      headers.join(','),
      ...selectedItemsData.map(item => [
        item.code,
        item.name,
        item.location,
        item.systemQuantity,
        item.actualQuantity,
        item.difference,
        item.statusValue,
        item.notes
      ].join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `kiem_ke_${warehouse}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('📊 Xuất báo cáo thành công!');
  };

  // Load employees on component mount
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setLoadingEmployees(true);
        const response = await apiService.get('/maintenance/employees') as any;
        if (response.success) {
          setEmployees(response.data);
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

  // Load warehouse products for inventory check
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        
        // Load all cells from the new API
        const allCellsResponse = await apiService.get(`/inventorycheck/warehouse/${warehouseId || 19}/all-cells`) as any;
        
        if (allCellsResponse.success) {
          // Filter cells that have products
          const cellsWithProducts = allCellsResponse.data.filter((item: any) => item.productId && item.productId !== null);
          
          // Transform API data to items format
          const items = allCellsResponse.data.map((item: any) => {
            // Determine if cell is empty based on productId and systemQuantity
            const isEmpty = !item.productId || item.productId === null || item.systemQuantity <= 0;
            
            return {
              id: isEmpty ? `empty-${item.warehouseCellId || 'new'}` : `${item.productId}-${item.warehouseCellId}`,
              productId: item.productId,
              warehouseCellId: item.warehouseCellId,
              code: isEmpty ? 'TRỐNG' : item.productCode,
              name: isEmpty ? 'Vị trí trống' : item.productName,
              location: item.location,
              systemQuantity: item.systemQuantity || 0,
              actualQuantity: item.actualQuantity || 0,
              difference: item.difference || 0,
              status: item.status || (isEmpty ? 'empty' : 'pending'),
              statusValue: isEmpty ? 'Trống' : (item.systemQuantity > 0 ? `${item.systemQuantity} đơn vị` : '0 đơn vị'),
              notes: item.notes || '',
              isEmpty: isEmpty,
              batchNumber: item.batchNumber,
              productionDate: item.productionDate,
              expiryDate: item.expiryDate,
              supplier: item.supplier,
              unitPrice: item.unitPrice
            };
          });
          
          // Sort: products first, then empty cells
          items.sort((a: any, b: any) => {
            if (a.isEmpty && !b.isEmpty) return 1;
            if (!a.isEmpty && b.isEmpty) return -1;
            return a.location.localeCompare(b.location);
          });
          
          setItems(items);
        } else {
          // Fallback to old API
          const response = await apiService.get(`/inventorycheck/warehouse/${warehouseId || 1}/products`) as any;
          if (response.success) {
            const products = response.data.map((product: any) => ({
              id: product.productId,
              productId: product.productId,
              warehouseCellId: product.warehouseCellId,
              code: product.productCode,
              name: product.productName,
              location: product.location,
              systemQuantity: product.systemQuantity,
              actualQuantity: 0,
              status: 'pending',
              statusValue: `${product.systemQuantity} đơn vị`,
              notes: '',
              isEmpty: false
            }));
            setItems(products);
          }
        }
      } catch (error) {
        console.error('Error loading products:', error);
        toast.error('❌ Lỗi khi tải danh sách sản phẩm', {
          description: 'Vui lòng thử lại sau',
          duration: 4000,
        });
      } finally {
        setLoading(false);
      }
    };

    if (warehouseId) {
      loadProducts();
    }
  }, [warehouseId]);
  const handleActualQuantityChange = (id: number, value: number) => {
    setItems(prevItems => prevItems.map(item => {
      if (item.id === id) {
        const newStatus = value === item.systemQuantity ? 'matched' : value !== 0 ? 'mismatch' : 'pending';
        const diff = value - item.systemQuantity;
        const statusValue = diff === 0 ? '0 đơn vị' : diff > 0 ? `+${diff} đơn vị` : `${diff} đơn vị`;
        return {
          ...item,
          actualQuantity: value,
          difference: diff,
          status: newStatus,
          statusValue: statusValue,
          notes: newStatus === 'matched' ? 'Kiểm kê đúng' : newStatus === 'mismatch' ? diff > 0 ? `Thừa ${diff} bao` : `Thiếu ${-diff} bao` : ''
        };
      }
      return item;
    }));
  };
  const filteredItems = items.filter(item => {
    // Apply search filter
    if (searchQuery && !(item.code.toLowerCase().includes(searchQuery.toLowerCase()) || item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.location.toLowerCase().includes(searchQuery.toLowerCase()))) {
      return false;
    }
    // Apply status filter
    if (selectedStatus !== 'all' && item.status !== selectedStatus) {
      return false;
    }
    return true;
  });
  // Calculate statistics
  const totalCells = items.length;
  const occupiedCells = items.filter(item => !item.isEmpty).length;
  const emptyCells = items.filter(item => item.isEmpty).length;
  const checkedItems = items.filter(item => !item.isEmpty && (item.status === 'matched' || item.status === 'mismatch')).length;
  const mismatchItems = items.filter(item => !item.isEmpty && item.status === 'mismatch').length;
  
  const stats = {
    total: totalCells,
    occupied: occupiedCells,
    empty: emptyCells,
    checked: checkedItems,
    mismatch: mismatchItems,
    progress: occupiedCells > 0 ? Math.round(checkedItems / occupiedCells * 100) : 0
  };
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <div className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
            CHỜ KIỂM TRA
          </div>;
      case 'matched':
        return <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
            KHỚP DỮ LIỆU
          </div>;
      case 'mismatch':
        return <div className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
            CHÊNH LỆCH
          </div>;
      default:
        return <div className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
            KHÔNG XÁC ĐỊNH
          </div>;
    }
  };
  const handleSave = async () => {
    if (!selectedEmployee) {
      toast.error('❌ Vui lòng chọn nhân viên thực hiện kiểm kê', {
        description: 'Bạn cần chọn nhân viên trước khi lưu kiểm kê',
        duration: 4000,
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const checkNumber = `KK${Date.now()}`;
      const checkData = {
        checkNumber: checkNumber,
        description: `Kiểm kê kho ${warehouse}`,
        checkDate: new Date().toISOString(),
        notes: '',
        warehouseId: warehouseId || 1,
        createdBy: selectedEmployee || currentUser?.username || 'System',
        items: items
          .filter(item => !item.isEmpty && item.productId !== null) // Exclude empty cells
          .map(item => ({
            productId: item.productId,
            warehouseCellId: item.warehouseCellId,
            productCode: item.code,
            productName: item.name,
            location: item.location,
            systemQuantity: item.systemQuantity,
            actualQuantity: item.actualQuantity,
            notes: item.notes
          }))
      };

      await apiService.post('/inventorycheck', checkData);
      
      setIsSubmitting(false);
      setSubmitSuccess(true);
      toast.success('📋 Kiểm kê đã được lưu thành công!', {
        description: 'Dữ liệu kiểm kê đã được cập nhật vào hệ thống',
        duration: 4000,
      });
      
      // Close modal after showing success message
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Error saving inventory check:', error);
      setIsSubmitting(false);
      toast.error('❌ Lỗi khi lưu kiểm kê', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 p-4 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-white p-2 rounded-full mr-3">
              <ClipboardListIcon className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              Kiểm Kê Kho Hàng - {warehouse}
            </h2>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-400 disabled:opacity-50"
            >
              <RefreshCwIcon className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
              Tải lại
            </button>
            <button
              onClick={handleExportReport}
              disabled={selectedItems.size === 0}
              className="flex items-center px-3 py-2 bg-green-500 text-white rounded-md hover:bg-green-400 disabled:opacity-50"
            >
              <DownloadIcon className="h-4 w-4 mr-1" />
              Xuất báo cáo
            </button>
            <button onClick={onClose} className="text-white hover:text-gray-200 ml-2">
              <XIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="text-center py-8">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
                <RefreshCwIcon className="h-6 w-6 text-blue-600 animate-spin" />
              </div>
              <h3 className="mt-3 text-lg font-medium text-gray-900">
                Đang tải danh sách sản phẩm...
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Vui lòng chờ trong giây lát
              </p>
            </div>
          ) : submitSuccess ? <div className="text-center py-8">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                <CheckIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="mt-3 text-lg font-medium text-gray-900">
                Kiểm kê đã được lưu thành công!
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Dữ liệu kiểm kê đã được cập nhật vào hệ thống.
              </p>
            </div> : <>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <div className="bg-blue-50 border border-blue-200 rounded-md px-3 py-1.5">
                    <span className="text-sm text-blue-800">
                      Kiểm kê kho:{' '}
                      <span className="font-semibold">{warehouse}</span>
                    </span>
                  </div>
                  <span className="text-gray-500 text-sm">
                    Ngày: {new Date().toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button className="bg-green-600 text-white px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-green-700" onClick={handleSave} disabled={isSubmitting}>
                    {isSubmitting ? <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Đang lưu...
                      </> : <>
                        <CheckIcon className="h-4 w-4 mr-1" />
                        Lưu kiểm kê
                      </>}
                  </button>
                </div>
              </div>
              {/* Stats */}
              <div className="grid grid-cols-5 gap-4 mb-6">
                <div className="bg-white rounded-lg p-4 flex items-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-white font-bold">{stats.total}</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tổng vị trí</p>
                    <p className="text-xs text-gray-400">Tất cả cells</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 flex items-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-white font-bold">{stats.occupied}</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Có hàng</p>
                    <p className="text-xs text-gray-400">Vị trí có sản phẩm</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 flex items-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-gray-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-white font-bold">{stats.empty}</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Trống</p>
                    <p className="text-xs text-gray-400">Vị trí trống</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 flex items-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-white font-bold">{stats.checked}</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Đã kiểm tra</p>
                    <p className="text-xs text-gray-400">
                      {stats.occupied - stats.checked} còn lại
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 flex items-center shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <span className="text-white font-bold">{stats.mismatch}</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Chênh lệch</p>
                    <p className="text-xs text-gray-400">Cần xử lý</p>
                  </div>
                </div>
              </div>
              {/* Search and filters */}
              <div className="flex items-center space-x-4 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input type="text" placeholder="Tìm kiếm theo mã, tên sản phẩm, vị trí..." className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <select className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}>
                  <option value="all">Tất cả trạng thái</option>
                  <option value="pending">Chờ kiểm tra</option>
                  <option value="matched">Khớp dữ liệu</option>
                  <option value="mismatch">Chênh lệch</option>
                </select>
              </div>
              
              {/* Selection info */}
              <div className="mb-2 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Đã chọn: <span className="font-semibold text-blue-600">{selectedItems.size}</span> / {items.filter(item => !item.isEmpty).length} sản phẩm
                </div>
                {selectedItems.size > 0 && (
                  <button
                    onClick={() => {
                      setSelectedItems(new Set());
                      setSelectAll(false);
                    }}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Bỏ chọn tất cả
                  </button>
                )}
              </div>
              
              {/* Table */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <input 
                          type="checkbox" 
                          className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" 
                          checked={selectAll}
                          onChange={handleSelectAll}
                        />
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mã sản phẩm
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tên sản phẩm
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vị trí
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tồn kho hệ thống
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Kiểm kê thực tế
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Chênh lệch
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Trạng thái
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ghi chú
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredItems.map(item => <tr key={item.id} className={`hover:bg-gray-50 ${item.isEmpty ? 'bg-gray-50' : ''}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input 
                            type="checkbox" 
                            className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500" 
                            disabled={item.isEmpty}
                            checked={selectedItems.has(item.id)}
                            onChange={() => handleItemSelect(item.id)}
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium">
                          <span className={item.isEmpty ? 'text-gray-500' : 'text-amber-600'}>
                            {item.code}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={item.isEmpty ? 'text-gray-500' : ''}>
                            {item.name}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-blue-600">
                          {item.location}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.isEmpty ? '-' : item.systemQuantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.isEmpty ? (
                            <span className="text-gray-400 text-sm">Không áp dụng</span>
                          ) : (
                            <input type="number" className="w-20 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" value={item.actualQuantity} onChange={e => handleActualQuantityChange(item.id, parseInt(e.target.value) || 0)} />
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.isEmpty ? (
                            <div className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded">
                              Trống
                            </div>
                          ) : item.status === 'pending' ? (
                            <div className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded">
                              -
                            </div>
                          ) : item.status === 'matched' ? (
                            <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                              0 đơn vị
                            </div>
                          ) : (
                            <div className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
                              {item.statusValue}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.isEmpty ? (
                            <div className="bg-gray-100 text-gray-500 text-xs px-2 py-1 rounded">
                              TRỐNG
                            </div>
                          ) : (
                            getStatusBadge(item.status)
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.isEmpty ? (
                            <span className="text-gray-400 text-sm">-</span>
                          ) : (
                            <input type="text" className="w-28 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ghi chú..." value={item.notes} onChange={e => {
                              setItems(prevItems => prevItems.map(prevItem => prevItem.id === item.id ? {
                                ...prevItem,
                                notes: e.target.value
                              } : prevItem));
                            }} />
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {item.isEmpty ? (
                            <span className="text-gray-400 text-sm">-</span>
                          ) : (
                            <div className="flex space-x-1">
                              <button className="p-1 bg-green-100 text-green-700 rounded hover:bg-green-200" onClick={() => handleActualQuantityChange(item.id, item.systemQuantity)}>
                                <CheckIcon className="h-4 w-4" />
                              </button>
                              <button className="p-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200" onClick={() => handleActualQuantityChange(item.id, 0)}>
                                <RefreshCwIcon className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>)}
                  </tbody>
                </table>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ghi chú kiểm kê:
                </label>
                <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" rows={2} placeholder="Nhập ghi chú về quá trình kiểm kê..."></textarea>
              </div>
            </>}
        </div>
        {/* Footer */}
        <div className="bg-gray-50 p-4 border-t rounded-b-lg flex justify-between items-center">
          <div className="text-sm text-gray-500">
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Người thực hiện kiểm kê:
              </label>
              <select 
                className="w-64 px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" 
                value={selectedEmployee} 
                onChange={(e) => setSelectedEmployee(e.target.value)}
                disabled={loadingEmployees}
              >
                <option value="">
                  {loadingEmployees ? 'Đang tải danh sách nhân viên...' : 'Chọn nhân viên thực hiện'}
                </option>
                {employees.map(employee => (
                  <option key={employee.id} value={employee.username}>
                    {employee.fullName || employee.username} ({employee.username})
                  </option>
                ))}
              </select>
            </div>
            <div>
              Thời gian:{' '}
              <span className="font-medium">
                {new Date().toLocaleString('vi-VN', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </span>
            </div>
          </div>
          <div className="flex space-x-2">
            <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors">
              Đóng
            </button>
            {!submitSuccess && <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors" onClick={handleSave} disabled={isSubmitting}>
                {isSubmitting ? 'Đang xử lý...' : 'Hoàn thành kiểm kê'}
              </button>}
          </div>
        </div>
      </div>
    </div>;
};
export default InventoryCheckModal;