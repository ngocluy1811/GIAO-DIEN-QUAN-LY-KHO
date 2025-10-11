import React, { useEffect, useState, useRef } from 'react';
import { BoxIcon, SearchIcon, FilterIcon, PlusIcon, EditIcon, TrashIcon, RefreshCwIcon, DownloadIcon, UploadIcon, TagIcon, BarChartIcon, PackageIcon, SaveIcon, XIcon } from 'lucide-react';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';

// API Base URL - Use apiService instead of hardcoded localhost
// const API_BASE_URL = 'http://localhost:5187/api';
import Pagination from '../components/common/Pagination';
// import ConfirmModal from '../components/common/ConfirmModal';
import * as XLSX from 'xlsx';

interface Product {
  id: number;
  productCode: string;
  productName: string;
  description?: string;
  categoryId?: number;
  categoryName?: string;
  unitPrice: number;
  price: number;
  unit: string;
  minStockLevel: number;
  maxStockLevel: number;
  currentStock?: number;
  companyId?: number;
  companyName?: string;
  supplierId?: number;
  supplierName?: string;
  productionDate?: string;
  expiryDate?: string;
  batchNumber?: string;
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

interface Category {
  id: number;
  categoryName: string;
}

interface Company {
  id: number;
  companyName: string;
}

interface Supplier {
  id: number;
  supplierName: string;
}

const ProductsWithAPI: React.FC = () => {
  const { hasPermission } = usePermission();
  
  // Check if user has permission to access this page
  if (!hasPermission('view_products')) {
    return <Navigate to="/dashboard" replace />;
  }

  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Stock details modal
  const [showStockDetailsModal, setShowStockDetailsModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [stockDetails, setStockDetails] = useState<any>(null);
  const [loadingStockDetails, setLoadingStockDetails] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  // File input ref for Excel import
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Export options state
  const [exportOptions, setExportOptions] = useState({
    exportType: 'all', // 'all' or 'date'
    startDate: '',
    endDate: ''
  });

  // Display options state
  const [showAllProducts, setShowAllProducts] = useState(false);

  // Product batches state
  const [productBatches, setProductBatches] = useState<any[]>([]);

  // Form state for add/edit product
  const [formData, setFormData] = useState({
    productCode: '',
    productName: '',
    description: '',
    categoryId: '',
    unitPrice: 0,
    price: 0,
    unit: 'kg',
    minStockLevel: 0,
    maxStockLevel: 1000,
    companyId: '',
    supplierId: '',
    status: 'Active',
    productionDate: '',
    expiryDate: '',
    batchNumber: ''
  });

  // Load data on component mount
  useEffect(() => {
    loadProducts();
    loadCategories();
    loadCompanies();
    loadSuppliers();
    loadProductBatches();
  }, []);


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
      if (categoryFilter !== 'all' && product.categoryId?.toString() !== categoryFilter) {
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

  // Load products from API
  const loadProducts = async (page = currentPage, forcePageSize?: number) => {
      try {
        setIsLoading(true);
      const pageSize = forcePageSize !== undefined ? forcePageSize : (showAllProducts ? 1000 : 10);
      const response = await apiService.get(`/products?page=${page}&pageSize=${pageSize}`) as any;
      setProducts(response.products);
      setFilteredProducts(response.products);
      setCurrentPage(response.pagination.currentPage);
      setTotalPages(response.pagination.totalPages);
      setHasNextPage(response.pagination.hasNextPage);
      setHasPreviousPage(response.pagination.hasPreviousPage);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Lỗi khi tải danh sách sản phẩm');
    } finally {
        setIsLoading(false);
      }
    };

  // Load categories from API
  const loadCategories = async () => {
    try {
      const response = await apiService.get('/categories') as any;
      setCategories(response.categories || response || []);
    } catch (error) {
      console.error('Error loading categories:', error);
      setCategories([]);
    }
  };

  // Load companies from API
  const loadCompanies = async () => {
    try {
      const response = await apiService.get('/companies') as any;
      console.log('Companies response:', response);
      setCompanies(response.data || response.companies || response || []);
    } catch (error) {
      console.error('Error loading companies:', error);
      setCompanies([]);
    }
  };

  // Load suppliers from API
  const loadSuppliers = async () => {
    try {
      const response = await apiService.get('/suppliers') as any;
      setSuppliers(response.suppliers || response || []);
    } catch (error) {
      console.error('Error loading suppliers:', error);
      setSuppliers([]);
    }
  };

  // Load product batches from API
  const loadProductBatches = async () => {
    try {
      const response = await apiService.get('/productbatches?page=1&pageSize=1000') as any;
      console.log('Product batches response:', response);
      setProductBatches(response.data || response.batches || response || []);
    } catch (error) {
      console.error('Error loading product batches:', error);
      setProductBatches([]);
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    loadProducts();
    loadProductBatches();
    toast.success('Đã tải lại dữ liệu sản phẩm thành công');
  };

  // Force refresh with cache busting
  const handleForceRefresh = async () => {
    try {
      setIsLoading(true);
      // Add timestamp to bust cache
      const timestamp = new Date().getTime();
      const response = await apiService.get(`/products?page=1&pageSize=100&_t=${timestamp}`) as any;
      
      if (response && response.products) {
        setProducts(response.products || []);
        toast.success('Đã tải lại tồn kho thành công');
      } else {
        toast.error('Lỗi khi tải dữ liệu');
      }
    } catch (error) {
      console.error('Error force refreshing products:', error);
      toast.error('Lỗi khi tải dữ liệu');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate export prices
  const handleCalculateExportPrices = async () => {
    try {
      setIsLoading(true);
      // Get all products to calculate export prices
      const allProducts = await apiService.get('/products?page=1&pageSize=1000') as any;
      const products = allProducts.products || [];
      
      const requestData = {
        Products: Array.isArray(products) ? products.map((product: any) => ({
          ProductId: product.id,
          Quantity: 1 // Default quantity for calculation
        })) : []
      };
      
      const response = await apiService.post('/products/calculate-export-prices', requestData) as any;
      
      if (response && response.totalProducts) {
        toast.success(`Đã tính giá xuất kho cho ${response.totalProducts} sản phẩm`);
        
        // Refresh products list to show updated prices
        await loadProducts();
      } else {
        toast.error(response?.message || 'Lỗi khi tính giá xuất kho');
      }
    } catch (error) {
      console.error('Error calculating export prices:', error);
      toast.error('Lỗi khi tính giá xuất kho');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle view stock details
  const handleViewStockDetails = async (product: Product) => {
    try {
      setSelectedProduct(product);
      setShowStockDetailsModal(true);
      setLoadingStockDetails(true);
      
      // Fetch stock details from API
      const response = await apiService.get(`/products/${product.id}/stock-details`) as any;
      
      if (response && response.currentStock !== undefined) {
        setStockDetails(response);
      } else {
        toast.error('Lỗi khi tải chi tiết tồn kho');
      }
    } catch (error) {
      console.error('Error loading stock details:', error);
      toast.error('Lỗi khi tải chi tiết tồn kho');
    } finally {
      setLoadingStockDetails(false);
    }
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    loadProducts(page);
  };

  // Handle toggle show all products
  const handleToggleShowAll = async () => {
    const newShowAll = !showAllProducts;
    setShowAllProducts(newShowAll);
    setCurrentPage(1); // Reset to first page
    
    // Load products immediately with new settings
    const pageSize = newShowAll ? 1000 : 10;
    await loadProducts(1, pageSize);
    
    // Show success message
    toast.success(newShowAll ? 'Đã chuyển sang chế độ hiển thị tất cả' : 'Đã chuyển sang chế độ phân trang');
  };

  // Handle add product
  const handleAddProduct = () => {
    setFormData({
      productCode: '',
      productName: '',
      description: '',
      categoryId: '',
      unitPrice: 0,
      price: 0,
      unit: 'kg',
      minStockLevel: 0,
      maxStockLevel: 1000,
      companyId: '',
      supplierId: '',
      status: 'Active',
      productionDate: '',
      expiryDate: '',
      batchNumber: ''
    });
    setShowAddProductModal(true);
  };

  // Handle edit product
  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    
    // Format dates for input type="date" (YYYY-MM-DD)
    const formatDateForInput = (dateString?: string) => {
      if (!dateString) return '';
      try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
      } catch {
        return '';
      }
    };
    
    setFormData({
      productCode: product.productCode,
      productName: product.productName,
      description: product.description || '',
      categoryId: product.categoryId?.toString() || '',
      unitPrice: product.unitPrice,
      price: product.price,
      unit: product.unit,
      minStockLevel: product.minStockLevel,
      maxStockLevel: product.maxStockLevel,
      companyId: product.companyId?.toString() || '',
      supplierId: product.supplierId?.toString() || '',
      status: product.status,
      productionDate: formatDateForInput(product.productionDate),
      expiryDate: formatDateForInput(product.expiryDate),
      batchNumber: product.batchNumber || ''
    });
    setShowEditProductModal(true);
  };

  // Handle save product
  const handleSaveProduct = async () => {
    try {
      // Validation
      if (!formData.productCode.trim()) {
        toast.error('Vui lòng nhập mã sản phẩm');
        return;
      }
      if (!formData.productName.trim()) {
        toast.error('Vui lòng nhập tên sản phẩm');
        return;
      }
      if (formData.price <= 0) {
        toast.error('Giá bán phải lớn hơn 0');
        return;
      }
      if (formData.unitPrice <= 0) {
        toast.error('Giá nhập phải lớn hơn 0');
        return;
      }
      if (formData.minStockLevel < 0) {
        toast.error('Tồn kho tối thiểu không được âm');
        return;
      }
      if (formData.maxStockLevel <= formData.minStockLevel) {
        toast.error('Tồn kho tối đa phải lớn hơn tồn kho tối thiểu');
        return;
      }

      const productData = {
        ...formData,
        categoryId: formData.categoryId ? parseInt(formData.categoryId) : null,
        companyId: formData.companyId ? parseInt(formData.companyId) : null,
        supplierId: formData.supplierId ? parseInt(formData.supplierId) : null,
        productionDate: formData.productionDate || null,
        expiryDate: formData.expiryDate || null,
        batchNumber: formData.batchNumber || null,
        isActive: true,
        createdAt: new Date().toISOString()
      };

      if (editingProduct) {
        // Update existing product
        await apiService.put(`/products/${editingProduct.id}`, productData);
      toast.success('Cập nhật sản phẩm thành công');
      } else {
        // Create new product
        await apiService.post('/products', productData);
      toast.success('Thêm sản phẩm thành công');
      }

      setShowAddProductModal(false);
      setShowEditProductModal(false);
      setEditingProduct(null);
      loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error('Lỗi khi lưu sản phẩm');
    }
  };

  // Handle delete product
  const handleDeleteProduct = async (productId: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) {
      try {
        await apiService.delete(`/products/${productId}`);
        toast.success('Xóa sản phẩm thành công');
        loadProducts();
    } catch (error) {
        console.error('Error deleting product:', error);
        toast.error('Lỗi khi xóa sản phẩm');
      }
    }
  };

  // Handle Excel export
  const handleExportExcel = () => {
    setShowExportModal(true);
  };

  // Execute Excel export with options
  const executeExport = async () => {
    try {
      let productsToExport = products;

      // If date range is selected, filter products
      if (exportOptions.exportType === 'date') {
        if (!exportOptions.startDate || !exportOptions.endDate) {
          toast.error('Vui lòng chọn khoảng thời gian');
          return;
        }

        const startDate = new Date(exportOptions.startDate);
        const endDate = new Date(exportOptions.endDate);
        endDate.setHours(23, 59, 59, 999); // End of day

        productsToExport = products.filter(product => {
          const productDate = new Date(product.createdAt);
          return productDate >= startDate && productDate <= endDate;
        });

        if (productsToExport.length === 0) {
          toast.error('Không có sản phẩm nào trong khoảng thời gian đã chọn');
          return;
        }
      }

      // Prepare data for export
      const exportData = Array.isArray(productsToExport) ? productsToExport.map(product => ({
        'Mã sản phẩm': product.productCode,
        'Tên sản phẩm': product.productName,
        'Mô tả': product.description || '',
        'Danh mục': product.categoryName || '',
        'Đơn vị': product.unit,
        'Giá bán': product.price,
        'Giá nhập': product.unitPrice,
        'Tồn kho tối thiểu': product.minStockLevel,
        'Tồn kho tối đa': product.maxStockLevel,
        'Công ty': product.companyName || '',
        'Nhà cung cấp': product.supplierName || '',
        'Ngày sản xuất': product.productionDate ? new Date(product.productionDate).toLocaleDateString('vi-VN') : '',
        'Hạn sử dụng': product.expiryDate ? new Date(product.expiryDate).toLocaleDateString('vi-VN') : '',
        'Mã lô hàng': product.batchNumber || '',
        'Trạng thái': getStatusText(product.status),
        'Ngày tạo': new Date(product.createdAt).toLocaleDateString('vi-VN'),
        'Cập nhật': product.updatedAt ? new Date(product.updatedAt).toLocaleDateString('vi-VN') : ''
      })) : [];

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const colWidths = [
        { wch: 15 }, // Mã sản phẩm
        { wch: 30 }, // Tên sản phẩm
        { wch: 40 }, // Mô tả
        { wch: 20 }, // Danh mục
        { wch: 10 }, // Đơn vị
        { wch: 15 }, // Giá bán
        { wch: 15 }, // Giá nhập
        { wch: 15 }, // Tồn kho tối thiểu
        { wch: 15 }, // Tồn kho tối đa
        { wch: 25 }, // Công ty
        { wch: 25 }, // Nhà cung cấp
        { wch: 15 }, // Ngày sản xuất
        { wch: 15 }, // Hạn sử dụng
        { wch: 15 }, // Mã lô hàng
        { wch: 15 }, // Trạng thái
        { wch: 15 }, // Ngày tạo
        { wch: 15 }  // Cập nhật
      ];
      ws['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(wb, ws, 'Danh sách sản phẩm');

      // Generate filename with current date
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const filename = exportOptions.exportType === 'date' 
        ? `Danh_sach_san_pham_${exportOptions.startDate}_den_${exportOptions.endDate}.xlsx`
        : `Danh_sach_san_pham_tat_ca_${dateStr}.xlsx`;

      // Save file
      XLSX.writeFile(wb, filename);
      toast.success(`Xuất Excel thành công! (${productsToExport.length} sản phẩm)`);
      setShowExportModal(false);
      } catch (error) {
      console.error('Error exporting Excel:', error);
      toast.error('Lỗi khi xuất Excel');
    }
  };

  // Handle Excel import
  const handleImportExcel = () => {
    fileInputRef.current?.click();
  };

  // Download Excel template
  const handleDownloadTemplate = () => {
    try {
      // Create template data
      const templateData = [
        {
          'Mã sản phẩm': 'SP001',
          'Tên sản phẩm': 'Sản phẩm mẫu',
          'Mô tả': 'Mô tả sản phẩm mẫu',
          'Danh mục': 'Phân bón',
          'Đơn vị': 'kg',
          'Giá bán': 100000,
          'Giá nhập': 80000,
          'Tồn kho tối thiểu': 10,
          'Tồn kho tối đa': 1000,
          'Công ty': 'Công ty ABC',
          'Nhà cung cấp': 'Nhà cung cấp XYZ',
          'Ngày sản xuất': '01/01/2025',
          'Hạn sử dụng': '31/12/2025',
          'Mã lô hàng': 'LOT001',
          'Trạng thái': 'Hoạt động'
        }
      ];

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(templateData);

      // Set column widths
      const colWidths = [
        { wch: 15 }, // Mã sản phẩm
        { wch: 30 }, // Tên sản phẩm
        { wch: 40 }, // Mô tả
        { wch: 20 }, // Danh mục
        { wch: 10 }, // Đơn vị
        { wch: 15 }, // Giá bán
        { wch: 15 }, // Giá nhập
        { wch: 15 }, // Tồn kho tối thiểu
        { wch: 15 }, // Tồn kho tối đa
        { wch: 25 }, // Công ty
        { wch: 25 }, // Nhà cung cấp
        { wch: 15 }, // Ngày sản xuất
        { wch: 15 }, // Hạn sử dụng
        { wch: 15 }, // Mã lô hàng
        { wch: 15 }  // Trạng thái
      ];
      ws['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(wb, ws, 'Template');

      // Save template file
      XLSX.writeFile(wb, 'Template_nhap_san_pham.xlsx');
      toast.success('Tải template thành công!');
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Lỗi khi tạo template');
    }
  };

  // Handle file selection for import
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        // Process imported data
        processImportedData(jsonData);
    } catch (error) {
        console.error('Error reading Excel file:', error);
        toast.error('Lỗi khi đọc file Excel');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Process imported data
  const processImportedData = async (data: any[]) => {
    try {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (const row of data) {
        try {
          // Map Excel columns to product data
          const productData = {
            productCode: row['Mã sản phẩm'] || row['Ma san pham'] || '',
            productName: row['Tên sản phẩm'] || row['Ten san pham'] || '',
            description: row['Mô tả'] || row['Mo ta'] || '',
            unit: row['Đơn vị'] || row['Don vi'] || 'kg',
            price: parseFloat(row['Giá bán'] || row['Gia ban'] || '0'),
            unitPrice: parseFloat(row['Giá nhập'] || row['Gia nhap'] || '0'),
            minStockLevel: parseInt(row['Tồn kho tối thiểu'] || row['Ton kho toi thieu'] || '0'),
            maxStockLevel: parseInt(row['Tồn kho tối đa'] || row['Ton kho toi da'] || '1000'),
            status: row['Trạng thái'] || row['Trang thai'] || 'Active',
            isActive: true,
            createdAt: new Date().toISOString()
          };

          // Validate required fields
          if (!productData.productCode || !productData.productName) {
            errors.push(`Dòng ${data.indexOf(row) + 1}: Thiếu mã sản phẩm hoặc tên sản phẩm`);
            errorCount++;
            continue;
          }

          // Create product
          await apiService.post('/products', productData);
          successCount++;
        } catch (error) {
          errors.push(`Dòng ${data.indexOf(row) + 1}: ${error}`);
          errorCount++;
        }
      }

      // Show results
      if (successCount > 0) {
        toast.success(`Nhập thành công ${successCount} sản phẩm`);
        loadProducts();
      }
      
      if (errorCount > 0) {
        toast.error(`Có ${errorCount} lỗi khi nhập dữ liệu`);
        console.error('Import errors:', errors);
      }

    } catch (error) {
      console.error('Error processing imported data:', error);
      toast.error('Lỗi khi xử lý dữ liệu nhập');
    }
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
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Inactive':
        return 'bg-gray-100 text-gray-800';
      case 'Discontinued':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status text
  const getStatusText = (status: string) => {
    switch (status) {
      case 'Active':
        return 'Hoạt động';
      case 'Inactive':
        return 'Không hoạt động';
      case 'Discontinued':
        return 'Ngừng sản xuất';
      default:
        return 'Không xác định';
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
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
            <p className="text-sm text-gray-500">Hoạt động</p>
            <p className="text-2xl font-semibold">
              {products.filter(p => p.status === 'Active').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-yellow-100 rounded-full mr-4">
            <BarChartIcon className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Không hoạt động</p>
            <p className="text-2xl font-semibold">
              {products.filter(p => p.status === 'Inactive').length}
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
          <div className="p-3 bg-red-100 rounded-full mr-4">
            <TagIcon className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Ngừng sản xuất</p>
            <p className="text-2xl font-semibold">
              {products.filter(p => p.status === 'Discontinued').length}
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
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
                className="pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" 
              value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)} 
            />
          </div>
            <div className="flex items-center">
              <FilterIcon className="h-5 w-5 text-gray-400 mr-2" />
          <select
                className="border border-gray-300 rounded-md px-3 py-2" 
            value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
          >
            <option value="all">Tất cả danh mục</option>
                {Array.isArray(categories) && categories.length > 0 && categories.map(category => (
                  <option key={category.id} value={category.id.toString()}>
                    {category.categoryName}
                  </option>
                ))}
          </select>
            </div>
            <div className="flex items-center">
          <select
                className="border border-gray-300 rounded-md px-3 py-2" 
            value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">Tất cả trạng thái</option>
                <option value="Active">Hoạt động</option>
                <option value="Inactive">Không hoạt động</option>
                <option value="Discontinued">Ngừng sản xuất</option>
          </select>
            </div>
          </div>
          <div className="flex gap-2">
            {hasPermission('manage_products') && (
              <button 
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-indigo-700 transition-colors" 
                onClick={handleAddProduct}
              >
                <PlusIcon className="h-5 w-5 mr-1" />
                Thêm sản phẩm
              </button>
            )}
            {hasPermission('export_products') && (
              <button 
                className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-green-700 transition-colors"
                onClick={handleExportExcel}
              >
                <DownloadIcon className="h-5 w-5 mr-1" />
                Xuất Excel
              </button>
            )}
            {hasPermission('import_products') && (
              <>
                <button 
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-blue-700 transition-colors"
                  onClick={handleImportExcel}
                >
                  <UploadIcon className="h-5 w-5 mr-1" />
                  Nhập Excel
                </button>
                <button 
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-purple-700 transition-colors"
                  onClick={handleDownloadTemplate}
                >
                  <DownloadIcon className="h-5 w-5 mr-1" />
                  Tải Template
                </button>
              </>
            )}
            <button 
              className={`px-4 py-2 rounded-lg flex items-center shadow-sm transition-colors ${
                showAllProducts 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={handleToggleShowAll}
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current mr-1"></div>
              ) : (
                <BoxIcon className="h-5 w-5 mr-1" />
              )}
              {showAllProducts ? 'Hiển thị phân trang' : 'Hiển thị tất cả'}
            </button>
            <button 
              className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700 shadow-sm hover:bg-gray-50 transition-colors" 
              onClick={handleRefresh}
            >
              <RefreshCwIcon className="h-5 w-5 mr-1" />
              Làm mới
            </button>
            <button 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-blue-700 transition-colors" 
              onClick={handleForceRefresh}
            >
              <RefreshCwIcon className="h-5 w-5 mr-1" />
              Tải lại tồn kho
            </button>
            <button 
              className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-green-700 transition-colors" 
              onClick={handleCalculateExportPrices}
            >
              <BarChartIcon className="h-5 w-5 mr-1" />
              Tính giá xuất kho
            </button>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-medium">Danh sách sản phẩm</h2>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
            <span className="ml-3 text-gray-500">Đang tải dữ liệu...</span>
          </div>
        ) : (
        <div className="overflow-x-auto">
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
                  Nhà cung cấp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày SX
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hạn SD
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mã lô
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cập nhật
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {Array.isArray(filteredProducts) && filteredProducts.map(product => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.productCode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                      {product.productName}
                      </div>
                      {product.description && (
                        <div className="text-xs text-gray-500">
                          {product.description}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.categoryName || 'Chưa phân loại'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex flex-col">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900">
                            {product.currentStock || 0} {product.unit}
                          </span>
                          <button
                            className="text-blue-600 hover:text-blue-900 bg-blue-50 p-1 rounded"
                            title="Xem chi tiết tồn kho"
                            onClick={() => handleViewStockDetails(product)}
                          >
                            <SearchIcon className="h-4 w-4" />
                          </button>
                        </div>
                        <span className="text-xs text-gray-500">
                          Cảnh báo: {product.minStockLevel} - {product.maxStockLevel}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.supplierName || 'Chưa có'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.productionDate ? new Date(product.productionDate).toLocaleDateString('vi-VN') : 'Chưa có'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.expiryDate ? new Date(product.expiryDate).toLocaleDateString('vi-VN') : 'Chưa có'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.batchNumber || 'Chưa có'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(product.status)}`}>
                        {getStatusText(product.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.updatedAt ? new Date(product.updatedAt).toLocaleDateString('vi-VN') : 
                       product.createdAt ? new Date(product.createdAt).toLocaleDateString('vi-VN') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {hasPermission('edit_products') && (
                          <button
                            className="text-indigo-600 hover:text-indigo-900"
                            onClick={() => handleEditProduct(product)}
                          >
                            <EditIcon className="h-5 w-5" />
                          </button>
                        )}
                        {hasPermission('delete_products') && (
                          <button
                            className="text-red-600 hover:text-red-900"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
            {filteredProducts.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                Không tìm thấy sản phẩm nào phù hợp với điều kiện tìm kiếm
        </div>
            )}
      </div>
        )}
        
        {/* Display info */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              {showAllProducts 
                ? `Hiển thị tất cả ${filteredProducts.length} sản phẩm`
                : `Hiển thị ${filteredProducts.length} / ${products.length} sản phẩm`
              }
            </div>
            {showAllProducts && (
              <div className="text-sm text-indigo-600 font-medium">
                📋 Chế độ hiển thị tất cả
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {(showAddProductModal || showEditProductModal) && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddProductModal(false);
                    setShowEditProductModal(false);
                    setEditingProduct(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mã sản phẩm *
                  </label>
                    <input
                      type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.productCode}
                    onChange={e => setFormData({...formData, productCode: e.target.value})}
                    />
                  </div>
                  <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên sản phẩm *
                  </label>
                    <input
                      type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.productName}
                    onChange={e => setFormData({...formData, productName: e.target.value})}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mô tả
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    />
                  </div>
                  <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Danh mục
                  </label>
                    <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.categoryId}
                    onChange={e => setFormData({...formData, categoryId: e.target.value})}
                  >
                    <option value="">Chọn danh mục</option>
                    {Array.isArray(categories) && categories.length > 0 && categories.map(category => (
                      <option key={category.id} value={category.id.toString()}>
                        {category.categoryName}
                      </option>
                    ))}
                    </select>
                  </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Đơn vị
                  </label>
                    <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.unit}
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                  >
                    <option value="kg">kg</option>
                    <option value="bao">bao</option>
                    <option value="lít">lít</option>
                    <option value="thùng">thùng</option>
                    </select>
                  </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Giá bán (₫) <span className="text-red-500">*</span>
                  </label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                    placeholder="Nhập giá bán"
                      />
                      <p className="text-xs text-gray-500 mt-1">Giá bán cho khách hàng</p>
                    </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Giá nhập (₫) <span className="text-red-500">*</span>
                  </label>
                      <input
                    type="number"
                    min="0"
                    step="1000"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.unitPrice}
                    onChange={e => setFormData({...formData, unitPrice: parseFloat(e.target.value) || 0})}
                    placeholder="Nhập giá nhập"
                      />
                      <p className="text-xs text-gray-500 mt-1">Giá nhập từ nhà cung cấp</p>
                    </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tồn kho hiện tại ({formData.unit})
                  </label>
                      <div className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50 text-gray-600">
                        {editingProduct ? (
                          <span className="text-sm">
                            {editingProduct.currentStock || 0} {formData.unit}
                            <span className="text-xs text-gray-500 ml-2">
                              (Tính từ phiếu nhập/xuất)
                            </span>
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500">
                            Sẽ được tính sau khi có phiếu nhập/xuất
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Tồn kho thực tế dựa trên phiếu nhập/xuất</p>
                    </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cảnh báo tồn kho thấp ({formData.unit}) <span className="text-red-500">*</span>
                  </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.minStockLevel}
                    onChange={e => setFormData({...formData, minStockLevel: parseInt(e.target.value) || 0})}
                    placeholder="Nhập mức cảnh báo tồn kho thấp"
                      />
                      <p className="text-xs text-gray-500 mt-1">Cảnh báo khi tồn kho dưới mức này</p>
                    </div>
                    <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cảnh báo tồn kho cao ({formData.unit}) <span className="text-red-500">*</span>
                  </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.maxStockLevel}
                    onChange={e => setFormData({...formData, maxStockLevel: parseInt(e.target.value) || 0})}
                    placeholder="Nhập mức cảnh báo tồn kho cao"
                      />
                      <p className="text-xs text-gray-500 mt-1">Cảnh báo khi tồn kho vượt mức này</p>
                    </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Công ty
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.companyId}
                    onChange={e => setFormData({...formData, companyId: e.target.value})}
                  >
                    <option value="">Chọn công ty</option>
                    {Array.isArray(companies) && companies.length > 0 && companies.map(company => (
                      <option key={company.id} value={company.id.toString()}>
                        {company.companyName}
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
                    {Array.isArray(suppliers) && suppliers.length > 0 && suppliers.map(supplier => (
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
                    Mã lô hàng
                  </label>
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.batchNumber}
                    onChange={e => setFormData({...formData, batchNumber: e.target.value})}
                  >
                    <option value="">Chọn mã lô hàng</option>
                    {Array.isArray(productBatches) && productBatches.length > 0 ? (
                      productBatches.map((batch: any) => (
                        <option key={batch.id} value={batch.batchNumber}>
                          {batch.batchNumber} - {batch.batchName}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>Đang tải dữ liệu lô hàng...</option>
                    )}
                  </select>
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
                    <option value="Inactive">Không hoạt động</option>
                    <option value="Discontinued">Ngừng sản xuất</option>
                  </select>
                </div>
              </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button
                  onClick={() => {
                    setShowAddProductModal(false);
                    setShowEditProductModal(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Hủy
                  </button>
                  <button
                  onClick={handleSaveProduct}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center"
                  >
                  <SaveIcon className="h-4 w-4 mr-1" />
                  {editingProduct ? 'Cập nhật' : 'Thêm mới'}
                  </button>
                </div>
            </div>
          </div>
        </div>
      )}

      {/* Pagination - only show when not displaying all products */}
      {!showAllProducts && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          hasNextPage={hasNextPage}
          hasPreviousPage={hasPreviousPage}
        />
      )}

      {/* Export Options Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Tùy chọn xuất Excel
                </h3>
                <button
                  onClick={() => setShowExportModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chọn loại xuất
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="exportType"
                        value="all"
                        checked={exportOptions.exportType === 'all'}
                        onChange={(e) => setExportOptions({...exportOptions, exportType: e.target.value})}
                        className="mr-2"
                      />
                      <span>Tất cả sản phẩm ({products.length} sản phẩm)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="exportType"
                        value="date"
                        checked={exportOptions.exportType === 'date'}
                        onChange={(e) => setExportOptions({...exportOptions, exportType: e.target.value})}
                        className="mr-2"
                      />
                      <span>Theo khoảng thời gian</span>
                    </label>
                  </div>
                </div>

                {exportOptions.exportType === 'date' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Từ ngày
                      </label>
                      <input
                        type="date"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={exportOptions.startDate}
                        onChange={(e) => setExportOptions({...exportOptions, startDate: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Đến ngày
                      </label>
                      <input
                        type="date"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={exportOptions.endDate}
                        onChange={(e) => setExportOptions({...exportOptions, endDate: e.target.value})}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  onClick={executeExport}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center"
                >
                  <DownloadIcon className="h-4 w-4 mr-1" />
                  Xuất Excel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden file input for Excel import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />

      {/* Stock Details Modal */}
      {showStockDetailsModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Chi tiết tồn kho - {selectedProduct.productName}
                </h2>
                <button
                  onClick={() => setShowStockDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XIcon className="h-6 w-6" />
                </button>
              </div>

              {loadingStockDetails ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              ) : stockDetails ? (
                <div className="space-y-6">
                  {/* Tổng quan tồn kho */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Tổng quan tồn kho</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-600">
                          {stockDetails.currentStock || 0} {selectedProduct.unit}
                        </div>
                        <div className="text-sm text-gray-500">Tồn kho hiện tại</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {stockDetails.totalImported || 0} {selectedProduct.unit}
                        </div>
                        <div className="text-sm text-gray-500">Tổng nhập</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {stockDetails.totalExported || 0} {selectedProduct.unit}
                        </div>
                        <div className="text-sm text-gray-500">Tổng xuất</div>
                      </div>
                    </div>
                  </div>

                  {/* Chi tiết phiếu nhập và xuất - Layout 2 cột */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Chi tiết phiếu nhập */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3">📥 Chi tiết phiếu nhập</h3>
                      {stockDetails.importOrders && stockDetails.importOrders.length > 0 ? (
                        <div className="space-y-4">
                          {Array.isArray(stockDetails.importOrders) && stockDetails.importOrders.map((order: any, index: number) => (
                            <div key={index} className="bg-white border border-gray-200 rounded-lg p-4">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <h4 className="font-medium text-gray-900">{order.orderCode}</h4>
                                  <p className="text-sm text-gray-500">
                                    {new Date(order.orderDate).toLocaleDateString('vi-VN')}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm font-medium text-gray-900">
                                    {order.quantity} {selectedProduct.unit}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {formatCurrency(order.unitPrice)}
                                  </div>
                                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full mt-1 ${
                                    order.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {order.status === 'Completed' ? 'Hoàn thành' : 'Đang xử lý'}
                                  </span>
                                </div>
                              </div>
                              
                              {/* Vị trí kho cho phiếu nhập này */}
                              {stockDetails.importOrdersWithCells && stockDetails.importOrdersWithCells[index] && 
                               stockDetails.importOrdersWithCells[index].warehouseCells && 
                               stockDetails.importOrdersWithCells[index].warehouseCells.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-gray-100">
                                  <h5 className="text-sm font-medium text-gray-700 mb-2">Vị trí kho:</h5>
                                  <div className="grid grid-cols-1 gap-2">
                                    {Array.isArray(stockDetails.importOrdersWithCells[index]?.warehouseCells) && stockDetails.importOrdersWithCells[index].warehouseCells.map((cell: any, cellIndex: number) => (
                                      <div key={cellIndex} className="bg-gray-50 p-2 rounded text-sm">
                                        <div className="flex justify-between">
                                          <span className="font-medium">{cell.cellName}</span>
                                          <span className="text-gray-600">{cell.quantity} {selectedProduct.unit}</span>
                                        </div>
                                        <div className="text-xs text-gray-500">
                                          {cell.warehouseName} - {cell.location}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                          <div className="text-gray-500">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">Chưa có phiếu nhập</h3>
                            <p className="mt-1 text-sm text-gray-500">
                              Sản phẩm này chưa có phiếu nhập nào được ghi nhận.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Chi tiết phiếu xuất */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3">📤 Chi tiết phiếu xuất</h3>
                      {(stockDetails.exportOrders && stockDetails.exportOrders.length > 0) || (stockDetails.salesOrders && stockDetails.salesOrders.length > 0) ? (
                        <div className="space-y-4">
                          {/* Export Orders (EXP) */}
                          {Array.isArray(stockDetails.exportOrders) && stockDetails.exportOrders.map((order: any, index: number) => (
                            <div key={`exp-${index}`} className="bg-white border border-red-200 rounded-lg p-4">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <h4 className="font-medium text-gray-900">{order.orderCode}</h4>
                                  <p className="text-sm text-gray-500">
                                    {new Date(order.orderDate).toLocaleDateString('vi-VN')}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm font-medium text-red-600">
                                    -{order.quantity} {selectedProduct.unit}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {formatCurrency(order.unitPrice)}
                                  </div>
                                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full mt-1 ${
                                    order.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {order.status === 'Completed' ? 'Hoàn thành' : 'Đang xử lý'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                          
                          {/* Sales Orders */}
                          {Array.isArray(stockDetails.salesOrders) && stockDetails.salesOrders.map((order: any, index: number) => (
                            <div key={`sales-${index}`} className="bg-white border border-orange-200 rounded-lg p-4">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <h4 className="font-medium text-gray-900">{order.orderCode}</h4>
                                  <p className="text-sm text-gray-500">
                                    {new Date(order.orderDate).toLocaleDateString('vi-VN')}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm font-medium text-orange-600">
                                    -{order.quantity} {selectedProduct.unit}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {formatCurrency(order.unitPrice)}
                                  </div>
                                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full mt-1 ${
                                    order.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {order.status === 'Completed' ? 'Hoàn thành' : 'Đang xử lý'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                          <div className="text-gray-500">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">Chưa có phiếu xuất</h3>
                            <p className="mt-1 text-sm text-gray-500">
                              Sản phẩm này chưa có phiếu xuất nào được ghi nhận.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Vị trí kho */}
                  {stockDetails.warehouseCells && stockDetails.warehouseCells.length > 0 && (
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-3">Vị trí kho</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.isArray(stockDetails.warehouseCells) && stockDetails.warehouseCells.map((cell: any, index: number) => (
                          <div key={index} className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-medium text-gray-900">{cell.cellName}</h4>
                              <span className="text-sm text-gray-500">Kho: {cell.warehouseName}</span>
                            </div>
                            <div className="text-sm text-gray-600">
                              <div>Số lượng: <span className="font-medium">{cell.quantity} {selectedProduct.unit}</span></div>
                              <div>Vị trí: {cell.location}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">Không có dữ liệu chi tiết tồn kho</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsWithAPI;