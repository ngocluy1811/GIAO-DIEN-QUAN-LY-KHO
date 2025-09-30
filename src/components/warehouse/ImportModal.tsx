import React, { useState, useEffect } from 'react';
import { XIcon, PlusIcon, TrashIcon, CalendarIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';
import CreateSupplierForm from '../common/CreateSupplierForm';

type ImportModalProps = {
  onClose: () => void;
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

interface Supplier {
  id: number;
  supplierName: string;
  supplierCode: string;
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

const ImportModal: React.FC<ImportModalProps> = ({
  onClose,
  warehouse,
  warehouseId
}) => {
  const {
    isButtonVisible
  } = usePermission();
  
  // If user doesn't have permission to see this form, don't render it
  if (!isButtonVisible('form_import')) {
    return null;
  }

  // State for form data
  const [formData, setFormData] = useState({
    orderName: `Nhập kho - ${warehouse}`,
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    supplierId: '',
    companyId: '',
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
    // Thêm các trường mới từ ảnh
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
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [productBatches, setProductBatches] = useState<ProductBatch[]>([]);
  const [warehouseCells, setWarehouseCells] = useState<WarehouseCell[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateSupplierModal, setShowCreateSupplierModal] = useState(false);

  // Load data on component mount
  useEffect(() => {
    loadProducts();
    loadSuppliers();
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

  // Load suppliers from API
  const loadSuppliers = async () => {
    try {
      const response = await apiService.get('/suppliers?page=1&pageSize=1000') as any;
      setSuppliers(response.suppliers || response);
    } catch (error) {
      console.error('Error loading suppliers:', error);
    }
  };

  // Handle supplier creation success
  const handleSupplierCreated = (supplier: any) => {
    // Add new supplier to the list
    setSuppliers(prev => [...prev, supplier]);
    // Set the new supplier as selected
    setFormData(prev => ({ ...prev, supplierId: supplier.id.toString() }));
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
        orderType: 'Import',
        totalAmount: totalAmount,
        totalValue: totalValue,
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
      toast.success('📦 Tạo phiếu nhập thành công!', {
        description: 'Phiếu nhập hàng đã được tạo và lưu vào hệ thống',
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
      toast.error('Lỗi khi lưu phiếu nhập');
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
              Nhập kho - {warehouse}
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
                      Ngày nhập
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
                        onClick={() => setShowCreateSupplierModal(true)}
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
              </div>
          </div>

            {/* Order Details */}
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
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
                      value={newDetail.productId}
                      onChange={(e) => setNewDetail({...newDetail, productId: e.target.value})}
                    >
                      <option value="">-- Chọn sản phẩm</option>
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
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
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
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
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
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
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
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[42px]"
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
                    <div className="grid grid-cols-6 gap-4 text-xs font-medium text-gray-500 uppercase">
                      <div>Sản phẩm</div>
                      <div>Lô hàng</div>
                      <div>Số lượng</div>
                      <div>Đơn giá</div>
                      <div>Thành tiền</div>
                      <div>Thao tác</div>
                    </div>
                  </div>
                  <div className="divide-y divide-gray-200">
                    {orderDetails.map((detail, index) => (
                      <div key={index} className="px-4 py-3">
                        <div className="grid grid-cols-6 gap-4 text-sm">
                          <div className="text-gray-900">{detail.productName}</div>
                          <div className="text-gray-500">{detail.batchNumber || 'Chưa có'}</div>
                          <div className="text-gray-500">{detail.quantity}</div>
                          <div className="text-gray-500">{formatCurrency(detail.unitPrice)}</div>
                          <div className="text-gray-500">{formatCurrency(detail.totalPrice)}</div>
                          <div>
                            <button
                              onClick={() => handleRemoveOrderDetail(index)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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

            {/* Notes */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Ghi chú</h3>
              <textarea
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Nhập ghi chú về đợt nhập hàng này..."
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
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
            >
              {isLoading ? 'Đang lưu...' : 'Lưu và nhập kho'}
            </button>
          </div>
          </div>
      </div>

      {/* Create Supplier Modal */}
      {showCreateSupplierModal && (
        <CreateSupplierForm
          onClose={() => setShowCreateSupplierModal(false)}
          onSuccess={handleSupplierCreated}
        />
      )}
    </div>
  );
};

export default ImportModal;