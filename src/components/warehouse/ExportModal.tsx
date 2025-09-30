import React, { useState, useEffect } from 'react';
import { XIcon, PlusIcon, TrashIcon, CalendarIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';
import CreateCustomerForm from '../common/CreateCustomerForm';

type ExportModalProps = {
  onClose: () => void;
  onSuccess?: () => void;
  warehouse: string;
  warehouseId?: number;
};

interface Product {
  id: number;
  productName: string;
  productCode: string;
  unit: string;
  unitPrice: number;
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

interface WarehouseCell {
  id: number;
  cellName: string;
  cellCode: string;
  capacity: number;
  currentAmount: number;
  status: string;
}

const ExportModal: React.FC<ExportModalProps> = ({
  onClose,
  warehouse,
  warehouseId
}) => {
  const {
    isButtonVisible
  } = usePermission();
  
  // If user doesn't have permission to see this form, don't render it
  if (!isButtonVisible('form_export')) {
    return null;
  }

  // State for form data
  const [formData, setFormData] = useState({
    orderName: `Xuất kho - ${warehouse}`,
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    supplierId: '',
    companyId: '',
    // Thông tin khách hàng
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    exportReason: 'Giao hàng',
    // Thông tin vận chuyển
    containerNumber: '',
    vehiclePlateNumber: '',
    driverName: '',
    totalWeight: '',
    batchNumber: '',
    billOfLadingNumber: '',
    exportTax: '',
    discount: '',
    paymentMethod: '',
    receiptCode: '',
    importDate: '',
    notes: '',
    // Thêm các trường mới từ ImportModal
    voucherCode: '',
    status: 'Mới',
    taxRate: '0',
    discountPercent: '0'
  });

  // State for order details
  const [orderDetails, setOrderDetails] = useState<any[]>([]);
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
    arrivalDate: '',
    arrivalBatchNumber: '',
    containerVehicleNumber: '',
    notes: ''
  });

  // State for dropdowns
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [productBatches, setProductBatches] = useState<ProductBatch[]>([]);
  const [warehouseCells, setWarehouseCells] = useState<WarehouseCell[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);

  // Load data on component mount
  useEffect(() => {
    loadProducts();
    loadCustomers();
    loadProductBatches();
    if (warehouseId) {
      loadWarehouseCells(warehouseId);
    }
  }, [warehouseId]);

  // Load products from API
  const loadProducts = async () => {
    try {
      const response = await apiService.get('/products?page=1&pageSize=1000') as any;
      setProducts(response.products || response);
    } catch (error) {
      console.error('Error loading products:', error);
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

  // Handle customer creation success
  const handleCustomerCreated = (customer: any) => {
    // Add new customer to the list
    setCustomers(prev => [...prev, customer]);
    // Set the new customer as selected
    setFormData(prev => ({ ...prev, supplierId: customer.id.toString() }));
    setShowCreateCustomerModal(false);
    toast.success('👥 Khách hàng đã được tạo thành công!', {
      description: 'Thông tin khách hàng đã được lưu vào hệ thống',
      duration: 4000,
    });
  };

  // Load product batches from API
  const loadProductBatches = async () => {
    try {
      const response = await apiService.get('/productbatches?page=1&pageSize=1000') as any;
      setProductBatches(response.batches || response);
    } catch (error) {
      console.error('Error loading product batches:', error);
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

  // Add order detail
  const handleAddOrderDetail = () => {
    if (newDetail.productId && newDetail.warehouseCellId && newDetail.quantity > 0) {
      const product = products.find(p => p.id === parseInt(newDetail.productId));
      const batch = productBatches.find(b => b.id === parseInt(newDetail.productBatchId));
      const cell = warehouseCells.find(cell => cell.id === parseInt(newDetail.warehouseCellId));
      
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
        productId: parseInt(newDetail.productId),
        productBatchId: newDetail.productBatchId ? parseInt(newDetail.productBatchId) : null,
        warehouseCellId: parseInt(newDetail.warehouseCellId),
        productName: product?.productName || '',
        batchNumber: batch?.batchNumber || newDetail.batchNumber,
        cellName: cell?.cellName || '',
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
        arrivalDate: '',
        arrivalBatchNumber: '',
        containerVehicleNumber: '',
        notes: ''
      });
    }
  };

  // Remove order detail
  const handleRemoveOrderDetail = (index: number) => {
    setOrderDetails(orderDetails.filter((_, i) => i !== index));
  };

  // Handle save order
  const handleSaveOrder = async () => {
    if (!warehouseId) {
      toast.error('Không tìm thấy ID kho');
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
        const cellResponse = await apiService.get(`/importorders/warehouse-cells/${warehouseId}`) as any[];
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

    try {
      setIsLoading(true);
      
      // Calculate total amount and value
      const totalAmount = orderDetails.reduce((sum, detail) => sum + detail.quantity, 0);
      const totalValue = orderDetails.reduce((sum, detail) => sum + (detail.totalPrice || 0), 0);

      const orderData = {
        orderName: formData.orderName,
        orderDate: new Date(formData.orderDate).toISOString(),
        expectedDeliveryDate: formData.expectedDeliveryDate ? new Date(formData.expectedDeliveryDate).toISOString() : null,
        actualDeliveryDate: null,
        warehouseId: warehouseId,
        supplierId: formData.supplierId ? parseInt(formData.supplierId) : null,
        companyId: formData.companyId ? parseInt(formData.companyId) : null,
        status: 'Pending',
        orderType: 'Export',
        totalAmount: totalAmount,
        totalValue: totalValue,
        // Thông tin khách hàng
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        customerAddress: formData.customerAddress,
        exportReason: formData.exportReason,
        // Thông tin vận chuyển
        containerNumber: formData.containerNumber,
        vehiclePlateNumber: formData.vehiclePlateNumber,
        driverName: formData.driverName,
        totalWeight: formData.totalWeight ? parseFloat(formData.totalWeight) : null,
        batchNumber: formData.batchNumber,
        billOfLadingNumber: formData.billOfLadingNumber,
        exportTax: formData.exportTax ? parseFloat(formData.exportTax) : null,
        discount: formData.discount ? parseFloat(formData.discount) : null,
        paymentMethod: formData.paymentMethod,
        receiptCode: formData.receiptCode,
        importDate: formData.importDate ? new Date(formData.importDate).toISOString() : null,
        notes: formData.notes,
        createdBy: 'System', // You can get this from user context
        voucherCode: formData.voucherCode,
        taxRate: formData.taxRate ? parseFloat(formData.taxRate) : null,
        discountPercent: formData.discountPercent ? parseFloat(formData.discountPercent) : null,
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

      console.log('Sending order data:', orderData);
      await apiService.post('/importorders', orderData);
      toast.success('📤 Tạo phiếu xuất thành công!', {
        description: 'Phiếu xuất hàng đã được tạo và lưu vào hệ thống',
        duration: 4000,
      });
      
      // Notify parent component to refresh data
      if (onClose) {
        onClose();
      }
      
      // Force page reload to refresh warehouse data
      window.location.reload();
    } catch (error) {
      console.error('Error saving order:', error);
      toast.error('Lỗi khi lưu phiếu xuất');
    } finally {
      setIsLoading(false);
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
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-4 mx-auto p-4 border w-11/12 max-w-6xl shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <div className="mt-3">
        {/* Header */}
          <div className="flex items-center justify-between mb-4 sticky top-0 bg-white z-10 pb-2 border-b">
            <h3 className="text-lg font-medium text-gray-900">
              Xuất kho - {warehouse}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Basic Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-md font-medium text-gray-900 mb-3">Thông tin cơ bản</h4>
              <div className="space-y-6">
                {/* Hàng 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mã phiếu
                    </label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                      value={formData.voucherCode}
                      onChange={(e) => setFormData({...formData, voucherCode: e.target.value})}
                      placeholder="Nhập mã phiếu"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày xuất
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                        value={formData.orderDate}
                        onChange={(e) => setFormData({...formData, orderDate: e.target.value})}
                      />
                      <CalendarIcon className="h-5 w-5 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    </div>
                  </div>
                </div>
                
                {/* Hàng 2 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Khách hàng
                    </label>
                    <div className="flex gap-2">
                      <select
                        className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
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
                        onClick={() => setShowCreateCustomerModal(true)}
                      >
                        +
          </button>
        </div>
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
                
                {/* Hàng 3 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày dự kiến giao hàng
                    </label>
                    <input
                      type="date"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                      value={formData.expectedDeliveryDate}
                      onChange={(e) => setFormData({...formData, expectedDeliveryDate: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Lý do xuất kho
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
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
            </div>

            {/* Thông tin vận chuyển */}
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
                    type="number"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.totalWeight}
                    onChange={(e) => setFormData({...formData, totalWeight: e.target.value})}
                    placeholder="Nhập trọng lượng"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số đợt đi
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mã hóa đơn
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.receiptCode}
                    onChange={(e) => setFormData({...formData, receiptCode: e.target.value})}
                    placeholder="Nhập mã hóa đơn"
                  />
                </div>
              </div>
            </div>

            {/* Order Details */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Danh sách hàng xuất</h3>
              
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
                          <div className="text-sm text-gray-500">{formatCurrency(detail.unitPrice)}</div>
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
                placeholder="Nhập ghi chú về đợt xuất hàng này..."
              />
                </div>
              </div>

          {/* Modal Actions */}
          <div className="flex justify-end space-x-3 mt-6">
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
      </div>

      {/* Create Customer Modal */}
      {showCreateCustomerModal && (
        <CreateCustomerForm
          onClose={() => setShowCreateCustomerModal(false)}
          onSuccess={handleCustomerCreated}
        />
      )}
    </div>
  );
};

export default ExportModal;