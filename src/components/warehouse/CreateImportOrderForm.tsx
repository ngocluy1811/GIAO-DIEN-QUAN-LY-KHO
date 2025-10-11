import React, { useState, useEffect } from 'react';
import { XIcon, PlusIcon, TrashIcon, CalendarIcon } from 'lucide-react';
import { usePermission } from '../../context/PermissionContext';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';
import CreateSupplierForm from '../common/CreateSupplierForm';

type CreateImportOrderFormProps = {
  onClose: () => void;
  onSuccess: () => void;
  preSelectedWarehouseId?: number;
  preSelectedWarehouseCellId?: number;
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
  maxCapacity: number;
  currentAmount: number;
  status: string;
}

const CreateImportOrderForm: React.FC<CreateImportOrderFormProps> = ({
  onClose,
  onSuccess,
  preSelectedWarehouseId,
  preSelectedWarehouseCellId
}) => {
  const { isButtonVisible } = usePermission();
  
  if (!isButtonVisible('form_import')) {
    return null;
  }

  // State for form data
  const [formData, setFormData] = useState({
    orderName: `Nhập kho - ${new Date().toLocaleDateString('vi-VN')}`,
    orderDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    warehouseId: preSelectedWarehouseId ? preSelectedWarehouseId.toString() : '',
    supplierId: '',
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
    totalPrice: 0,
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

  // State for dropdowns - Initialize as empty arrays to prevent filter errors
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [productBatches, setProductBatches] = useState<ProductBatch[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehouseCells, setWarehouseCells] = useState<WarehouseCell[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateSupplierModal, setShowCreateSupplierModal] = useState(false);

  // Load data on component mount
  useEffect(() => {
    console.log('Loading data on component mount...');
    loadProducts();
    loadSuppliers();
    loadProductBatches();
    loadWarehouses();
  }, []);

  // Load warehouse cells when preSelectedWarehouseId is available
  useEffect(() => {
    if (preSelectedWarehouseId) {
      loadWarehouseCells(preSelectedWarehouseId);
    }
  }, [preSelectedWarehouseId]);

  // Calculate totalPrice when quantity or unitPrice changes
  useEffect(() => {
    const totalPrice = newDetail.quantity * newDetail.unitPrice;
    setNewDetail(prev => ({ ...prev, totalPrice }));
  }, [newDetail.quantity, newDetail.unitPrice]);

  // Load products from API
  const loadProducts = async () => {
    try {
      const response = await apiService.get('/products?page=1&pageSize=1000') as any;
      // Ensure we always set an array
      const products = response.products || response.data || response || [];
      console.log('Products response:', response);
      console.log('Products array:', products);
      console.log('Is products array:', Array.isArray(products));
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

  // Handle supplier creation success
  const handleSupplierCreated = (supplier: any) => {
    setSuppliers(prev => [...prev, supplier]);
    setFormData(prev => ({ ...prev, supplierId: supplier.id.toString() }));
  };

  // Load product batches from API
  const loadProductBatches = async () => {
    try {
      const response = await apiService.get('/productbatches?page=1&pageSize=1000') as any;
      // Ensure we always set an array
      const batches = response.batches || response.data || response || [];
      console.log('ProductBatches response:', response);
      console.log('ProductBatches array:', batches);
      console.log('Is productBatches array:', Array.isArray(batches));
      setProductBatches(Array.isArray(batches) ? batches : []);
    } catch (error) {
      console.error('Error loading product batches:', error);
      setProductBatches([]);
    }
  };

  // Load warehouses from API
  const loadWarehouses = async () => {
    try {
      const response = await apiService.get('/importorders/warehouses') as any;
      // Ensure we always set an array
      const warehouses = response.data || response || [];
      setWarehouses(Array.isArray(warehouses) ? warehouses : []);
    } catch (error) {
      console.error('Error loading warehouses:', error);
      setWarehouses([]);
    }
  };

  // Load warehouse cells from API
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

  // Handle warehouse change
  const handleWarehouseChange = (warehouseId: string) => {
    setFormData(prev => ({ ...prev, warehouseId }));
    if (warehouseId) {
      loadWarehouseCells(parseInt(warehouseId));
    } else {
      setWarehouseCells([]);
    }
  };

  // Handle add order detail
  const handleAddOrderDetail = () => {
    if (!newDetail.productId || !newDetail.warehouseCellId || newDetail.quantity <= 0) {
      toast.error('Vui lòng điền đầy đủ thông tin sản phẩm');
      return;
    }

    // Ensure all arrays are properly initialized
    const safeProducts = Array.isArray(products) ? products : [];
    const safeProductBatches = Array.isArray(productBatches) ? productBatches : [];
    const safeWarehouseCells = Array.isArray(warehouseCells) ? warehouseCells : [];
    
    const product = safeProducts.find(p => p.id === parseInt(newDetail.productId));
    const batch = safeProductBatches.find(b => b.id === parseInt(newDetail.productBatchId));
    const cell = safeWarehouseCells.find(c => c.id === parseInt(newDetail.warehouseCellId));

    if (!product) {
      toast.error('Không tìm thấy sản phẩm');
      return;
    }

    if (!cell) {
      toast.error('Không tìm thấy vị trí kho');
      return;
    }

    // Check warehouse cell capacity - calculate total quantity for this cell
    const maxCapacity = cell.maxCapacity || cell.capacity || 1000;
    const currentAmount = cell.currentAmount || 0;
    
    // Calculate total quantity already added to this cell in current order
    const existingQuantityForThisCell = Array.isArray(orderDetails) ? orderDetails
      .filter(detail => parseInt(detail.warehouseCellId) === parseInt(newDetail.warehouseCellId))
      .reduce((total, detail) => total + detail.quantity, 0) : 0;
    
    // Calculate total quantity after adding this new detail
    const totalQuantityAfterAdd = existingQuantityForThisCell + newDetail.quantity;
    const availableCapacity = maxCapacity - currentAmount;
    
    if (totalQuantityAfterAdd > availableCapacity) {
      const remainingCapacity = Math.max(0, availableCapacity - existingQuantityForThisCell);
      toast.error(`❌ Hết chỗ chứa! Sức chứa còn lại: ${availableCapacity}, Đã thêm: ${existingQuantityForThisCell}, Có thể thêm tối đa: ${remainingCapacity}, Muốn thêm: ${newDetail.quantity}`);
      return;
    }
    
    // Check batch quantity if batch is selected (for reference only)
    if (newDetail.productBatchId && batch) {
      if (batch.remainingQuantity <= 0) {
        toast.error('Lô hàng này đã hết, không thể thêm');
        return;
      }
      // Only warn if batch quantity is less than import quantity, but don't block
      if (newDetail.quantity > batch.remainingQuantity) {
        toast.warning(`⚠️ Cảnh báo: Số lượng nhập (${newDetail.quantity}) lớn hơn số lượng còn lại của lô (${batch.remainingQuantity})`);
      }
    }

    const detail = {
      ...newDetail,
      productName: product.productName,
      productCode: product.productCode,
      batchNumber: batch?.batchNumber || '',
      cellName: cell.cellName,
      cellCode: cell.cellCode,
      totalPrice: newDetail.quantity * newDetail.unitPrice
    };

    setOrderDetails(prev => [...prev, detail]);
    setNewDetail({
      productId: '',
      productBatchId: '',
      warehouseCellId: preSelectedWarehouseCellId ? preSelectedWarehouseCellId.toString() : '',
      quantity: 0,
      unitPrice: 0,
      totalPrice: 0,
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
    setOrderDetails(prev => Array.isArray(prev) ? prev.filter((_, i) => i !== index) : []);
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

    if (!formData.supplierId) {
      toast.error('Vui lòng chọn nhà cung cấp');
      return;
    }

    if (orderDetails.length === 0) {
      toast.error('Vui lòng thêm ít nhất một sản phẩm');
      return;
    }

    // Validate total capacity for all order details - group by warehouse cell
    const cellQuantities = new Map<number, number>();
    
    // Calculate total quantity for each cell
    for (const detail of orderDetails) {
      const cellId = parseInt(detail.warehouseCellId);
      const currentTotal = cellQuantities.get(cellId) || 0;
      cellQuantities.set(cellId, currentTotal + detail.quantity);
    }
    
    // Check capacity for each cell
    for (const [cellId, totalQuantity] of cellQuantities) {
      const cell = Array.isArray(warehouseCells) ? warehouseCells.find(c => c.id === cellId) : null;
      if (cell) {
        const maxCapacity = cell.maxCapacity || cell.capacity || 1000;
        const currentAmount = cell.currentAmount || 0;
        const availableCapacity = maxCapacity - currentAmount;
        
        if (totalQuantity > availableCapacity) {
          toast.error(`❌ Vị trí ${cell.cellName} hết chỗ chứa! Sức chứa còn lại: ${availableCapacity}, Tổng số lượng muốn nhập: ${totalQuantity}`);
          return;
        }
      }
    }

    setIsLoading(true);
    try {
      const orderData = {
        orderName: formData.orderName,
        orderDate: formData.orderDate,
        expectedDeliveryDate: formData.expectedDeliveryDate || null,
        warehouseId: parseInt(formData.warehouseId),
        supplierId: parseInt(formData.supplierId),
        orderType: 'Import',
        status: formData.status,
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
          // Find supplier name from selected supplierId
          const selectedSupplier = Array.isArray(suppliers) ? suppliers.find(s => s.id === parseInt(formData.supplierId)) : null;
          const supplierName = selectedSupplier?.supplierName || null;
          
          return {
            productId: parseInt(detail.productId),
            productBatchId: detail.productBatchId ? parseInt(detail.productBatchId) : null,
            warehouseCellId: parseInt(detail.warehouseCellId),
            quantity: detail.quantity,
            unitPrice: detail.unitPrice,
            totalPrice: detail.totalPrice,
            batchNumber: detail.batchNumber,
            productionDate: detail.productionDate || null,
            expiryDate: detail.expiryDate || null,
            supplier: supplierName,
            unit: detail.unit,
            arrivalDate: detail.arrivalDate || null,
            arrivalBatchNumber: detail.arrivalBatchNumber || null,
            containerVehicleNumber: detail.containerVehicleNumber || null,
            notes: detail.notes || null
          };
        })
      };

      const response = await apiService.post('/importorders', orderData);
      
      // Only show success if API call was successful
      if (response) {
        toast.success('📦 Tạo phiếu nhập thành công!', {
          description: 'Phiếu nhập hàng đã được tạo và lưu vào hệ thống',
          duration: 4000,
        });
        
        // Dispatch event to update warehouse data in real-time with a delay
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('warehouseDataUpdated'));
        }, 1000);
        
        onSuccess();
        onClose();
      }
    } catch (error: any) {
      console.error('Error creating import order:', error);
      console.error('Error details:', error.response || error.message);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      
      // Show specific error message
      let errorMessage = 'Có lỗi xảy ra khi tạo phiếu nhập';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(`❌ ${errorMessage}`, {
        description: `Status: ${error.response?.status || 'Unknown'} - Vui lòng kiểm tra lại thông tin và thử lại`,
        duration: 5000,
      });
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
            <h3 className="text-lg font-medium text-gray-900">Tạo phiếu nhập mới</h3>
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
                    {Array.isArray(warehouses) && warehouses.map(warehouse => (
                      <option key={warehouse.id} value={warehouse.id}>
                        {warehouse.warehouseName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nhà cung cấp *
                  </label>
                  <div className="flex gap-2">
                    <select
                      className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.supplierId}
                      onChange={(e) => setFormData({...formData, supplierId: e.target.value})}
                    >
                      <option value="">Chọn nhà cung cấp</option>
                      {Array.isArray(suppliers) && suppliers.map(supplier => (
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
                    Loại phiếu
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value="Import"
                    disabled
                  >
                    <option value="Import">Nhập hàng</option>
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
                    Số đợt về
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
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

            {/* Danh sách hàng nhập */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="text-md font-medium text-gray-900 mb-4">Danh sách hàng nhập</h4>
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4 mb-4">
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
                    {Array.isArray(products) && products.map(product => (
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
                    {Array.isArray(productBatches) && productBatches
                      .filter(batch => !newDetail.productId || batch.productId === parseInt(newDetail.productId))
                      .map(batch => (
                        <option key={batch.id} value={batch.id}>
                          {batch.batchNumber} {batch.remainingQuantity <= 0 ? '(Đã đủ)' : `(Còn ${batch.remainingQuantity})`}
                        </option>
                      ))}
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
                    {Array.isArray(warehouseCells) && warehouseCells.map(cell => {
                      const maxCapacity = cell.maxCapacity || cell.capacity || 1000;
                      const currentAmount = cell.currentAmount || 0;
                      const availableCapacity = maxCapacity - currentAmount;
                      
                      // Calculate existing quantity for this cell in current order
                      const existingQuantity = Array.isArray(orderDetails) ? orderDetails
                        .filter(detail => parseInt(detail.warehouseCellId) === cell.id)
                        .reduce((total, detail) => total + detail.quantity, 0) : 0;
                      
                      const remainingCapacity = Math.max(0, availableCapacity - existingQuantity);
                      
                      return (
                        <option key={cell.id} value={cell.id}>
                          {cell.cellName} (Còn chỗ: {remainingCapacity})
                        </option>
                      );
                    })}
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Thành tiền
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100"
                    value={newDetail.totalPrice}
                    readOnly
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleAddOrderDetail}
                    className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 flex items-center justify-center"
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
                          <span className="text-gray-500 ml-2">- TT: {detail.totalPrice.toLocaleString()}đ</span>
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
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
            >
              {isLoading ? 'Đang lưu...' : 'Lưu và nhập kho'}
            </button>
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
    </div>
  );
};

export default CreateImportOrderForm;
