import React, { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  SearchIcon,
  RefreshCwIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';
import Pagination from '../components/common/Pagination';
import ConfirmModal from '../components/common/ConfirmModal';

interface ProductBatch {
  id: number;
  batchNumber: string;
  batchName: string;
  description?: string;
  productId: number;
  productName: string;
  productionDate?: string;
  expiryDate?: string;
  quantity: number;
  remainingQuantity: number;
  initialQuantity: number;
  currentQuantity: number;
  status: string;
  qualityStatus: string;
  supplierId?: number;
  supplierName?: string;
  unitPrice?: number;
  totalValue?: number;
  notes?: string;
  // Thêm 3 trường mới
  ngayVe?: string;
  soDotVe?: number;
  soXeContainerTungDot?: number;
  createdAt: string;
  updatedAt?: string;
}

interface Product {
  id: number;
  productName: string;
}

interface Supplier {
  id: number;
  supplierName: string;
}

const ProductBatchManagement: React.FC = () => {
  // State
  const [batches, setBatches] = useState<ProductBatch[]>([]);
  const [filteredBatches, setFilteredBatches] = useState<ProductBatch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddBatchModal, setShowAddBatchModal] = useState(false);
  const [showEditBatchModal, setShowEditBatchModal] = useState(false);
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

  const [editingBatch, setEditingBatch] = useState<ProductBatch | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Helper function to format date for input fields
  const formatDateForInput = (dateString: string | null | undefined): string => {
    if (!dateString) return '';
    // If it's already in YYYY-MM-DD format, return as is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString;
    // If it's a datetime string, extract just the date part
    if (dateString.includes('T')) {
      return dateString.split('T')[0];
    }
    // If it's in DD/MM/YYYY format, convert to YYYY-MM-DD
    if (dateString.includes('/')) {
      const parts = dateString.split('/');
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      }
    }
    return dateString;
  };

  // Form state for add/edit batch
  const [formData, setFormData] = useState({
    batchNumber: '',
    batchName: '',
    description: '',
    productId: '',
    productionDate: '',
    expiryDate: '',
    quantity: 0,
    status: 'Active',
    qualityStatus: 'Good',
    supplierId: '',
    unitPrice: 0,
    notes: '',
    // Thêm 3 trường mới từ database schema
    ngayVe: '',           // ngay_ve - Ngày hàng về (chung)
    soDotVe: 0,           // so_dot_ve - Số đợt về
    soXeContainerTungDot: 0, // so_xecontainer_tungdot - Số xe container từng đợt
    // Thêm mảng ngày về cho từng đợt
    ngayVeDetails: [] as string[] // Mảng chứa ngày về cho từng đợt
  });

  // Load data on component mount
  useEffect(() => {
    loadBatches();
    loadProducts();
    loadSuppliers();
  }, []);

  // Tự động tạo mảng ngày về khi số đợt thay đổi
  useEffect(() => {
    if (formData.soDotVe > 0) {
      const newNgayVeDetails = Array.from({ length: formData.soDotVe }, (_, index) => 
        formData.ngayVeDetails[index] || ''
      );
      setFormData(prev => ({
        ...prev,
        ngayVeDetails: newNgayVeDetails
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        ngayVeDetails: []
      }));
    }
  }, [formData.soDotVe]);

  // Filter batches when search query or filters change
  useEffect(() => {
    let filtered = batches;

    if (searchQuery) {
      filtered = filtered.filter(batch =>
        batch.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        batch.batchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        batch.productName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter(batch => batch.status === statusFilter);
    }

    setFilteredBatches(filtered);
  }, [searchQuery, statusFilter, batches]);

  // Load batches from API
  const loadBatches = async (page = currentPage) => {
    try {
      setIsLoading(true);
      const response = await apiService.get('/productbatches') as any;
      
      // Handle the response format from backend
      if (response.success && response.data) {
        setBatches(response.data);
        setFilteredBatches(response.data);
        setCurrentPage(response.currentPage || 1);
        setTotalPages(response.totalPages || 1);
        setHasNextPage(response.currentPage < response.totalPages);
        setHasPreviousPage(response.currentPage > 1);
      } else {
        // Fallback if response format is different
        setBatches(response.data || []);
        setFilteredBatches(response.data || []);
        setCurrentPage(1);
        setTotalPages(1);
        setHasNextPage(false);
        setHasPreviousPage(false);
      }
    } catch (error) {
      console.error('Error loading batches:', error);
      toast.error('Lỗi khi tải danh sách lô hàng');
      setBatches([]);
      setFilteredBatches([]);
    } finally {
      setIsLoading(false);
    }
  };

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

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    loadBatches(page);
  };

  // Handle add batch
  const handleAddBatch = () => {
    setFormData({
      batchNumber: '',
      batchName: '',
      description: '',
      productId: '',
      productionDate: '',
      expiryDate: '',
      quantity: 0,
      status: 'Active',
      qualityStatus: 'Good',
      supplierId: '',
      unitPrice: 0,
      notes: '',
      // Thêm 3 trường mới
      ngayVe: '',
      soDotVe: 0,
      soXeContainerTungDot: 0,
      ngayVeDetails: []
    });
    setShowAddBatchModal(true);
  };

  // Handle edit batch
  const handleEditBatch = (batch: ProductBatch) => {
    setEditingBatch(batch);
    setFormData({
      batchNumber: batch.batchNumber,
      batchName: batch.batchName,
      description: batch.description || '',
      productId: batch.productId.toString(),
      productionDate: formatDateForInput(batch.productionDate),
      expiryDate: formatDateForInput(batch.expiryDate),
      quantity: batch.quantity,
      status: batch.status,
      qualityStatus: batch.qualityStatus,
      supplierId: batch.supplierId?.toString() || '',
      unitPrice: batch.unitPrice || 0,
      notes: batch.notes || '',
      // Thêm 3 trường mới
      ngayVe: formatDateForInput(batch.ngayVe),
      soDotVe: batch.soDotVe || 0,
      soXeContainerTungDot: batch.soXeContainerTungDot || 0,
      ngayVeDetails: [] // Sẽ được tạo tự động bởi useEffect
    });
    setShowEditBatchModal(true);
  };

  // Handle save batch
  const handleSaveBatch = async () => {
    try {
      // Validate required fields
      if (!formData.batchNumber.trim()) {
        toast.error('Vui lòng nhập mã lô hàng');
        return;
      }
      if (!formData.batchName.trim()) {
        toast.error('Vui lòng nhập tên lô hàng');
        return;
      }
      if (!formData.productId) {
        toast.error('Vui lòng chọn sản phẩm');
        return;
      }
      if (formData.quantity <= 0) {
        toast.error('Vui lòng nhập số lượng hợp lệ');
        return;
      }

      const batchData = {
        batchNumber: formData.batchNumber.trim(),
        batchName: formData.batchName.trim(),
        description: formData.description?.trim() || null,
        productId: parseInt(formData.productId),
        supplierId: formData.supplierId ? parseInt(formData.supplierId) : null,
        quantity: formData.quantity,
        remainingQuantity: formData.quantity, // Số lượng còn lại = số lượng ban đầu
        initialQuantity: formData.quantity, // Số lượng ban đầu
        currentQuantity: formData.quantity, // Số lượng hiện tại = số lượng ban đầu
        unitPrice: formData.unitPrice > 0 ? formData.unitPrice : null,
        totalValue: formData.unitPrice > 0 ? formData.unitPrice * formData.quantity : null,
        productionDate: formData.productionDate || null,
        expiryDate: formData.expiryDate || null,
        status: formData.status,
        qualityStatus: 1, // 1=Good, 2=Damaged, 3=Expired, 4=Recalled
        notes: formData.notes?.trim() || null,
        // Thêm 3 trường mới
        ngayVe: formData.ngayVe || null,
        soDotVe: formData.soDotVe > 0 ? formData.soDotVe : null,
        soXeContainerTungDot: formData.soXeContainerTungDot > 0 ? formData.soXeContainerTungDot : null,
        ngayVeDetails: formData.ngayVeDetails.length > 0 ? formData.ngayVeDetails.join(',') : null
      };

      console.log('Sending batch data:', batchData);

      let response;
      if (editingBatch) {
        // Update existing batch
        response = await apiService.put(`/productbatches/${editingBatch.id}`, batchData);
        toast.success('📦 Cập nhật lô hàng thành công!', {
          description: 'Thông tin lô hàng đã được cập nhật',
          duration: 4000,
        });
      } else {
        // Create new batch
        response = await apiService.post('/productbatches', batchData);
        toast.success('📦 Thêm lô hàng thành công!', {
          description: 'Thông tin lô hàng đã được lưu vào hệ thống',
          duration: 4000,
        });
      }

      console.log('API Response:', response);
      
      setShowAddBatchModal(false);
      setShowEditBatchModal(false);
      setEditingBatch(null);
      loadBatches();
    } catch (error: any) {
      console.error('Error saving batch:', error);
      console.error('Error details:', error.response || error.message);
      
      // Show specific error message
      let errorMessage = 'Lỗi khi lưu lô hàng';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(`❌ ${errorMessage}`, {
        description: 'Vui lòng kiểm tra lại thông tin và thử lại',
        duration: 5000,
      });
    }
  };

  // Handle delete batch
  const handleDeleteBatch = async (id: number) => {
    const batch = batches.find(b => b.id === id);
    showConfirm(
      'Xác nhận xóa lô hàng',
      `Bạn có chắc chắn muốn xóa lô hàng "${batch?.batchNumber || 'này'}"? Hành động này không thể hoàn tác.`,
      async () => {
        try {
          await apiService.delete(`/productbatches/${id}`);
          toast.success('🗑️ Xóa lô hàng thành công!', {
            description: 'Lô hàng đã được xóa khỏi hệ thống',
            duration: 4000,
        });
          loadBatches();
        } catch (error) {
          console.error('Error deleting batch:', error);
          toast.error('Lỗi khi xóa lô hàng');
        }
      }
    );
  };

  // Handle refresh
  const handleRefresh = () => {
    loadBatches();
    toast.success('🔄 Đã tải lại dữ liệu lô hàng thành công!', {
      description: 'Danh sách lô hàng đã được cập nhật mới nhất',
      duration: 3000,
    });
  };

  // Get status badge color
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Expired': return 'bg-red-100 text-red-800';
      case 'Consumed': return 'bg-gray-100 text-gray-800';
      case 'Inactive': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get quality status badge color
  const getQualityStatusBadgeColor = (qualityStatus: string) => {
    switch (qualityStatus) {
      case 'Good': return 'bg-green-100 text-green-800';
      case 'Damaged': return 'bg-red-100 text-red-800';
      case 'Expired': return 'bg-orange-100 text-orange-800';
      case 'Recalled': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status text
  const getStatusText = (status: string) => {
    switch (status) {
      case 'Active': return 'Hoạt động';
      case 'Expired': return 'Hết hạn';
      case 'Consumed': return 'Đã tiêu thụ';
      case 'Inactive': return 'Không hoạt động';
      default: return status;
    }
  };

  // Get quality status text
  const getQualityStatusText = (qualityStatus: string) => {
    switch (qualityStatus) {
      case 'Good': return 'Tốt';
      case 'Damaged': return 'Hư hỏng';
      case 'Expired': return 'Hết hạn';
      case 'Recalled': return 'Thu hồi';
      default: return qualityStatus;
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
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Quản lý lô hàng</h1>
        <p className="text-gray-600">Quản lý thông tin lô hàng sản phẩm</p>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <SearchIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm lô hàng..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="md:w-48">
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="Active">Hoạt động</option>
              <option value="Expired">Hết hạn</option>
              <option value="Consumed">Đã tiêu thụ</option>
              <option value="Inactive">Không hoạt động</option>
            </select>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-wrap gap-3">
          <button 
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center shadow-sm hover:bg-indigo-700 transition-colors" 
            onClick={handleAddBatch}
          >
            <PlusIcon className="h-5 w-5 mr-1" />
            Thêm lô hàng
          </button>
          <button 
            className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700 shadow-sm hover:bg-gray-50 transition-colors" 
            onClick={handleRefresh}
          >
            <RefreshCwIcon className="h-5 w-5 mr-1" />
            Làm mới
          </button>
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mã lô
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tên lô
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sản phẩm
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày SX
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hạn SD
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Số lượng
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Chất lượng
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nhà cung cấp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Giá
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={11} className="px-6 py-4 text-center text-gray-500">
                    Đang tải...
                  </td>
                </tr>
              ) : filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-6 py-4 text-center text-gray-500">
                    Không có lô hàng nào
                  </td>
                </tr>
              ) : (
                filteredBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {batch.batchNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {batch.batchName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {batch.productName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {batch.productionDate ? new Date(batch.productionDate).toLocaleDateString('vi-VN') : 'Chưa có'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {batch.expiryDate ? new Date(batch.expiryDate).toLocaleDateString('vi-VN') : 'Chưa có'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {batch.currentQuantity} / {batch.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(batch.status)}`}>
                        {getStatusText(batch.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getQualityStatusBadgeColor(batch.qualityStatus)}`}>
                        {getQualityStatusText(batch.qualityStatus)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {batch.supplierName || 'Chưa có'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {batch.unitPrice ? formatCurrency(batch.unitPrice) : 'Chưa có'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handleEditBatch(batch)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBatch(batch.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        hasNextPage={hasNextPage}
        hasPreviousPage={hasPreviousPage}
      />

      {/* Add/Edit Batch Modal */}
      {(showAddBatchModal || showEditBatchModal) && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingBatch ? 'Chỉnh sửa lô hàng' : 'Thêm lô hàng mới'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddBatchModal(false);
                    setShowEditBatchModal(false);
                    setEditingBatch(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mã lô hàng *
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nhập mã lô hàng"
                    value={formData.batchNumber}
                    onChange={e => setFormData({...formData, batchNumber: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên lô hàng *
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nhập tên lô hàng"
                    value={formData.batchName}
                    onChange={e => setFormData({...formData, batchName: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sản phẩm *
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.productId}
                    onChange={e => setFormData({...formData, productId: e.target.value})}
                  >
                    <option value="">Chọn sản phẩm</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id.toString()}>
                        {product.productName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nhà cung cấp
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.supplierId}
                    onChange={e => setFormData({...formData, supplierId: e.target.value})}
                  >
                    <option value="">Chọn nhà cung cấp</option>
                    {suppliers.map(supplier => (
                      <option key={supplier.id} value={supplier.id.toString()}>
                        {supplier.supplierName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày sản xuất
                  </label>
                  <input
                    type="date"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.productionDate}
                    onChange={e => setFormData({...formData, productionDate: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hạn sử dụng
                  </label>
                  <input
                    type="date"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.expiryDate}
                    onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số lượng *
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nhập số lượng"
                    value={formData.quantity}
                    onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Giá đơn vị
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nhập giá đơn vị"
                    value={formData.unitPrice}
                    onChange={e => setFormData({...formData, unitPrice: parseFloat(e.target.value) || 0})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Trạng thái
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Active">Hoạt động</option>
                    <option value="Expired">Hết hạn</option>
                    <option value="Consumed">Đã tiêu thụ</option>
                    <option value="Inactive">Không hoạt động</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Chất lượng
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.qualityStatus}
                    onChange={e => setFormData({...formData, qualityStatus: e.target.value})}
                  >
                    <option value="Good">Tốt</option>
                    <option value="Damaged">Hư hỏng</option>
                    <option value="Expired">Hết hạn</option>
                    <option value="Recalled">Thu hồi</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mô tả
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    placeholder="Nhập mô tả lô hàng"
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ghi chú
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={2}
                    placeholder="Nhập ghi chú"
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                  />
                </div>

                {/* Thêm 3 trường mới từ database schema */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày hàng về (chung)
                  </label>
                  <input
                    type="date"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.ngayVe}
                    onChange={e => setFormData({...formData, ngayVe: e.target.value})}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ngày chung cho tất cả đợt (nếu không có ngày riêng)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số đợt về
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nhập số đợt về"
                    value={formData.soDotVe}
                    onChange={e => setFormData({...formData, soDotVe: parseInt(e.target.value) || 0})}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số xe container từng đợt
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nhập số xe container từng đợt"
                    value={formData.soXeContainerTungDot}
                    onChange={e => setFormData({...formData, soXeContainerTungDot: parseInt(e.target.value) || 0})}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Mỗi đợt có thể có ngày riêng hoặc cùng ngày
                  </p>
                </div>

                {/* Hiển thị ngày về cho từng đợt nếu số đợt > 0 */}
                {formData.soDotVe > 0 && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ngày về cho từng đợt
                    </label>
                    <div className="space-y-2">
                      {formData.ngayVeDetails.map((ngayVe, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <label className="text-sm text-gray-600 w-20">
                            Đợt {index + 1}:
                          </label>
                          <input
                            type="date"
                            className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            value={ngayVe}
                            onChange={e => {
                              const newNgayVeDetails = [...formData.ngayVeDetails];
                              newNgayVeDetails[index] = e.target.value;
                              setFormData({...formData, ngayVeDetails: newNgayVeDetails});
                            }}
                          />
                          <button
                            type="button"
                            className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
                            onClick={() => {
                              const newNgayVeDetails = [...formData.ngayVeDetails];
                              newNgayVeDetails[index] = formData.ngayVe; // Copy từ ngày chung
                              setFormData({...formData, ngayVeDetails: newNgayVeDetails});
                            }}
                          >
                            Dùng ngày chung
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Có thể để trống để dùng ngày chung, hoặc nhập ngày riêng cho từng đợt
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddBatchModal(false);
                    setShowEditBatchModal(false);
                    setEditingBatch(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveBatch}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  {editingBatch ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </div>
          </div>
        </div>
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

export default ProductBatchManagement;
