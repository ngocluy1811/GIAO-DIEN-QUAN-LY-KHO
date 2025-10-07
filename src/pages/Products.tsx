import React, { useEffect, useState } from 'react';
import { BoxIcon, SearchIcon, FilterIcon, PlusIcon, EditIcon, TrashIcon, RefreshCwIcon, DownloadIcon, UploadIcon, ChevronDownIcon, TagIcon, BarChartIcon, PackageIcon } from 'lucide-react';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';

type Product = {
  id: number;
  productCode: string;
  productName: string;
  category: string;
  unitPrice: number;
  price: number;
  unit: string;
  minStockLevel: number;
  maxStockLevel: number;
  status: string;
  supplierId?: number;
  supplierName?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  // Calculated fields
  currentStock?: number;
  stockStatus?: 'active' | 'inactive' | 'low';
};
const Products: React.FC = () => {
  const {
    hasPermission
  } = usePermission();
  // Check if user has permission to access this page
  if (!hasPermission('view_products')) {
    return <Navigate to="/dashboard" replace />;
  }
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  // Load products from API
  useEffect(() => {
    loadProducts();
    loadSuppliers();
  }, []);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.get('/products?page=1&pageSize=100') as any;
      
      if (response.success && response.data) {
        const productsData = response.data.map((product: any) => ({
          ...product,
          // Calculate stock status based on current stock vs min/max levels
          stockStatus: calculateStockStatus(product.currentStock || 0, product.minStockLevel, product.maxStockLevel)
        }));
        
        setProducts(productsData);
        setFilteredProducts(productsData);
      } else {
        toast.error('Không thể tải danh sách sản phẩm');
        setProducts([]);
        setFilteredProducts([]);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Có lỗi xảy ra khi tải danh sách sản phẩm');
      setProducts([]);
      setFilteredProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSuppliers = async () => {
    try {
      const response = await apiService.get('/suppliers') as any;
      if (response.success && response.data) {
        setSuppliers(response.data);
      }
    } catch (error) {
      console.error('Error loading suppliers:', error);
    }
  };

  const calculateStockStatus = (currentStock: number, minLevel: number, maxLevel: number): 'active' | 'inactive' | 'low' => {
    if (currentStock === 0) return 'inactive';
    if (currentStock <= minLevel) return 'low';
    return 'active';
  };
  // Filter products based on search query, category and status
  useEffect(() => {
    const filtered = products.filter(product => {
      // Apply search filter
      if (searchQuery && 
          !product.productName.toLowerCase().includes(searchQuery.toLowerCase()) && 
          !product.productCode.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Apply category filter
      if (categoryFilter !== 'all' && product.category !== categoryFilter) {
        return false;
      }
      // Apply status filter - use stockStatus instead of status
      if (statusFilter !== 'all' && product.stockStatus !== statusFilter) {
        return false;
      }
      return true;
    });
    setFilteredProducts(filtered);
  }, [searchQuery, categoryFilter, statusFilter, products]);
  // Get unique categories for filter
  const categories = [...new Set(products.map(product => product.category))];
  // Handle refresh
  const handleRefresh = () => {
    loadProducts();
    toast.info('Đang tải lại dữ liệu sản phẩm...');
  };

  // Handle add product
  const handleAddProduct = () => {
    setShowAddProductModal(true);
  };

  // Handle edit product
  const handleEditProduct = (product: Product) => {
    // TODO: Implement edit product modal
    toast.info('Chức năng chỉnh sửa sản phẩm đang được phát triển');
  };

  // Handle delete product
  const handleDeleteProduct = async (productId: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      try {
        const response = await apiService.delete(`/products/${productId}`) as any;
        if (response.success) {
          toast.success('Xóa sản phẩm thành công');
          loadProducts();
        } else {
          toast.error('Không thể xóa sản phẩm');
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error('Có lỗi xảy ra khi xóa sản phẩm');
      }
    }
  };

  // Handle export products
  const handleExportProducts = () => {
    // TODO: Implement export functionality
    toast.info('Chức năng xuất Excel đang được phát triển');
  };

  // Handle import products
  const handleImportProducts = () => {
    // TODO: Implement import functionality
    toast.info('Chức năng nhập Excel đang được phát triển');
  };
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };
  // Get status badge color
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'low':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  // Get status text
  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Còn hàng';
      case 'inactive':
        return 'Hết hàng';
      case 'low':
        return 'Sắp hết';
      default:
        return 'Không xác định';
    }
  };
  return <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
        <BoxIcon className="h-6 w-6 mr-2 text-indigo-600" />
        Quản lý sản phẩm
      </h1>
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-blue-100 rounded-full mr-4">
            <BoxIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Tổng sản phẩm</p>
            <p className="text-2xl font-semibold">{products.length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-green-100 rounded-full mr-4">
            <PackageIcon className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Còn hàng</p>
            <p className="text-2xl font-semibold">
              {products.filter(p => p.stockStatus === 'active').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-yellow-100 rounded-full mr-4">
            <BarChartIcon className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Sắp hết hàng</p>
            <p className="text-2xl font-semibold">
              {products.filter(p => p.stockStatus === 'low').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-red-100 rounded-full mr-4">
            <TagIcon className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Hết hàng</p>
            <p className="text-2xl font-semibold">
              {products.filter(p => p.stockStatus === 'inactive').length}
            </p>
          </div>
        </div>
      </div>
      {/* Filters and Actions */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type="text" placeholder="Tìm kiếm sản phẩm..." className="pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
            <div className="flex items-center">
              <FilterIcon className="h-5 w-5 text-gray-400 mr-2" />
              <select className="border border-gray-300 rounded-md px-3 py-2" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                <option value="all">Tất cả danh mục</option>
                {categories.map(category => <option key={category} value={category}>
                    {category}
                  </option>)}
              </select>
            </div>
            <div className="flex items-center">
              <select className="border border-gray-300 rounded-md px-3 py-2" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Còn hàng</option>
                <option value="low">Sắp hết</option>
                <option value="inactive">Hết hàng</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            {hasPermission('manage_products') && <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-indigo-700 transition-colors" onClick={handleAddProduct}>
                <PlusIcon className="h-5 w-5 mr-1" />
                Thêm sản phẩm
              </button>}
            {hasPermission('export_products') && <button className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-green-700 transition-colors" onClick={handleExportProducts}>
                <DownloadIcon className="h-5 w-5 mr-1" />
                Xuất Excel
              </button>}
            {hasPermission('import_products') && <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-blue-700 transition-colors" onClick={handleImportProducts}>
                <UploadIcon className="h-5 w-5 mr-1" />
                Nhập Excel
              </button>}
            <button className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700 shadow-sm hover:bg-gray-50 transition-colors" onClick={handleRefresh}>
              <RefreshCwIcon className="h-5 w-5 mr-1" />
              Làm mới
            </button>
          </div>
        </div>
      </div>
      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-medium">Danh sách sản phẩm</h2>
        </div>
        {isLoading ? <div className="flex items-center justify-center p-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
            <span className="ml-3 text-gray-500">Đang tải dữ liệu...</span>
          </div> : <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mã SP
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên sản phẩm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Danh mục
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tồn kho
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Giá bán
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProducts.map(product => <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.productCode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {product.productName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {product.supplierName || 'Chưa có nhà cung cấp'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>
                        <div className="font-medium">{product.currentStock || 0} {product.unit}</div>
                        <div className="text-xs text-gray-400">
                          Min: {product.minStockLevel} | Max: {product.maxStockLevel}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>
                        <div className="font-medium">{formatCurrency(product.price)}</div>
                        <div className="text-xs text-gray-400">
                          Giá gốc: {formatCurrency(product.unitPrice)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(product.stockStatus || 'inactive')}`}>
                        {getStatusText(product.stockStatus || 'inactive')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {hasPermission('edit_products') && <button className="text-indigo-600 hover:text-indigo-900" onClick={() => handleEditProduct(product)}>
                            <EditIcon className="h-5 w-5" />
                          </button>}
                        {hasPermission('delete_products') && <button className="text-red-600 hover:text-red-900" onClick={() => handleDeleteProduct(product.id)}>
                            <TrashIcon className="h-5 w-5" />
                          </button>}
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
            {filteredProducts.length === 0 && <div className="text-center py-8 text-gray-500">
                Không tìm thấy sản phẩm nào phù hợp với điều kiện tìm kiếm
              </div>}
          </div>}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Hiển thị {filteredProducts.length} / {products.length} sản phẩm
            </div>
            <div className="flex space-x-2">
              <button className="px-3 py-1 border border-gray-300 rounded-md text-sm bg-white">
                Trước
              </button>
              <button className="px-3 py-1 border border-indigo-500 bg-indigo-50 text-indigo-600 rounded-md text-sm">
                1
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded-md text-sm bg-white">
                Sau
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
export default Products;