import React, { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  SearchIcon,
  RefreshCwIcon,
  EyeIcon,
  PrinterIcon,
  CalendarIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';
import Pagination from '../components/common/Pagination';
import { usePermission } from '../context/PermissionContext';
import { default as PrintImportForm } from '../components/warehouse/PrintImportForm';
import { default as PrintExportForm } from '../components/warehouse/PrintExportForm';
import CreateImportOrderForm from '../components/warehouse/CreateImportOrderForm';
import CreateExportOrderForm from '../components/warehouse/CreateExportOrderForm';
import ConfirmModal from '../components/common/ConfirmModal';

// Interfaces
interface ImportOrder {
  id: number;
  orderNumber: string;
  orderName: string;
  orderDate: string;
  expectedDeliveryDate?: string;
  actualDeliveryDate?: string;
  warehouseId: number;
  warehouseName: string;
  supplierId?: number;
  supplierName?: string;
  customerId?: number;
  customerName?: string;
  status: string;
  orderType: string;
  totalAmount?: number;
  totalValue?: number;
  notes?: string;
  createdBy?: string;
  updatedBy?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  Details?: any[];
}

interface Warehouse {
  id: number;
  warehouseName: string;
  warehouseCode: string;
  address: string;
  status: string;
}

interface WarehouseCell {
  id: number;
  cellName: string;
  cellCode: string;
  capacity: number;
  currentAmount: number;
  status: string;
}

interface Product {
  id: number;
  productName: string;
  productCode: string;
  unit: string;
  unitPrice: number;
}

interface Supplier {
  id: number;
  supplierName: string;
  supplierCode: string;
}

interface Customer {
  id: number;
  customerCode: string;
  customerName: string;
  phone?: string;
  email?: string;
  address?: string;
  contactPerson?: string;
  taxCode?: string;
  notes?: string;
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

interface ProductBatch {
  id: number;
  batchNumber: string;
  batchName: string;
  productId: number;
  productName: string;
  quantity: number;
  currentQuantity?: number;
  remainingQuantity: number;
  productionDate?: string;
  expiryDate?: string;
}

const ImportExportManagement: React.FC = () => {
  const { isButtonVisible } = usePermission();
  
  // State
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
  const [orders, setOrders] = useState<ImportOrder[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<ImportOrder[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehouseCells, setWarehouseCells] = useState<WarehouseCell[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [productBatches, setProductBatches] = useState<ProductBatch[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [orderTypeFilter, setOrderTypeFilter] = useState('');

  // Modal states
  const [showAddImportModal, setShowAddImportModal] = useState(false);
  const [showAddExportModal, setShowAddExportModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);
  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmMessage, setConfirmMessage] = useState('');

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

  const [showEditOrderModal, setShowEditOrderModal] = useState(false);
  const [showViewOrderModal, setShowViewOrderModal] = useState(false);
  const [showPrintImportModal, setShowPrintImportModal] = useState(false);
  const [showPrintExportModal, setShowPrintExportModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ImportOrder | null>(null);
  const [viewingOrder, setViewingOrder] = useState<ImportOrder | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  // Form state for add/edit order - giống hệt ImportModal
  const [formData, setFormData] = useState({
    orderName: `Nhập kho - ${new Date().toLocaleDateString('vi-VN')}`,
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    actualDeliveryDate: '',
    warehouseId: '',
    supplierId: '',
    companyId: '',
    status: 'Mới',
    orderType: 'Import',
    notes: '',
    createdBy: 'Admin',
    // Thông tin khách hàng (cho export)
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    exportReason: 'Giao hàng',
    // Thông tin vận chuyển - chỉ giữ những trường cần thiết
    containerNumber: '',
    vehiclePlateNumber: '',
    driverName: '',
    totalWeight: '',
    batchNumber: '',
    billOfLadingNumber: '',
    paymentMethod: '',
    // Thêm các trường khác từ API để load đầy đủ
    orderNumber: '',
    totalAmount: '',
    totalValue: '',
    exportTax: '',
    discount: '',
    receiptCode: '',
    importDate: '',
    voucherCode: '',
    taxRate: '',
    discountPercent: ''
  });

  // Order details state
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
  
  // Order details state management
  const [newDetail, setNewDetail] = useState({
    productId: '',
    productBatchId: '',
    warehouseCellId: '',
    quantity: 0,
    unitPrice: 0,
    batchNumber: '',
    productionDate: '',
    expiryDate: '',
    supplier: '',
    unit: 'kg',
    notes: '',
    // Thêm các trường từ ImportModal
    arrivalDate: '',
    arrivalBatchNumber: '',
    containerVehicleNumber: ''
  });

  // Load data on component mount and when activeTab changes
  useEffect(() => {
    loadOrders();
    loadWarehouses();
    loadProducts();
    loadSuppliers();
    loadCustomers();
    loadProductBatches();
  }, [activeTab]);

  // Listen for warehouse data updates
  useEffect(() => {
    const handleWarehouseDataUpdate = () => {
      // Refresh orders when import/export operations complete
      loadOrders();
    };

    // Add event listener
    window.addEventListener('warehouseDataUpdated', handleWarehouseDataUpdate);

    // Cleanup
    return () => {
      window.removeEventListener('warehouseDataUpdated', handleWarehouseDataUpdate);
    };
  }, []);

  // Filter orders based on search query, status, order type, and active tab
  useEffect(() => {
    const filtered = orders.filter(order => {
      // Backend đã filter theo orderType rồi, không cần filter lại
      
      // Apply search filter
      if (searchQuery && 
          !order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) && 
          !order.orderName.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !order.warehouseName.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !(activeTab === 'import' ? (order.supplierName || '') : (order.customerName || '')).toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Apply status filter
      if (statusFilter && order.status !== statusFilter) {
        return false;
      }

      // Apply order type filter
      if (orderTypeFilter && order.orderType !== orderTypeFilter) {
        return false;
      }

      return true;
    });

    setFilteredOrders(filtered);
  }, [orders, searchQuery, statusFilter, orderTypeFilter, activeTab]);

  // Load orders from API
  const loadOrders = async (page = currentPage) => {
    try {
      setIsLoading(true);
      // Gửi orderType filter để backend filter đúng
      const orderType = activeTab === 'import' ? 'Import' : 'Export';
      const response = await apiService.get(`/importorders?page=${page}&pageSize=10&orderType=${orderType}`) as any;
      console.log('API Response orders:', response.orders);
      setOrders(response.orders || []);
      setFilteredOrders(response.orders || []);
      setCurrentPage(response.pagination?.currentPage || 1);
      setTotalPages(response.pagination?.totalPages || 1);
      setHasNextPage(response.pagination?.hasNextPage || false);
      setHasPreviousPage(response.pagination?.hasPreviousPage || false);
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Lỗi khi tải danh sách phiếu nhập/xuất');
    } finally {
      setIsLoading(false);
    }
  };

  // Load warehouses from API
  const loadWarehouses = async () => {
    try {
      const response = await apiService.get('/importorders/warehouses') as any;
      setWarehouses(response);
    } catch (error) {
      console.error('Error loading warehouses:', error);
    }
  };

  // Load products from API
  const loadProducts = async () => {
    try {
      const response = await apiService.get('/products?page=1&pageSize=1000') as any;
      // Ensure we always set an array
      const products = response.products || response.data || response || [];
      setProducts(Array.isArray(products) ? products : []);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    }
  };

  // Load suppliers from API
  const loadSuppliers = async () => {
    try {
      const response = await apiService.get('/suppliers?page=1&pageSize=1000') as any;
      // Ensure we always set an array
      const suppliers = response.suppliers || response.data || response || [];
      setSuppliers(Array.isArray(suppliers) ? suppliers : []);
    } catch (error) {
      console.error('Error loading suppliers:', error);
      setSuppliers([]);
    }
  };

  // Load customers from API
  const loadCustomers = async () => {
    try {
      const response = await apiService.get('/customers?page=1&pageSize=1000') as any;
      setCustomers(response.customers || response);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };


  // Load product batches from API
  const loadProductBatches = async () => {
    try {
      const response = await apiService.get('/productbatches?page=1&pageSize=1000') as any;
      // Ensure we always set an array
      const batches = response.batches || response.data || response || [];
      setProductBatches(Array.isArray(batches) ? batches : []);
    } catch (error) {
      console.error('Error loading product batches:', error);
      setProductBatches([]);
    }
  };

  // Load warehouse cells when warehouse changes
  const loadWarehouseCells = async (warehouseId: number) => {
    try {
      const response = await apiService.get(`/importorders/warehouse-cells/${warehouseId}`) as any;
      // Ensure we always set an array
      const cells = response.data || response || [];
      setWarehouseCells(Array.isArray(cells) ? cells : []);
    } catch (error) {
      console.error('Error loading warehouse cells:', error);
      setWarehouseCells([]);
    }
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    loadOrders(page);
  };

  // Handle add order
  // Handle add import order
  const handleAddImportOrder = () => {
    setShowAddImportModal(true);
  };

  // Handle add export order
  const handleAddExportOrder = () => {
    setShowAddExportModal(true);
  };

  // Handle edit order - load đầy đủ thông tin từ database
  const handleEditOrder = async (order: ImportOrder) => {
    try {
      // Load chi tiết phiếu từ database
      const response = await apiService.get(`/importorders/${order.id}`) as any;
      const orderDetails = response.details || response.Details || [];
      
      setEditingOrder(order);
      setFormData({
        orderName: response.orderName || order.orderName,
        orderDate: response.orderDate ? response.orderDate.split('T')[0] : order.orderDate.split('T')[0],
        expectedDeliveryDate: response.expectedDeliveryDate ? response.expectedDeliveryDate.split('T')[0] : (order.expectedDeliveryDate ? order.expectedDeliveryDate.split('T')[0] : null),
        actualDeliveryDate: response.actualDeliveryDate ? response.actualDeliveryDate.split('T')[0] : (order.actualDeliveryDate ? order.actualDeliveryDate.split('T')[0] : ''),
        warehouseId: response.warehouseId ? response.warehouseId.toString() : order.warehouseId.toString(),
        supplierId: response.supplierId ? response.supplierId.toString() : (order.supplierId ? order.supplierId.toString() : ''),
        companyId: response.companyId ? response.companyId.toString() : '',
        status: response.status || order.status,
        orderType: response.orderType || order.orderType,
        notes: response.notes || order.notes || '',
        createdBy: response.createdBy || order.createdBy || 'Admin',
        // Thông tin khách hàng (cho export)
        customerName: response.customerName || '',
        customerPhone: response.customerPhone || '',
        customerAddress: response.customerAddress || '',
        exportReason: response.exportReason || 'Giao hàng',
        // Load thêm các trường từ database - chỉ giữ những trường cần thiết
        containerNumber: response.containerNumber || '',
        vehiclePlateNumber: response.vehiclePlateNumber || '',
        driverName: response.driverName || '',
        totalWeight: response.totalWeight ? response.totalWeight.toString() : '',
        batchNumber: response.batchNumber || '',
        billOfLadingNumber: response.billOfLadingNumber || '',
        paymentMethod: response.paymentMethod || '',
        // Load tất cả các trường khác từ API
        orderNumber: response.orderNumber || '',
        totalAmount: response.totalAmount ? response.totalAmount.toString() : '',
        totalValue: response.totalValue ? response.totalValue.toString() : '',
        exportTax: response.exportTax ? response.exportTax.toString() : '',
        discount: response.discount ? response.discount.toString() : '',
        receiptCode: response.receiptCode || '',
        importDate: response.importDate ? response.importDate.split('T')[0] : '',
        voucherCode: response.voucherCode || '',
        taxRate: response.taxRate ? response.taxRate.toString() : '',
        discountPercent: response.discountPercent ? response.discountPercent.toString() : ''
      });
      
      // Load chi tiết hàng hóa - map đúng các trường từ API
      const mappedOrderDetails = orderDetails.map((detail: any) => {
        const mapped = {
          productId: detail.productId || detail.ProductId?.toString() || '',
          productBatchId: detail.productBatchId || detail.ProductBatchId?.toString() || '',
          warehouseCellId: detail.warehouseCellId || detail.WarehouseCellId?.toString() || '',
          quantity: detail.quantity || detail.Quantity || 0,
          unitPrice: detail.unitPrice || detail.UnitPrice || 0,
          batchNumber: detail.batchNumber || detail.BatchNumber || '',
          productionDate: detail.productionDate ? detail.productionDate.split('T')[0] : (detail.ProductionDate ? detail.ProductionDate.split('T')[0] : ''),
          expiryDate: detail.expiryDate ? detail.expiryDate.split('T')[0] : (detail.ExpiryDate ? detail.ExpiryDate.split('T')[0] : ''),
          supplier: detail.supplier || detail.Supplier || '',
          unit: detail.unit || detail.Unit || 'kg',
          notes: detail.notes || detail.Notes || '',
          // Thêm các trường mới
          arrivalDate: detail.arrivalDate ? detail.arrivalDate.split('T')[0] : (detail.ArrivalDate ? detail.ArrivalDate.split('T')[0] : ''),
          arrivalBatchNumber: detail.arrivalBatchNumber || detail.ArrivalBatchNumber || '',
          containerVehicleNumber: detail.containerVehicleNumber || detail.ContainerVehicleNumber || '',
          // Thêm các trường cần thiết cho hiển thị
          productName: detail.productName || detail.ProductName || '',
          cellName: detail.cellName || detail.CellName || '',
          totalPrice: detail.totalPrice || detail.TotalPrice || 0
        };
        return mapped;
      });
      
      setOrderDetails(mappedOrderDetails);
      
      // Load warehouse cells và product batches khi edit
      if (response.warehouseId || response.WarehouseId) {
        await loadWarehouseCells(response.warehouseId || response.WarehouseId);
      }
      await loadProductBatches();
      
      setShowEditOrderModal(true);
    } catch (error) {
      console.error('Error loading order details:', error);
      toast.error('Lỗi khi tải chi tiết phiếu');
    }
  };

  // Handle view order
  const handleViewOrder = async (order: ImportOrder) => {
    try {
      const response = await apiService.get(`/importorders/${order.id}`) as any;
      // Load order details
      setViewingOrder(response);
      setShowViewOrderModal(true);
    } catch (error) {
      console.error('Error loading order details:', error);
      toast.error('Lỗi khi tải chi tiết phiếu');
    }
  };

  // Handle print import order
  const handlePrintImport = async (order: ImportOrder) => {
    try {
      const response = await apiService.get(`/importorders/${order.id}`) as any;
      setViewingOrder(response);
      setShowPrintImportModal(true);
    } catch (error) {
      console.error('Error loading order details:', error);
      toast.error('Lỗi khi tải chi tiết phiếu');
    }
  };

  // Handle print export order
  const handlePrintExport = async (order: ImportOrder) => {
    try {
      const response = await apiService.get(`/importorders/${order.id}`) as any;
      setViewingOrder(response);
      setShowPrintExportModal(true);
    } catch (error) {
      console.error('Error loading order details:', error);
      toast.error('Lỗi khi tải chi tiết phiếu');
    }
  };

  // Handle save order
  const handleSaveOrder = async () => {
    try {
      // Validation
      if (!formData.orderName || formData.orderName.trim() === '') {
        toast.error('Tên phiếu nhập không được để trống');
        return;
      }
      
      if (!formData.warehouseId || formData.warehouseId === '') {
        toast.error('Vui lòng chọn kho');
        return;
      }
      
      if (orderDetails.length === 0) {
        toast.error('Vui lòng thêm ít nhất một sản phẩm');
        return;
      }
      
      // Validate each order detail
      for (let i = 0; i < orderDetails.length; i++) {
        const detail = orderDetails[i];
        if (!detail.productId || !detail.warehouseCellId || !detail.quantity || detail.quantity <= 0) {
          toast.error(`Sản phẩm thứ ${i + 1} thiếu thông tin bắt buộc (sản phẩm, vị trí kho, số lượng)`);
          return;
        }
      }
      
      // Validation completed
      // Clean up data before sending
      const cleanFormData = { ...formData } as any;
      
      // Convert empty strings to null for optional fields
      if (cleanFormData.expectedDeliveryDate === '') cleanFormData.expectedDeliveryDate = null;
      if (cleanFormData.actualDeliveryDate === '') cleanFormData.actualDeliveryDate = null;
      if (cleanFormData.supplierId === '') cleanFormData.supplierId = null;
      if (cleanFormData.companyId === '') cleanFormData.companyId = null;
      
      // Calculate total amount and value like ImportModal
      const totalAmount = orderDetails.reduce((sum, detail) => sum + detail.quantity, 0);
      const totalValue = orderDetails.reduce((sum, detail) => sum + (detail.totalPrice || 0), 0);

      const orderData = {
        orderName: cleanFormData.orderName,
        orderDate: new Date(cleanFormData.orderDate).toISOString(),
        expectedDeliveryDate: cleanFormData.expectedDeliveryDate ? new Date(cleanFormData.expectedDeliveryDate).toISOString() : null,
        actualDeliveryDate: cleanFormData.actualDeliveryDate ? new Date(cleanFormData.actualDeliveryDate).toISOString() : null,
        warehouseId: parseInt(cleanFormData.warehouseId),
        supplierId: cleanFormData.supplierId ? parseInt(cleanFormData.supplierId) : null,
        companyId: cleanFormData.companyId ? parseInt(cleanFormData.companyId) : null,
        status: cleanFormData.status || 'Pending',
        orderType: cleanFormData.orderType || 'Import',
        totalAmount: totalAmount,
        totalValue: totalValue,
        containerNumber: cleanFormData.containerNumber,
        vehiclePlateNumber: cleanFormData.vehiclePlateNumber,
        driverName: cleanFormData.driverName,
        totalWeight: cleanFormData.totalWeight ? parseFloat(cleanFormData.totalWeight) : null,
        batchNumber: cleanFormData.batchNumber,
        billOfLadingNumber: cleanFormData.billOfLadingNumber,
        exportTax: cleanFormData.exportTax ? parseFloat(cleanFormData.exportTax) : null,
        discount: cleanFormData.discount ? parseFloat(cleanFormData.discount) : null,
        paymentMethod: cleanFormData.paymentMethod,
        receiptCode: cleanFormData.receiptCode,
        importDate: cleanFormData.importDate ? new Date(cleanFormData.importDate).toISOString() : null,
        notes: cleanFormData.notes,
        createdBy: cleanFormData.createdBy || 'System',
        voucherCode: cleanFormData.voucherCode,
        taxRate: cleanFormData.taxRate ? parseFloat(cleanFormData.taxRate) : null,
        discountPercent: cleanFormData.discountPercent ? parseFloat(cleanFormData.discountPercent) : null,
        details: orderDetails.map(detail => ({
          productId: detail.productId,
          productBatchId: detail.productBatchId,
          warehouseCellId: detail.warehouseCellId,
          quantity: detail.quantity,
          receivedQuantity: detail.quantity,
          remainingQuantity: detail.quantity,
          unitPrice: detail.unitPrice,
          totalPrice: detail.totalPrice,
          batchNumber: detail.batchNumber,
          productionDate: detail.productionDate ? new Date(detail.productionDate).toISOString() : null,
          expiryDate: detail.expiryDate ? new Date(detail.expiryDate).toISOString() : null,
          supplier: detail.supplier,
          unit: detail.unit,
          arrivalDate: detail.arrivalDate ? new Date(detail.arrivalDate).toISOString() : null,
          arrivalBatchNumber: detail.arrivalBatchNumber ? parseInt(detail.arrivalBatchNumber) : null,
          containerVehicleNumber: detail.containerVehicleNumber ? parseInt(detail.containerVehicleNumber) : null,
          notes: detail.notes
        }))
      };
      // Prepare order data

      if (editingOrder) {
        // Update existing order
        try {
          await apiService.put(`/importorders/${editingOrder.id}`, orderData);
          toast.success('✅ Cập nhật phiếu thành công!', {
            description: 'Phiếu đã được cập nhật và lưu vào hệ thống',
            duration: 4000,
          });
          setShowEditOrderModal(false);
        } catch (error: any) {
          console.error('Update error details:', error);
          if (error.response?.data?.errors) {
            console.error('Validation errors:', error.response.data.errors);
            toast.error(`Lỗi validation: ${JSON.stringify(error.response.data.errors)}`);
          } else {
            toast.error('Lỗi khi cập nhật phiếu');
          }
          return;
        }
      } else {
        // Create new order
        try {
          await apiService.post('/importorders', orderData);
          toast.success('✅ Tạo phiếu thành công!', {
            description: 'Phiếu mới đã được tạo và lưu vào hệ thống',
            duration: 4000,
          });
          setShowAddImportModal(false);
        } catch (error: any) {
          console.error('Create error details:', error);
          if (error.response?.data?.errors) {
            console.error('Validation errors:', error.response.data.errors);
            const errorMessages = Object.values(error.response.data.errors).flat();
            toast.error(`Lỗi validation: ${errorMessages.join(', ')}`);
          } else {
            toast.error('Lỗi khi tạo phiếu');
          }
          return;
        }
      }

      setEditingOrder(null);
      loadOrders();
    } catch (error) {
      console.error('Error saving order:', error);
      toast.error('Lỗi khi lưu phiếu');
    }
  };

  // Handle delete order
  const handleDeleteOrder = async (order: ImportOrder) => {
    showConfirm(
      'Xác nhận xóa phiếu',
      `Bạn có chắc chắn muốn xóa phiếu "${order.orderNumber}"? Hành động này không thể hoàn tác.`,
      async () => {
        try {
          await apiService.delete(`/importorders/${order.id}`);
          toast.success('✅ Xóa phiếu thành công!', {
            description: 'Phiếu đã được xóa khỏi hệ thống',
            duration: 4000,
        });
          loadOrders();
        } catch (error) {
          console.error('Error deleting order:', error);
          toast.error('Lỗi khi xóa phiếu');
        }
      }
    );
  };

  // Handle refresh
  const handleRefresh = () => {
    loadOrders();
    toast.success('🔄 Đã tải lại dữ liệu thành công!', {
      description: 'Danh sách phiếu đã được cập nhật mới nhất',
      duration: 3000,
    });
  };

  // Handle warehouse change
  const handleWarehouseChange = (warehouseId: string) => {
    setFormData({...formData, warehouseId});
    if (warehouseId) {
      loadWarehouseCells(parseInt(warehouseId));
    }
  };

  // Handle customer change
  const handleCustomerChange = (customerId: string) => {
    const customer = customers.find(c => c.id === parseInt(customerId));
    setFormData(prev => ({ 
      ...prev, 
      supplierId: customerId, // Sử dụng supplierId để tương thích với formData hiện tại
      customerName: customer?.customerName || '',
      customerPhone: customer?.phone || '',
      customerAddress: customer?.address || ''
    }));
  };

  // Add order detail
  const handleAddOrderDetail = () => {
    if (newDetail.productId && newDetail.warehouseCellId && newDetail.quantity > 0) {
      const product = products.find(p => p.id === parseInt(newDetail.productId));
      const batch = productBatches.find(b => b.id === parseInt(newDetail.productBatchId));
      
      // Kiểm tra số lượng lô hàng nếu có chọn lô hàng
      if (newDetail.productBatchId && batch) {
        const currentQuantity = batch.currentQuantity || 0;
        const maxQuantity = batch.quantity || 0;
        const remainingQuantity = batch.remainingQuantity || (maxQuantity - currentQuantity);
        
        // Validate batch capacity
        
        if (remainingQuantity <= 0) {
          toast.error(`Lô hàng ${batch.batchNumber} đã đủ số lượng (${currentQuantity}/${maxQuantity}). Không thể thêm hàng vào lô này.`);
          return;
        }
        
        if (newDetail.quantity > remainingQuantity) {
          toast.error(`Lô hàng ${batch.batchNumber} chỉ còn ${remainingQuantity} đơn vị trống. Bạn đang cố thêm ${newDetail.quantity} đơn vị.`);
          return;
        }
      }
      
      const detail = {
        ...newDetail,
        productId: parseInt(newDetail.productId),
        productBatchId: newDetail.productBatchId ? parseInt(newDetail.productBatchId) : null,
        warehouseCellId: parseInt(newDetail.warehouseCellId),
        productName: product?.productName || '',
        batchNumber: batch?.batchNumber || newDetail.batchNumber,
        totalPrice: newDetail.unitPrice * newDetail.quantity
      };

      setOrderDetails([...orderDetails, detail]);
      setNewDetail({
        productId: '',
        productBatchId: '',
        warehouseCellId: '',
        quantity: 0,
        unitPrice: 0,
        batchNumber: '',
        productionDate: '',
        expiryDate: '',
        supplier: '',
        unit: 'kg',
        notes: '',
        arrivalDate: '',
        arrivalBatchNumber: '',
        containerVehicleNumber: ''
      });
    }
  };

  // Remove order detail
  const handleRemoveOrderDetail = (index: number) => {
    setOrderDetails(orderDetails.filter((_, i) => i !== index));
  };

  // Get status badge color
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'InProgress': return 'bg-blue-100 text-blue-800';
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get order type badge color
  const getOrderTypeBadgeColor = (orderType: string) => {
    switch (orderType) {
      case 'Import': return 'bg-green-100 text-green-800';
      case 'Export': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Quản lý Nhập/Xuất hàng</h1>
        <p className="text-gray-600">Quản lý phiếu nhập và xuất hàng trong kho</p>
        
        {/* Tabs */}
        <div className="mt-4">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('import')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'import'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Phiếu nhập hàng
              </button>
              <button
                onClick={() => setActiveTab('export')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'export'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Phiếu xuất hàng
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <SearchIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={activeTab === 'import' ? "Tìm kiếm theo số phiếu, tên phiếu, kho, nhà cung cấp..." : "Tìm kiếm theo số phiếu, tên phiếu, kho, khách hàng..."}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="Pending">Chờ xử lý</option>
            <option value="InProgress">Đang xử lý</option>
            <option value="Completed">Hoàn thành</option>
            <option value="Cancelled">Đã hủy</option>
          </select>
          <select
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={orderTypeFilter}
            onChange={(e) => setOrderTypeFilter(e.target.value)}
          >
            <option value="">Tất cả loại</option>
            <option value="Import">Nhập hàng</option>
            <option value="Export">Xuất hàng</option>
          </select>
          <div className="flex space-x-2">
            {activeTab === 'import' && isButtonVisible('btn_add_import_order') && (
              <button
                onClick={handleAddImportOrder}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Tạo phiếu nhập
              </button>
            )}
            {activeTab === 'export' && isButtonVisible('btn_add_export_order') && (
              <button
                onClick={handleAddExportOrder}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Tạo phiếu xuất
              </button>
            )}
            {isButtonVisible('btn_refresh_orders') && (
              <button
                onClick={handleRefresh}
                className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <RefreshCwIcon className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Số phiếu
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tên phiếu
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày tạo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kho
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {activeTab === 'import' ? 'Nhà cung cấp' : 'Khách hàng'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loại
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tổng giá trị
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="px-6 py-4 text-center">
                    <div className="flex justify-center items-center">
                      <RefreshCwIcon className="h-5 w-5 animate-spin mr-2" />
                      Đang tải...
                    </div>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-4 text-center text-gray-500">
                    Không có phiếu nào
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.orderName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.orderDate).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.warehouseName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {activeTab === 'import' ? (order.supplierName || 'Chưa có') : (order.customerName || 'Chưa có')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getOrderTypeBadgeColor(order.orderType)}`}>
                        {order.orderType === 'Import' ? 'Nhập hàng' : 'Xuất hàng'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(order.status)}`}>
                        {order.status === 'Pending' ? 'Chờ xử lý' :
                         order.status === 'InProgress' ? 'Đang xử lý' :
                         order.status === 'Completed' ? 'Hoàn thành' :
                         order.status === 'Cancelled' ? 'Đã hủy' : order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.totalValue ? formatCurrency(order.totalValue) : 'Chưa có'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {isButtonVisible('btn_view_order') && (
                        <button
                          onClick={() => handleViewOrder(order)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="Xem chi tiết"
                        >
                          <EyeIcon className="h-5 w-5" />
                        </button>
                      )}
                      {isButtonVisible('btn_edit_order') && (
                        <button
                          onClick={() => handleEditOrder(order)}
                          className="text-yellow-600 hover:text-yellow-900"
                          title="Chỉnh sửa"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </button>
                      )}
                      {isButtonVisible('btn_print_order') && (
                        <button
                          onClick={() => order.orderType === 'Import' ? handlePrintImport(order) : handlePrintExport(order)}
                          className="text-blue-600 hover:text-blue-900"
                          title="In phiếu"
                        >
                          <PrinterIcon className="h-5 w-5" />
                        </button>
                      )}
                      {isButtonVisible('btn_delete_order') && (
                        <button
                          onClick={() => handleDeleteOrder(order)}
                          className="text-red-600 hover:text-red-900"
                          title="Xóa"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            hasNextPage={hasNextPage}
            hasPreviousPage={hasPreviousPage}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      {/* Add/Edit Import Order Modal */}
      {showEditOrderModal && formData.orderType === 'Import' && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingOrder ? 'Chỉnh sửa phiếu nhập' : 'Tạo phiếu nhập mới'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddImportModal(false);
                    setShowEditOrderModal(false);
                    setEditingOrder(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Information - giống hệt ImportModal */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-md font-medium text-gray-900 mb-3">Thông tin cơ bản</h4>
                  <div className="space-y-6">
                    {/* Hàng 1 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tên phiếu *
                        </label>
                        <input
                          type="text"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                          value={formData.orderName}
                          onChange={(e) => setFormData({...formData, orderName: e.target.value})}
                          placeholder="Nhập tên phiếu"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Ngày tạo *
                        </label>
                        <div className="relative">
                          <input
                            type="date"
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                            value={formData.orderDate}
                            onChange={(e) => setFormData({...formData, orderDate: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* Hàng 2 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Kho *
                        </label>
                        <select
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                          value={formData.warehouseId}
                          onChange={(e) => handleWarehouseChange(e.target.value)}
                        >
                          <option value="">Chọn kho</option>
                          {warehouses.map(warehouse => (
                            <option key={warehouse.id} value={warehouse.id}>
                              {warehouse.warehouseName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Nhà cung cấp
                        </label>
                        <div className="flex gap-2">
                          <select
                            className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                            value={formData.supplierId}
                            onChange={(e) => setFormData({...formData, supplierId: e.target.value})}
                          >
                            <option value="">Chọn nhà cung cấp</option>
                            {suppliers.map(supplier => (
                              <option key={supplier.id} value={supplier.id}>
                                {supplier.supplierName}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                            title="Thêm nhà cung cấp"
                            onClick={() => toast.info('Vui lòng sử dụng form tạo phiếu nhập để thêm nhà cung cấp')}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {/* Hàng 3 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Loại phiếu
                        </label>
                        <select
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                          value={formData.orderType}
                          onChange={(e) => setFormData({...formData, orderType: e.target.value})}
                        >
                          <option value="Import">Nhập hàng</option>
                          <option value="Export">Xuất hàng</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Trạng thái
                        </label>
                        <select
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                          value={formData.status}
                          onChange={(e) => setFormData({...formData, status: e.target.value})}
                        >
                          <option value="Mới">Mới</option>
                          <option value="Đang xử lý">Đang xử lý</option>
                          <option value="Hoàn thành">Hoàn thành</option>
                          <option value="Hủy">Hủy</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Thông tin vận chuyển - chỉ giữ những trường cần thiết */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Thông tin vận chuyển</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số container
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={formData.containerNumber}
                        onChange={(e) => setFormData({...formData, containerNumber: e.target.value})}
                        placeholder="Nhập số container"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Biển số xe
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={formData.vehiclePlateNumber}
                        onChange={(e) => setFormData({...formData, vehiclePlateNumber: e.target.value})}
                        placeholder="Nhập biển số xe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên tài xế
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={formData.driverName}
                        onChange={(e) => setFormData({...formData, driverName: e.target.value})}
                        placeholder="Nhập tên tài xế"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Trọng lượng (kg)
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={formData.totalWeight}
                        onChange={(e) => setFormData({...formData, totalWeight: e.target.value})}
                        placeholder="Nhập trọng lượng"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số đợt về
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={formData.batchNumber}
                        onChange={(e) => setFormData({...formData, batchNumber: e.target.value})}
                        placeholder="Nhập số đợt về"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số vận đơn
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={formData.billOfLadingNumber}
                        onChange={(e) => setFormData({...formData, billOfLadingNumber: e.target.value})}
                        placeholder="Nhập số vận đơn"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Hình thức TT
                      </label>
                      <select
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={formData.paymentMethod}
                        onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                      >
                        <option value="">Chọn hình thức thanh toán</option>
                        <option value="Tiền mặt">Tiền mặt</option>
                        <option value="Chuyển khoản">Chuyển khoản</option>
                        <option value="Thẻ tín dụng">Thẻ tín dụng</option>
                        <option value="Séc">Séc</option>
                        <option value="Khác">Khác</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Order Details - đồng bộ với ImportModal */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Danh sách hàng nhập</h3>
                  
                  {/* Add new detail form */}
                  <div className="bg-white p-4 rounded-md mb-4 border">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Sản phẩm *
                        </label>
                        <select
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={newDetail.productId}
                          onChange={(e) => setNewDetail({...newDetail, productId: e.target.value})}
                        >
                          <option value="">Chọn sản phẩm</option>
                          {products.map(product => (
                            <option key={product.id} value={product.id}>
                              {product.productName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Lô hàng
                        </label>
                        <select
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={newDetail.productBatchId}
                          onChange={(e) => setNewDetail({...newDetail, productBatchId: e.target.value})}
                        >
                          <option value="">Chọn lô hàng</option>
                          {productBatches
                            .filter(batch => !newDetail.productId || batch.productId === parseInt(newDetail.productId))
                            .map(batch => {
                              const currentQuantity = batch.currentQuantity || 0;
                              const maxQuantity = batch.quantity || 0;
                              const remainingQuantity = batch.remainingQuantity || (maxQuantity - currentQuantity);
                              const isFull = remainingQuantity <= 0;
                              
                              return (
                                <option 
                                  key={batch.id} 
                                  value={batch.id}
                                  disabled={isFull}
                                  style={{ color: isFull ? '#999' : '#000' }}
                                >
                                  {batch.batchNumber} - {batch.batchName} 
                                  {isFull ? ' (Đã đủ)' : ` (Còn ${remainingQuantity})`}
                                </option>
                              );
                            })}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Vị trí kho *
                        </label>
                        <select
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={newDetail.warehouseCellId}
                          onChange={(e) => setNewDetail({...newDetail, warehouseCellId: e.target.value})}
                        >
                          <option value="">Chọn vị trí</option>
                          {warehouseCells.map(cell => (
                            <option key={cell.id} value={cell.id}>
                              {cell.cellName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Số lượng *
                        </label>
                        <input
                          type="number"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={newDetail.quantity}
                          onChange={(e) => setNewDetail({...newDetail, quantity: parseInt(e.target.value) || 0})}
                          min="1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Đơn giá
                        </label>
                        <input
                          type="number"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          value={newDetail.unitPrice}
                          onChange={(e) => setNewDetail({...newDetail, unitPrice: parseFloat(e.target.value) || 0})}
                          min="0"
                          step="0.01"
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          onClick={handleAddOrderDetail}
                          className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 flex items-center justify-center"
                        >
                          <PlusIcon className="h-4 w-4 mr-2" />
                          + Thêm hàng
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Order details list */}
                  {orderDetails.length > 0 && (
                    <div className="border border-gray-200 rounded-md">
                      <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                        <h4 className="text-sm font-medium text-gray-900">Danh sách hàng hóa</h4>
                      </div>
                      <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                        <div className="grid grid-cols-7 gap-4 text-xs font-medium text-gray-500 uppercase">
                          <div>Sản phẩm</div>
                          <div>Lô hàng</div>
                          <div>Vị trí kho</div>
                          <div>Số lượng</div>
                          <div>Đơn giá</div>
                          <div>Thành tiền</div>
                          <div>Đơn vị</div>
                        </div>
                      </div>
                      <div className="divide-y divide-gray-200">
                        {orderDetails.map((detail, index) => (
                          <div key={index} className="px-4 py-3 flex items-center justify-between">
                            <div className="flex-1 grid grid-cols-7 gap-4">
                              <div className="text-sm text-gray-900">{detail.productName}</div>
                              <div className="text-sm text-gray-500">{detail.batchNumber || 'Chưa có'}</div>
                              <div className="text-sm text-gray-500">{detail.cellName || 'Chưa có'}</div>
                              <div className="text-sm text-gray-500">{detail.quantity}</div>
                              <div className="text-sm text-gray-500">
                                {detail.unitPrice && detail.unitPrice > 0 ? 
                                  formatCurrency(detail.unitPrice) :
                                  (detail.totalPrice && detail.quantity && detail.quantity > 0 ? 
                                    formatCurrency(detail.totalPrice / detail.quantity) : 
                                    formatCurrency(0))
                                }
                              </div>
                              <div className="text-sm text-gray-500">{formatCurrency(detail.totalPrice)}</div>
                              <div className="text-sm text-gray-500">{detail.unit}</div>
                            </div>
                            <button
                              onClick={() => handleRemoveOrderDetail(index)}
                              className="ml-4 text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ghi chú
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="Nhập ghi chú về phiếu này..."
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddImportModal(false);
                    setShowEditOrderModal(false);
                    setEditingOrder(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveOrder}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {editingOrder ? 'Cập nhật' : 'Tạo phiếu'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Export Order Modal */}
      {showEditOrderModal && formData.orderType === 'Export' && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingOrder ? 'Chỉnh sửa phiếu xuất' : 'Tạo phiếu xuất mới'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddImportModal(false);
                    setShowEditOrderModal(false);
                    setEditingOrder(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Information - Form xuất hàng */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-md font-medium text-gray-900 mb-4">Thông tin cơ bản</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên phiếu *
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.orderName}
                        onChange={(e) => setFormData({...formData, orderName: e.target.value})}
                        placeholder="Nhập tên phiếu"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ngày tạo *
                      </label>
                      <div className="relative">
                        <input
                          type="date"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={formData.orderDate}
                          onChange={(e) => setFormData({...formData, orderDate: e.target.value})}
                        />
                        <CalendarIcon className="h-5 w-5 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Kho *
                      </label>
                      <select
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.warehouseId}
                        onChange={(e) => handleWarehouseChange(e.target.value)}
                      >
                        <option value="">Chọn kho</option>
                        {warehouses.map(warehouse => (
                          <option key={warehouse.id} value={warehouse.id}>
                            {warehouse.warehouseName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Khách hàng *
                      </label>
                      <div className="flex gap-2">
                        <select
                          className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={formData.supplierId}
                          onChange={(e) => handleCustomerChange(e.target.value)}
                        >
                          <option value="">Chọn khách hàng</option>
                          {customers.map(customer => (
                            <option key={customer.id} value={customer.id}>
                              {customer.customerName}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                          title="Thêm khách hàng"
                          onClick={() => toast.info('Vui lòng sử dụng form tạo phiếu xuất để thêm khách hàng')}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại phiếu
                      </label>
                      <select
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value="Export"
                        disabled
                      >
                        <option value="Export">Xuất hàng</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Trạng thái
                      </label>
                      <select
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value="Mới"
                        disabled
                      >
                        <option value="Mới">Mới</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Thông tin khách hàng - Form xuất hàng */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="text-md font-medium text-gray-900 mb-4">Thông tin khách hàng</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên khách hàng
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.customerName}
                        onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                        placeholder="Nhập tên khách hàng"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số điện thoại
                      </label>
                      <input
                        type="tel"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.customerPhone}
                        onChange={(e) => setFormData({...formData, customerPhone: e.target.value})}
                        placeholder="Nhập số điện thoại"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Địa chỉ
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.customerAddress}
                        onChange={(e) => setFormData({...formData, customerAddress: e.target.value})}
                        placeholder="Nhập địa chỉ khách hàng"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lý do xuất kho
                      </label>
                      <select
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.exportReason}
                        onChange={(e) => setFormData({...formData, exportReason: e.target.value})}
                      >
                        <option value="Giao hàng">Giao hàng</option>
                        <option value="Chuyển kho">Chuyển kho</option>
                        <option value="Bán hàng">Bán hàng</option>
                        <option value="Trả hàng">Trả hàng</option>
                        <option value="Khác">Khác</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Thông tin thanh toán - Form xuất hàng */}
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="text-md font-medium text-gray-900 mb-4">Thông tin thanh toán</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Hình thức TT
                      </label>
                      <select
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.paymentMethod}
                        onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                      >
                        <option value="">Chọn hình thức TT</option>
                        <option value="Tiền mặt">Tiền mặt</option>
                        <option value="Chuyển khoản">Chuyển khoản</option>
                        <option value="Thẻ tín dụng">Thẻ tín dụng</option>
                        <option value="Séc">Séc</option>
                        <option value="Khác">Khác</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mã hóa đơn
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.receiptCode}
                        onChange={(e) => setFormData({...formData, receiptCode: e.target.value})}
                        placeholder="Nhập mã hóa đơn"
                      />
                    </div>
                  </div>
                </div>

                {/* Thông tin vận chuyển - Form xuất hàng */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-md font-medium text-gray-900 mb-4">Thông tin vận chuyển</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số container
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.containerNumber}
                        onChange={(e) => setFormData({...formData, containerNumber: e.target.value})}
                        placeholder="Nhập số container"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Biển số xe
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.vehiclePlateNumber}
                        onChange={(e) => setFormData({...formData, vehiclePlateNumber: e.target.value})}
                        placeholder="Nhập biển số xe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên tài xế
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.driverName}
                        onChange={(e) => setFormData({...formData, driverName: e.target.value})}
                        placeholder="Nhập tên tài xế"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số đợt đi
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.batchNumber}
                        onChange={(e) => setFormData({...formData, batchNumber: e.target.value})}
                        placeholder="Nhập số đợt đi"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Số vận đơn
                      </label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.billOfLadingNumber}
                        onChange={(e) => setFormData({...formData, billOfLadingNumber: e.target.value})}
                        placeholder="Nhập số vận đơn"
                      />
                    </div>
                  </div>
                </div>

                {/* Order Details - Form xuất hàng */}
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="text-md font-medium text-gray-900 mb-4">Danh sách hàng xuất</h4>
                  
                  {/* Add new detail form */}
                  <div className="bg-white p-4 rounded-md mb-4 border">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Sản phẩm *
                        </label>
                        <select
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={newDetail.productId}
                          onChange={(e) => setNewDetail({...newDetail, productId: e.target.value})}
                        >
                          <option value="">Chọn sản phẩm</option>
                          {products.map(product => (
                            <option key={product.id} value={product.id}>
                              {product.productName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Lô hàng
                        </label>
                        <select
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={newDetail.productBatchId}
                          onChange={(e) => setNewDetail({...newDetail, productBatchId: e.target.value})}
                        >
                          <option value="">Chọn lô hàng</option>
                          {productBatches
                            .filter(batch => !newDetail.productId || batch.productId === parseInt(newDetail.productId))
                            .map(batch => {
                              const currentQuantity = batch.currentQuantity || 0;
                              const maxQuantity = batch.quantity || 0;
                              const remainingQuantity = batch.remainingQuantity || (maxQuantity - currentQuantity);
                              const isFull = remainingQuantity <= 0;
                              
                              return (
                                <option 
                                  key={batch.id} 
                                  value={batch.id}
                                  disabled={isFull}
                                  style={{ color: isFull ? '#999' : '#000' }}
                                >
                                  {batch.batchNumber} - {batch.batchName} 
                                  {isFull ? ' (Đã đủ)' : ` (Còn ${remainingQuantity})`}
                                </option>
                              );
                            })}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Vị trí kho *
                        </label>
                        <select
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={newDetail.warehouseCellId}
                          onChange={(e) => setNewDetail({...newDetail, warehouseCellId: e.target.value})}
                        >
                          <option value="">Chọn vị trí</option>
                          {warehouseCells.map(cell => (
                            <option key={cell.id} value={cell.id}>
                              {cell.cellName} - {cell.cellCode}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Số lượng *
                        </label>
                        <input
                          type="number"
                          min="0"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={newDetail.quantity}
                          onChange={(e) => setNewDetail({...newDetail, quantity: parseInt(e.target.value) || 0})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Đơn giá
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={newDetail.unitPrice}
                          onChange={(e) => setNewDetail({...newDetail, unitPrice: parseFloat(e.target.value) || 0})}
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={handleAddOrderDetail}
                          className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 flex items-center justify-center"
                        >
                          <PlusIcon className="h-4 w-4 mr-2" />
                          + Thêm hàng
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Order Details List */}
                  {orderDetails.length > 0 && (
                    <div className="bg-white rounded-md border">
                      <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                        <div className="grid grid-cols-6 gap-4 text-xs font-medium text-gray-500 uppercase">
                          <div>Sản phẩm</div>
                          <div>Lô hàng</div>
                          <div>Vị trí kho</div>
                          <div>Số lượng</div>
                          <div>Đơn giá</div>
                          <div>Thành tiền</div>
                        </div>
                      </div>
                      <div className="divide-y divide-gray-200">
                        {orderDetails.map((detail, index) => (
                          <div key={index} className="px-4 py-3 flex items-center justify-between">
                            <div className="flex-1 grid grid-cols-6 gap-4">
                              <div className="text-sm text-gray-900">{detail.productName}</div>
                              <div className="text-sm text-gray-500">{detail.batchNumber || 'Chưa có'}</div>
                              <div className="text-sm text-gray-500">{detail.cellName || 'Chưa có'}</div>
                              <div className="text-sm text-gray-500">{detail.quantity}</div>
                              <div className="text-sm text-gray-500">
                                {detail.unitPrice && detail.unitPrice > 0 ? 
                                  formatCurrency(detail.unitPrice) :
                                  (detail.totalPrice && detail.quantity && detail.quantity > 0 ? 
                                    formatCurrency(detail.totalPrice / detail.quantity) : 
                                    formatCurrency(0))
                                }
                              </div>
                              <div className="text-sm text-gray-500">{formatCurrency(detail.totalPrice)}</div>
                            </div>
                            <button
                              onClick={() => handleRemoveOrderDetail(index)}
                              className="ml-4 text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ghi chú
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    placeholder="Nhập ghi chú về phiếu này..."
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddImportModal(false);
                    setShowEditOrderModal(false);
                    setEditingOrder(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveOrder}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {editingOrder ? 'Cập nhật' : 'Tạo phiếu'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Order Modal */}
      {showViewOrderModal && viewingOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Chi tiết phiếu: {viewingOrder.orderNumber}
                </h3>
                <button
                  onClick={() => setShowViewOrderModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Order Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Thông tin phiếu</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Tên phiếu</label>
                      <p className="mt-1 text-sm text-gray-900 font-medium">{viewingOrder.orderName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Mã phiếu</label>
                      <p className="mt-1 text-sm text-gray-900 font-medium">{viewingOrder.orderNumber}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Ngày tạo</label>
                      <p className="mt-1 text-sm text-gray-900">
                        {new Date(viewingOrder.orderDate).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Kho</label>
                      <p className="mt-1 text-sm text-gray-900">{viewingOrder.warehouseName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        {activeTab === 'import' ? 'Nhà cung cấp' : 'Khách hàng'}
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {activeTab === 'import' ? (viewingOrder.supplierName || 'Chưa có') : (viewingOrder.customerName || 'Chưa có')}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Loại phiếu</label>
                      <p className="mt-1 text-sm text-gray-900">
                        {viewingOrder.orderType === 'Import' ? 'Nhập hàng' : 'Xuất hàng'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Trạng thái</label>
                      <p className="mt-1">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(viewingOrder.status)}`}>
                          {viewingOrder.status === 'Pending' ? 'Chờ xử lý' :
                           viewingOrder.status === 'InProgress' ? 'Đang xử lý' :
                           viewingOrder.status === 'Completed' ? 'Hoàn thành' :
                           viewingOrder.status === 'Cancelled' ? 'Đã hủy' : viewingOrder.status}
                        </span>
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Ngày giao hàng dự kiến</label>
                      <p className="mt-1 text-sm text-gray-900">
                        {viewingOrder.expectedDeliveryDate ? new Date(viewingOrder.expectedDeliveryDate).toLocaleDateString('vi-VN') : 'Chưa có'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Ngày giao hàng thực tế</label>
                      <p className="mt-1 text-sm text-gray-900">
                        {viewingOrder.actualDeliveryDate ? new Date(viewingOrder.actualDeliveryDate).toLocaleDateString('vi-VN') : 'Chưa có'}
                      </p>
                    </div>
                  </div>
                  {viewingOrder.notes && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700">Ghi chú</label>
                      <p className="mt-1 text-sm text-gray-900">{viewingOrder.notes}</p>
                    </div>
                  )}
                </div>

                {/* Shipping Information */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Thông tin vận chuyển</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Số container</label>
                      <p className="mt-1 text-sm text-gray-900">{(viewingOrder as any).containerNumber || 'Chưa có'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Biển số xe</label>
                      <p className="mt-1 text-sm text-gray-900">{(viewingOrder as any).vehiclePlateNumber || 'Chưa có'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Tên tài xế</label>
                      <p className="mt-1 text-sm text-gray-900">{(viewingOrder as any).driverName || 'Chưa có'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Tổng trọng lượng</label>
                      <p className="mt-1 text-sm text-gray-900">{(viewingOrder as any).totalWeight ? `${(viewingOrder as any).totalWeight} kg` : 'Chưa có'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Số vận đơn</label>
                      <p className="mt-1 text-sm text-gray-900">{(viewingOrder as any).billOfLadingNumber || 'Chưa có'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phương thức thanh toán</label>
                      <p className="mt-1 text-sm text-gray-900">{(viewingOrder as any).paymentMethod || 'Chưa có'}</p>
                    </div>
                  </div>
                </div>

                {/* Order Details */}
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Chi tiết hàng hóa</h4>
                  {(() => {
                    const details = (viewingOrder as any).Details || (viewingOrder as any).details || [];
                    return details.length > 0;
                  })() ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sản phẩm</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lô hàng</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vị trí kho</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Số lượng</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Đơn giá</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thành tiền</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Đơn vị</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {(() => {
                            const details = (viewingOrder as any).Details || (viewingOrder as any).details || [];
                            return details.map((detail: any, index: number) => (
                              <tr key={index}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{detail.productName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{detail.batchNumber || 'Chưa có'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{detail.cellName || 'Chưa có'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{detail.quantity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {detail.unitPrice && detail.unitPrice > 0 ? 
                                    formatCurrency(detail.unitPrice) :
                                    (detail.totalPrice && detail.quantity && detail.quantity > 0 ? 
                                      formatCurrency(detail.totalPrice / detail.quantity) : 
                                      formatCurrency(0))
                                  }
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">{formatCurrency(detail.totalPrice)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{detail.unit}</td>
                              </tr>
                            ));
                          })()}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Chưa có chi tiết hàng hóa</p>
                  )}
                </div>

                {/* Notes */}
                {viewingOrder.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Ghi chú</label>
                    <p className="mt-1 text-sm text-gray-900">{viewingOrder.notes}</p>
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end space-x-3 mt-6 print:hidden">
                <button
                  onClick={() => setShowViewOrderModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Đóng
                </button>
                <button
                  onClick={() => {
                    if (viewingOrder.orderType === 'Import') {
                      handlePrintImport(viewingOrder);
                    } else {
                      handlePrintExport(viewingOrder);
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <PrinterIcon className="h-4 w-4 inline mr-2" />
                  In phiếu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print Import Modal */}
      {showPrintImportModal && viewingOrder && (
        <PrintImportForm
          order={viewingOrder}
          onClose={() => {
            setShowPrintImportModal(false);
            setViewingOrder(null);
          }}
        />
      )}

      {/* Print Export Modal */}
      {showPrintExportModal && viewingOrder && (
        <PrintExportForm
          order={viewingOrder}
          onClose={() => {
            setShowPrintExportModal(false);
            setViewingOrder(null);
          }}
        />
      )}

      {/* Create Import Order Modal */}
      {showAddImportModal && (
        <CreateImportOrderForm
          onClose={() => setShowAddImportModal(false)}
          onSuccess={() => {
            loadOrders();
            setShowAddImportModal(false);
          }}
        />
      )}

      {/* Create Export Order Modal */}
      {showAddExportModal && (
        <CreateExportOrderForm
          onClose={() => setShowAddExportModal(false)}
          onSuccess={() => {
            loadOrders();
            setShowAddExportModal(false);
          }}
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

export default ImportExportManagement;
