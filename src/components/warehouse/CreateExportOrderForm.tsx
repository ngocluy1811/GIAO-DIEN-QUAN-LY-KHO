import React, { useState, useEffect } from 'react';
import { XIcon, PlusIcon, TrashIcon, CalendarIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';
import CreateCustomerForm from '../common/CreateCustomerForm';

type CreateExportOrderFormProps = {
  onClose: () => void;
  onSuccess: () => void;
  preSelectedWarehouseId?: number;
  preSelectedWarehouseCellId?: number;
};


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


interface Warehouse {
  id: number;
  warehouseName: string;
  warehouseCode: string;
}

interface WarehouseCell {
  id: number;
  cellName: string;
  cellCode: string;
  capacity: number;
  currentAmount: number;
  status: string;
}

const CreateExportOrderForm: React.FC<CreateExportOrderFormProps> = ({
  onClose,
  onSuccess,
  preSelectedWarehouseId,
  preSelectedWarehouseCellId
}) => {
  const { isButtonVisible } = usePermission();
  
  if (!isButtonVisible('form_export')) {
    return null;
  }

  // State for form data
  const [formData, setFormData] = useState({
    orderName: `Xuất kho - ${new Date().toLocaleDateString('vi-VN')}`,
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    warehouseId: preSelectedWarehouseId ? preSelectedWarehouseId.toString() : '',
    customerId: '',
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    exportReason: 'Giao hàng',
    status: 'Mới',
    // Thông tin vận chuyển
    containerNumber: '',
    vehiclePlateNumber: '',
    driverName: '',
    totalWeight: '',
    batchNumber: '',
    billOfLadingNumber: '',
    paymentMethod: '',
    notes: ''
  });

  // State for order details
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
  const [newDetail, setNewDetail] = useState({
    productId: '',
    productBatchId: '',
    warehouseCellId: preSelectedWarehouseCellId ? preSelectedWarehouseCellId.toString() : '',
    quantity: 0,
    unitPrice: 0,
    batchNumber: '',
    productionDate: '',
    expiryDate: '',
    supplier: '',
    unit: 'kg',
    arrivalDate: '',
    arrivalBatchNumber: '',
    containerVehicleNumber: '',
    notes: ''
  });

  // State for dropdowns
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [productBatches, setProductBatches] = useState<any[]>([]);
  const [cellProducts, setCellProducts] = useState<any[]>([]); // Sản phẩm có trong ô được chọn
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehouseCells, setWarehouseCells] = useState<WarehouseCell[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);

  // Load data on component mount
  useEffect(() => {
    loadCustomers();
    loadWarehouses();
    loadProducts();
    loadProductBatches();
  }, []);

  // Load cell products when warehouse cell changes
  useEffect(() => {
    if (newDetail.warehouseCellId) {
      loadCellProducts(parseInt(newDetail.warehouseCellId));
    } else {
      setCellProducts([]);
    }
  }, [newDetail.warehouseCellId]);

  // Load cell products when preSelectedWarehouseCellId is available
  useEffect(() => {
    if (preSelectedWarehouseCellId) {
      loadCellProducts(preSelectedWarehouseCellId);
    }
  }, [preSelectedWarehouseCellId]);

  // Load warehouse cells when preSelectedWarehouseId is available
  useEffect(() => {
    if (preSelectedWarehouseId) {
      loadWarehouseCells(preSelectedWarehouseId);
    }
  }, [preSelectedWarehouseId]);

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

  // Load customers from API
  const loadCustomers = async () => {
    try {
      const response = await apiService.get('/customers?page=1&pageSize=1000') as any;
      setCustomers(response.customers || response);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  // Handle customer creation success
  const handleCustomerCreated = (customer: any) => {
    setCustomers(prev => [...prev, customer]);
    setFormData(prev => ({ 
      ...prev, 
      customerId: customer.id.toString(),
      customerName: customer.customerName,
      customerPhone: customer.phone || '',
      customerAddress: customer.address || ''
    }));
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

  // Load cell products from API
  const loadCellProducts = async (cellId: number) => {
    try {
      console.log('🔍 Loading cell products for cellId:', cellId);
      const response = await apiService.get(`/importorders/cell-products/${cellId}`);
      console.log('📦 Cell products response:', response);
      
      // Handle different response formats
      let products = [];
      if (Array.isArray(response)) {
        products = response;
      } else if (response && Array.isArray((response as any).data)) {
        products = (response as any).data;
      } else if (response && (response as any).products) {
        products = (response as any).products;
      }
      
      console.log('📦 Processed products:', products);
      setCellProducts(products);
    } catch (error) {
      console.error('❌ Error loading cell products:', error);
      setCellProducts([]);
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

  // Load warehouse cells when warehouse changes
  const loadWarehouseCells = async (warehouseId: number) => {
    try {
      const response = await apiService.get(`/importorders/warehouse-cells/${warehouseId}`) as any;
      setWarehouseCells(response);
    } catch (error) {
      console.error('Error loading warehouse cells:', error);
    }
  };

  // Handle warehouse change
  const handleWarehouseChange = (warehouseId: string) => {
    setFormData(prev => ({ ...prev, warehouseId }));
    if (warehouseId) {
      loadWarehouseCells(parseInt(warehouseId));
    } else {
      setWarehouseCells([]);
    }
  };

  // Handle customer change
  const handleCustomerChange = (customerId: string) => {
    const customer = customers.find(c => c.id === parseInt(customerId));
    setFormData(prev => ({ 
      ...prev, 
      customerId,
      customerName: customer?.customerName || '',
      customerPhone: customer?.phone || '',
      customerAddress: customer?.address || ''
    }));
  };

  // Handle add order detail
  const handleAddOrderDetail = () => {
    if (!newDetail.productId || !newDetail.warehouseCellId || newDetail.quantity <= 0) {
      toast.error('Vui lòng điền đầy đủ thông tin sản phẩm');
      return;
    }

    // Find product from cellProducts instead of products
    const cellProduct = cellProducts.find(cp => (cp.productId || cp.id) === parseInt(newDetail.productId));
    const selectedBatch = cellProducts.find(cp => (cp.productId || cp.id) === parseInt(newDetail.productBatchId));
    const cell = warehouseCells.find(c => c.id === parseInt(newDetail.warehouseCellId));

    if (!cellProduct) {
      toast.error('Không tìm thấy sản phẩm trong vị trí này');
      return;
    }

    if (!cell) {
      toast.error('Không tìm thấy vị trí kho');
      return;
    }

    // Check current amount in warehouse cell instead of batch quantity
    if (cell) {
      const currentAmount = cell.currentAmount || 0;
      if (currentAmount <= 0) {
        toast.error('Vị trí kho này đã trống, không thể xuất');
        return;
      }
      if (newDetail.quantity > currentAmount) {
        toast.error(`Số lượng vượt quá số lượng hiện có trong vị trí kho (${currentAmount} kg)`);
        return;
      }
    }

    const detail = {
      ...newDetail,
      productId: cellProduct.productId || cellProduct.id, // Use actual productId
      productName: cellProduct.productName,
      productCode: cellProduct.productCode || '',
      batchNumber: selectedBatch?.batchNumber || cellProduct.batchNumber || '',
      cellName: cell.cellName,
      cellCode: cell.cellCode,
      totalPrice: newDetail.quantity * newDetail.unitPrice,
      productionDate: selectedBatch?.productionDate || cellProduct.productionDate || '',
      expiryDate: selectedBatch?.expiryDate || cellProduct.expiryDate || '',
      supplier: selectedBatch?.supplier || cellProduct.supplier || ''
    };

    setOrderDetails(prev => [...prev, detail]);
    setNewDetail({
      productId: '',
      productBatchId: '',
      warehouseCellId: preSelectedWarehouseCellId ? preSelectedWarehouseCellId.toString() : '',
      quantity: 0,
      unitPrice: 0,
      batchNumber: '',
      productionDate: '',
      expiryDate: '',
      supplier: '',
      unit: 'kg',
      arrivalDate: '',
      arrivalBatchNumber: '',
      containerVehicleNumber: '',
      notes: ''
    });
  };

  // Handle remove order detail
  const handleRemoveOrderDetail = (index: number) => {
    setOrderDetails(prev => prev.filter((_, i) => i !== index));
  };

  // Handle save order
  const handleSaveOrder = async () => {
    if (!formData.orderName.trim()) {
      toast.error('Vui lòng nhập tên phiếu');
      return;
    }

    if (!formData.warehouseId) {
      toast.error('Vui lòng chọn kho');
      return;
    }

    if (!formData.customerId) {
      toast.error('Vui lòng chọn khách hàng');
      return;
    }

    if (orderDetails.length === 0) {
      toast.error('Vui lòng thêm ít nhất một sản phẩm');
      return;
    }

    // Validate quantity for each product in order details
    console.log('🔍 Starting validation for order details:', orderDetails);
    
    for (const detail of orderDetails) {
      try {
        console.log('🔍 Validating detail:', detail);
        
        // Get current amount in warehouse cell
        const cellResponse = await apiService.get(`/importorders/warehouse-cells/${formData.warehouseId}`) as any[];
        console.log('🔍 Cell response:', cellResponse);
        
        const cell = cellResponse.find((c: any) => c.id === detail.warehouseCellId);
        console.log('🔍 Found cell:', cell);
        
        if (cell) {
          const currentAmount = cell.currentAmount || 0;
          const exportQuantity = Number(detail.quantity) || 0;
          
          console.log('🔍 Validation check:', {
            cellId: detail.warehouseCellId,
            cellCode: cell.cellCode,
            currentAmount,
            exportQuantity,
            productName: detail.productName
          });
          
          // Simple validation: export quantity must be <= current amount
          if (exportQuantity > currentAmount) {
            const cellName = cell.cellCode || `Vị trí ${detail.warehouseCellId}`;
            console.log('❌ Validation failed:', { cellName, exportQuantity, currentAmount });
            toast.error(`❌ Không đủ số lượng để xuất! Vị trí ${cellName}: Muốn xuất ${exportQuantity} kg nhưng chỉ còn ${currentAmount} kg. Sản phẩm: ${detail.productName}`);
            return;
          } else {
            console.log('✅ Validation passed for:', detail.productName);
          }
        } else {
          console.log('⚠️ Cell not found for warehouseCellId:', detail.warehouseCellId);
          // If cell not found, still validate with basic check
          const exportQuantity = Number(detail.quantity) || 0;
          if (exportQuantity <= 0) {
            toast.error(`❌ Số lượng xuất phải lớn hơn 0! Sản phẩm: ${detail.productName}`);
            return;
          }
        }
      } catch (error) {
        console.error('❌ Validation error:', error);
        toast.error(`❌ Lỗi khi kiểm tra số lượng cho sản phẩm: ${detail.productName}`);
        return;
      }
    }
    
    console.log('✅ All validations passed, proceeding to save...');

    setIsLoading(true);
    try {
      // Calculate total amount and value
      const totalAmount = orderDetails.reduce((sum, detail) => sum + detail.quantity, 0);
      const totalValue = orderDetails.reduce((sum, detail) => sum + (detail.unitPrice * detail.quantity), 0);
      
      const orderData = {
        orderName: formData.orderName,
        orderDate: formData.orderDate,
        expectedDeliveryDate: formData.expectedDeliveryDate || null,
        warehouseId: parseInt(formData.warehouseId),
        customerId: parseInt(formData.customerId),
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        customerAddress: formData.customerAddress,
        exportReason: formData.exportReason,
        orderType: 'Export',
        status: formData.status,
        totalAmount: totalAmount,
        totalValue: totalValue,
        containerNumber: formData.containerNumber || null,
        vehiclePlateNumber: formData.vehiclePlateNumber || null,
        driverName: formData.driverName || null,
        totalWeight: formData.totalWeight ? parseFloat(formData.totalWeight) : null,
        batchNumber: formData.batchNumber || null,
        billOfLadingNumber: formData.billOfLadingNumber || null,
        paymentMethod: formData.paymentMethod || null,
        notes: formData.notes || null,
        createdBy: 'System',
        details: orderDetails.map(detail => {
          // Find the cellProduct to get the correct ProductBatchId
          const cellProduct = cellProducts.find(cp => cp.id === parseInt(detail.productBatchId));
          const mappedDetail = {
            productId: parseInt(detail.productId),
            productBatchId: cellProduct?.productBatchId || null, // Use actual ProductBatchId
            warehouseCellId: parseInt(detail.warehouseCellId),
            quantity: detail.quantity,
            unitPrice: detail.unitPrice,
            totalPrice: detail.totalPrice || (detail.unitPrice * detail.quantity),
            batchNumber: detail.batchNumber,
            productionDate: detail.productionDate || null,
            expiryDate: detail.expiryDate || null,
            supplier: detail.supplier || null,
            unit: detail.unit,
            arrivalDate: detail.arrivalDate || null,
            arrivalBatchNumber: detail.arrivalBatchNumber || null,
            containerVehicleNumber: detail.containerVehicleNumber || null,
            notes: detail.notes || null
          };
          console.log('🔍 Mapping detail:', {
            originalDetail: detail,
            cellProduct: cellProduct,
            mappedDetail: mappedDetail
          });
          return mappedDetail;
        })
      };

      console.log('🚀 Sending export order data:', JSON.stringify(orderData, null, 2));
      await apiService.post('/importorders', orderData);
        toast.success('📤 Tạo phiếu xuất thành công!', {
          description: 'Phiếu xuất hàng đã được tạo và lưu vào hệ thống',
          duration: 4000,
        });
        
        // Dispatch event to update warehouse data in real-time with a delay
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('warehouseDataUpdated'));
        }, 1000);
        
        onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error creating export order:', error);
      toast.error(error.message || 'Có lỗi xảy ra khi tạo phiếu xuất');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <div className="mt-3">
          {/* Modal Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">Tạo phiếu xuất mới</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 print:hidden"
            >
              <XIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Form Content */}
          <div className="space-y-6">
            {/* Thông tin cơ bản */}
            <div>
              <h4 className="text-md font-medium text-gray-900 mb-4">Thông tin cơ bản</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày tạo *
                  </label>
                  <input
                    type="date"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.orderDate}
                    onChange={(e) => setFormData({...formData, orderDate: e.target.value})}
                  />
                  <CalendarIcon className="h-5 w-5 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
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
                      value={formData.customerId}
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
                      onClick={() => setShowCreateCustomerModal(true)}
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

            {/* Thông tin khách hàng */}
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
                    Lý do xuất kho
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.exportReason}
                    onChange={(e) => setFormData({...formData, exportReason: e.target.value})}
                  >
                    <option value="Giao hàng">Giao hàng</option>
                    <option value="Bán lẻ">Bán lẻ</option>
                    <option value="Chuyển kho">Chuyển kho</option>
                    <option value="Trả lại">Trả lại</option>
                    <option value="Khác">Khác</option>
                  </select>
                </div>
                <div className="md:col-span-3">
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
              </div>
            </div>

            {/* Thông tin vận chuyển */}
            <div>
              <h4 className="text-md font-medium text-gray-900 mb-4">Thông tin vận chuyển</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              </div>
            </div>

            {/* Danh sách hàng xuất */}
            <div className="bg-red-50 p-4 rounded-lg">
              <h4 className="text-md font-medium text-gray-900 mb-4">Danh sách hàng xuất</h4>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sản phẩm *
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newDetail.productId}
                    onChange={(e) => {
                      console.log('🔄 Product selected:', e.target.value);
                      console.log('📦 Available cellProducts:', cellProducts);
                      setNewDetail({...newDetail, productId: e.target.value});
                    }}
                  >
                    <option value="">Chọn sản phẩm</option>
                    {cellProducts.length > 0 ? (
                      cellProducts.map(product => (
                        <option key={product.id} value={product.productId || product.id}>
                          {product.productName} (SL: {product.quantity} {product.unit || 'kg'})
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>Không có sản phẩm trong vị trí này</option>
                    )}
                  </select>
                  {cellProducts.length === 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      Đang tải sản phẩm... (CellProducts: {cellProducts.length})
                    </p>
                  )}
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
                    {(() => {
                      const filteredProducts = cellProducts.filter(cellProduct => 
                        !newDetail.productId || (cellProduct.productId || cellProduct.id) === parseInt(newDetail.productId)
                      );
                      console.log('🔍 Filtering batch products:', {
                        selectedProductId: newDetail.productId,
                        allCellProducts: cellProducts,
                        filteredProducts: filteredProducts
                      });
                      return filteredProducts.map(cellProduct => (
                        <option key={cellProduct.id} value={cellProduct.id}>
                          {cellProduct.batchNumber || 'Không có lô'} {cellProduct.quantity <= 0 ? '(Đã hết)' : `(Còn ${cellProduct.quantity})`}
                        </option>
                      ));
                    })()}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vị trí kho *
                  </label>
                  <select
                    className={`w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${preSelectedWarehouseCellId ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    value={newDetail.warehouseCellId}
                    onChange={(e) => setNewDetail({...newDetail, warehouseCellId: e.target.value})}
                    disabled={!!preSelectedWarehouseCellId}
                  >
                    <option value="">Chọn vị trí</option>
                    {warehouseCells.map(cell => (
                      <option key={cell.id} value={cell.id}>
                        {cell.cellName}
                      </option>
                    ))}
                  </select>
                  {preSelectedWarehouseCellId && (
                    <p className="text-xs text-gray-500 mt-1">Vị trí kho đã được chọn tự động</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng *
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newDetail.quantity}
                    onChange={(e) => setNewDetail({...newDetail, quantity: parseFloat(e.target.value) || 0})}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Đơn giá
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newDetail.unitPrice}
                    onChange={(e) => setNewDetail({...newDetail, unitPrice: parseFloat(e.target.value) || 0})}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleAddOrderDetail}
                    className="w-full bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 flex items-center justify-center"
                  >
                    <PlusIcon className="h-4 w-4 mr-1" />
                    Thêm hàng
                  </button>
                </div>
              </div>

              {/* Danh sách hàng đã thêm */}
              {orderDetails.length > 0 && (
                <div className="mt-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Hàng đã thêm:</h5>
                  <div className="space-y-2">
                    {orderDetails.map((detail, index) => (
                      <div key={index} className="flex items-center justify-between bg-white p-3 rounded border">
                        <div className="flex-1">
                          <span className="font-medium">{detail.productName}</span>
                          {detail.batchNumber && <span className="text-gray-500 ml-2">(Lô: {detail.batchNumber})</span>}
                          <span className="text-gray-500 ml-2">- Vị trí: {detail.cellName}</span>
                          <span className="text-gray-500 ml-2">- SL: {detail.quantity}</span>
                          <span className="text-gray-500 ml-2">- Giá: {detail.unitPrice.toLocaleString()}đ</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveOrderDetail(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Ghi chú */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ghi chú
              </label>
              <textarea
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Nhập ghi chú về phiếu này..."
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex justify-end space-x-3 mt-6 print:hidden">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Hủy
            </button>
            <button
              onClick={handleSaveOrder}
              disabled={isLoading}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
            >
              {isLoading ? 'Đang lưu...' : 'Lưu và xuất kho'}
            </button>
          </div>
        </div>

        {/* Create Customer Modal */}
        {showCreateCustomerModal && (
          <CreateCustomerForm
            onClose={() => setShowCreateCustomerModal(false)}
            onSuccess={handleCustomerCreated}
          />
        )}
      </div>
    </div>
  );
};

export default CreateExportOrderForm;
