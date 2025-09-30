import React, { useEffect, useState } from 'react';
import { BoxIcon, SearchIcon, FilterIcon, PlusIcon, EditIcon, TrashIcon, RefreshCwIcon, DownloadIcon, UploadIcon, ChevronDownIcon, TagIcon, BarChartIcon, PackageIcon } from 'lucide-react';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';
type Product = {
  id: string;
  code: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  price: number;
  costPrice: number;
  supplier: string;
  lastUpdated: string;
  status: 'active' | 'inactive' | 'low';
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
  // Mock product data
  useEffect(() => {
    // Simulate API call to fetch products
    setTimeout(() => {
      const mockProducts: Product[] = [{
        id: 'P001',
        code: 'NPK-16-16-8',
        name: 'NPK 16-16-8',
        category: 'Phân bón NPK',
        stock: 1250,
        unit: 'bao',
        price: 320000,
        costPrice: 280000,
        supplier: 'Công ty Phân bón Cà Mau',
        lastUpdated: '10/05/2023',
        status: 'active'
      }, {
        id: 'P002',
        code: 'NPK-20-20-15',
        name: 'NPK 20-20-15',
        category: 'Phân bón NPK',
        stock: 850,
        unit: 'bao',
        price: 350000,
        costPrice: 310000,
        supplier: 'Công ty Phân bón Cà Mau',
        lastUpdated: '09/05/2023',
        status: 'active'
      }, {
        id: 'P003',
        code: 'URE-46N',
        name: 'Urê 46% N',
        category: 'Phân đạm',
        stock: 320,
        unit: 'bao',
        price: 280000,
        costPrice: 240000,
        supplier: 'Công ty Phân bón Phú Mỹ',
        lastUpdated: '08/05/2023',
        status: 'low'
      }, {
        id: 'P004',
        code: 'DAP-18-46',
        name: 'DAP 18-46',
        category: 'Phân lân',
        stock: 720,
        unit: 'bao',
        price: 370000,
        costPrice: 330000,
        supplier: 'Công ty DAP Đình Vũ',
        lastUpdated: '07/05/2023',
        status: 'active'
      }, {
        id: 'P005',
        code: 'KCL-60K2O',
        name: 'KCl 60% K2O',
        category: 'Phân kali',
        stock: 480,
        unit: 'bao',
        price: 310000,
        costPrice: 270000,
        supplier: 'Công ty TNHH Kali Phú Mỹ',
        lastUpdated: '06/05/2023',
        status: 'active'
      }, {
        id: 'P006',
        code: 'NPK-16-16-16',
        name: 'NPK 16-16-16',
        category: 'Phân bón NPK',
        stock: 0,
        unit: 'bao',
        price: 340000,
        costPrice: 300000,
        supplier: 'Công ty Phân bón Cà Mau',
        lastUpdated: '05/05/2023',
        status: 'inactive'
      }, {
        id: 'P007',
        code: 'URE-COATING',
        name: 'Urê Coating 45%',
        category: 'Phân đạm',
        stock: 150,
        unit: 'bao',
        price: 300000,
        costPrice: 260000,
        supplier: 'Công ty Phân bón Phú Mỹ',
        lastUpdated: '04/05/2023',
        status: 'low'
      }];
      setProducts(mockProducts);
      setFilteredProducts(mockProducts);
      setIsLoading(false);
    }, 1000);
  }, []);
  // Filter products based on search query, category and status
  useEffect(() => {
    const filtered = products.filter(product => {
      // Apply search filter
      if (searchQuery && !product.name.toLowerCase().includes(searchQuery.toLowerCase()) && !product.code.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Apply category filter
      if (categoryFilter !== 'all' && product.category !== categoryFilter) {
        return false;
      }
      // Apply status filter
      if (statusFilter !== 'all' && product.status !== statusFilter) {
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
    setIsLoading(true);
    toast.info('Đang tải lại dữ liệu sản phẩm...');
    // Simulate API call to refresh data
    setTimeout(() => {
      setIsLoading(false);
      toast.success('Đã tải lại dữ liệu sản phẩm thành công');
    }, 1000);
  };
  // Handle add product
  const handleAddProduct = () => {
    setShowAddProductModal(true);
    toast.info('Chức năng thêm sản phẩm đang được phát triển');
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
              {products.filter(p => p.status === 'active').length}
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
              {products.filter(p => p.status === 'low').length}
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
              {products.filter(p => p.status === 'inactive').length}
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
            {hasPermission('export_products') && <button className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-green-700 transition-colors">
                <DownloadIcon className="h-5 w-5 mr-1" />
                Xuất Excel
              </button>}
            {hasPermission('import_products') && <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-blue-700 transition-colors">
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
                      {product.code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {product.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {product.supplier}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.stock} {product.unit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(product.status)}`}>
                        {getStatusText(product.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {hasPermission('edit_products') && <button className="text-indigo-600 hover:text-indigo-900">
                            <EditIcon className="h-5 w-5" />
                          </button>}
                        {hasPermission('delete_products') && <button className="text-red-600 hover:text-red-900">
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