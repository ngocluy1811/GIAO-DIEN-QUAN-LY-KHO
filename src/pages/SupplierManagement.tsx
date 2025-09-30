import React, { useEffect, useState } from 'react';
import { TruckIcon, SearchIcon, PlusIcon, EditIcon, TrashIcon, RefreshCwIcon, SaveIcon, XIcon, PhoneIcon, MailIcon, MapPinIcon, UserIcon, UsersIcon } from 'lucide-react';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { apiService } from '../services/ApiService';
import Pagination from '../components/common/Pagination';
import ConfirmModal from '../components/common/ConfirmModal';
import CreateCustomerForm from '../components/common/CreateCustomerForm';

interface Supplier {
  id: number;
  code: string;
  supplierName: string;
  address?: string;
  phone?: string;
  email?: string;
  contactPerson?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

interface Customer {
  id: number;
  customerCode: string;
  customerName: string;
  address?: string;
  phone?: string;
  email?: string;
  contactPerson?: string;
  taxCode?: string;
  notes?: string;
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

const SupplierManagement: React.FC = () => {
  const { hasPermission } = usePermission();

  // Check if user has permission to access this page
  if (!hasPermission('view_products')) {
    return <Navigate to="/dashboard" replace />;
  }

  const [activeTab, setActiveTab] = useState<'suppliers' | 'customers'>('suppliers');
  
  // Supplier states
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState<Supplier[]>([]);
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [showEditSupplierModal, setShowEditSupplierModal] = useState(false);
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
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  
  // Customer states
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [showEditCustomerModal, setShowEditCustomerModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  // Form state for add/edit supplier
  const [formData, setFormData] = useState({
    supplierName: '',
    address: '',
    phone: '',
    email: '',
    contactPerson: '',
    // Customer fields
    customerCode: '',
    customerName: '',
    taxCode: '',
    notes: '',
    status: 'Active'
  });

  // Load data on component mount
  useEffect(() => {
    loadSuppliers();
    loadCustomers();
  }, []);

  // Filter suppliers based on search query
  useEffect(() => {
    const filtered = suppliers.filter(supplier => {
      if (searchQuery && 
          !supplier.supplierName.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !(supplier.address && supplier.address.toLowerCase().includes(searchQuery.toLowerCase())) &&
          !(supplier.contactPerson && supplier.contactPerson.toLowerCase().includes(searchQuery.toLowerCase())) &&
          !(supplier.phone && supplier.phone.includes(searchQuery))) {
        return false;
      }
      return true;
    });
    setFilteredSuppliers(filtered);
  }, [searchQuery, suppliers]);

  // Filter customers based on search query
  useEffect(() => {
    const filtered = customers.filter(customer => {
      if (searchQuery && 
          !customer.customerName.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !(customer.address && customer.address.toLowerCase().includes(searchQuery.toLowerCase())) &&
          !(customer.contactPerson && customer.contactPerson.toLowerCase().includes(searchQuery.toLowerCase())) &&
          !(customer.phone && customer.phone.includes(searchQuery))) {
        return false;
      }
      return true;
    });
    setFilteredCustomers(filtered);
  }, [searchQuery, customers]);

  // Load suppliers from API with pagination
  const loadSuppliers = async (page = currentPage) => {
    try {
      setIsLoading(true);
      const response = await apiService.get(`/suppliers?page=${page}&pageSize=10`) as any;
      setSuppliers(response.suppliers);
      setFilteredSuppliers(response.suppliers);
      setCurrentPage(response.pagination.currentPage);
      setTotalPages(response.pagination.totalPages);
      setHasNextPage(response.pagination.hasNextPage);
      setHasPreviousPage(response.pagination.hasPreviousPage);
    } catch (error) {
      console.error('Error loading suppliers:', error);
      toast.error('Lỗi khi tải danh sách nhà cung cấp');
    } finally {
      setIsLoading(false);
    }
  };

  // Load customers from API with pagination
  const loadCustomers = async (page = currentPage) => {
    try {
      setIsLoading(true);
      const response = await apiService.get(`/customers?page=${page}&pageSize=10`) as any;
      setCustomers(response.customers);
      setFilteredCustomers(response.customers);
      setCurrentPage(response.pagination.currentPage);
      setTotalPages(response.pagination.totalPages);
      setHasNextPage(response.pagination.hasNextPage);
      setHasPreviousPage(response.pagination.hasPreviousPage);
    } catch (error) {
      console.error('Error loading customers:', error);
      toast.error('Lỗi khi tải danh sách khách hàng');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    if (activeTab === 'suppliers') {
      loadSuppliers();
      toast.success('🔄 Đã tải lại dữ liệu nhà cung cấp thành công!', {
        description: 'Danh sách nhà cung cấp đã được cập nhật mới nhất',
        duration: 3000,
      });
    } else {
      loadCustomers();
      toast.success('🔄 Đã tải lại dữ liệu khách hàng thành công!', {
        description: 'Danh sách khách hàng đã được cập nhật mới nhất',
        duration: 3000,
      });
    }
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (activeTab === 'suppliers') {
      loadSuppliers(page);
    } else {
      loadCustomers(page);
    }
  };

  // Handle add supplier
  const handleAddSupplier = () => {
    setFormData({
      supplierName: '',
      address: '',
      phone: '',
      email: '',
      contactPerson: '',
      customerCode: '',
      customerName: '',
      taxCode: '',
      notes: '',
      status: 'Active'
    });
    setShowAddSupplierModal(true);
  };

  // Handle edit supplier
  const handleEditSupplier = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      supplierName: supplier.supplierName,
      address: supplier.address || '',
      phone: supplier.phone || '',
      email: supplier.email || '',
      contactPerson: supplier.contactPerson || '',
      customerCode: '',
      customerName: '',
      taxCode: '',
      notes: '',
      status: 'Active'
    });
    setShowEditSupplierModal(true);
  };

  // Handle save supplier
  const handleSaveSupplier = async () => {
    try {
      if (editingSupplier) {
        // Update existing supplier
        await apiService.put(`/suppliers/${editingSupplier.id}`, formData);
        toast.success('🏢 Cập nhật nhà cung cấp thành công!', {
          description: 'Thông tin nhà cung cấp đã được cập nhật',
          duration: 4000,
        });
      } else {
        // Create new supplier
        await apiService.post('/suppliers', formData);
        toast.success('🏢 Thêm nhà cung cấp thành công!', {
          description: 'Thông tin nhà cung cấp đã được lưu vào hệ thống',
          duration: 4000,
        });
      }

      setShowAddSupplierModal(false);
      setShowEditSupplierModal(false);
      setEditingSupplier(null);
      loadSuppliers();
    } catch (error) {
      console.error('Error saving supplier:', error);
      toast.error('Lỗi khi lưu nhà cung cấp');
    }
  };

  // Handle delete supplier
  const handleDeleteSupplier = async (supplierId: number) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    showConfirm(
      'Xác nhận xóa nhà cung cấp',
      `Bạn có chắc chắn muốn xóa nhà cung cấp "${supplier?.supplierName || 'này'}"? Hành động này không thể hoàn tác.`,
      async () => {
        try {
          await apiService.delete(`/suppliers/${supplierId}`);
          toast.success('🗑️ Xóa nhà cung cấp thành công!', {
            description: 'Nhà cung cấp đã được xóa khỏi hệ thống',
            duration: 4000,
          });
          loadSuppliers();
        } catch (error) {
          console.error('Error deleting supplier:', error);
          toast.error('Lỗi khi xóa nhà cung cấp');
        }
      }
    );
  };

  // Customer handlers
  const handleAddCustomer = () => {
    setFormData({
      supplierName: '',
      address: '',
      phone: '',
      email: '',
      contactPerson: '',
      customerCode: '',
      customerName: '',
      taxCode: '',
      notes: '',
      status: 'Active'
    });
    setShowAddCustomerModal(true);
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      supplierName: '',
      address: customer.address || '',
      phone: customer.phone || '',
      email: customer.email || '',
      contactPerson: customer.contactPerson || '',
      customerCode: customer.customerCode,
      customerName: customer.customerName,
      taxCode: customer.taxCode || '',
      notes: customer.notes || '',
      status: customer.status
    });
    setShowEditCustomerModal(true);
  };

  const handleSaveCustomer = async () => {
    try {
      if (editingCustomer) {
        // Update existing customer
        await apiService.put(`/customers/${editingCustomer.id}`, formData);
        toast.success('👥 Cập nhật khách hàng thành công!', {
          description: 'Thông tin khách hàng đã được cập nhật',
          duration: 4000,
        });
      } else {
        // Create new customer
        await apiService.post('/customers', formData);
        toast.success('👥 Thêm khách hàng thành công!', {
          description: 'Thông tin khách hàng đã được lưu vào hệ thống',
          duration: 4000,
        });
      }

      setShowAddCustomerModal(false);
      setShowEditCustomerModal(false);
      setEditingCustomer(null);
      loadCustomers();
    } catch (error) {
      console.error('Error saving customer:', error);
      toast.error('Lỗi khi lưu khách hàng');
    }
  };

  const handleDeleteCustomer = async (customerId: number) => {
    const customer = customers.find(c => c.id === customerId);
    showConfirm(
      'Xác nhận xóa khách hàng',
      `Bạn có chắc chắn muốn xóa khách hàng "${customer?.customerName || 'này'}"? Hành động này không thể hoàn tác.`,
      async () => {
        try {
          await apiService.delete(`/customers/${customerId}`);
          toast.success('🗑️ Xóa khách hàng thành công!', {
            description: 'Khách hàng đã được xóa khỏi hệ thống',
            duration: 4000,
          });
          loadCustomers();
        } catch (error) {
          console.error('Error deleting customer:', error);
          toast.error('Lỗi khi xóa khách hàng');
        }
      }
    );
  };

  const handleCustomerCreated = (customer: Customer) => {
    setCustomers(prev => [...prev, customer]);
    setShowAddCustomerModal(false);
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
        <TruckIcon className="h-6 w-6 mr-2 text-indigo-600" />
        Quản lý đối tác
      </h1>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('suppliers')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'suppliers'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <TruckIcon className="h-5 w-5 inline mr-2" />
              Nhà cung cấp
            </button>
            <button
              onClick={() => setActiveTab('customers')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'customers'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <UsersIcon className="h-5 w-5 inline mr-2" />
              Khách hàng
            </button>
          </nav>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {activeTab === 'suppliers' ? (
          <>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
              <div className="p-3 bg-blue-100 rounded-full mr-4">
                <TruckIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tổng nhà cung cấp</p>
                <p className="text-2xl font-semibold">{suppliers.length}</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
              <div className="p-3 bg-green-100 rounded-full mr-4">
                <TruckIcon className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Đang hoạt động</p>
                <p className="text-2xl font-semibold">
                  {suppliers.filter(s => s.isActive).length}
                </p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
              <div className="p-3 bg-gray-100 rounded-full mr-4">
                <TruckIcon className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Không hoạt động</p>
                <p className="text-2xl font-semibold">
                  {suppliers.filter(s => !s.isActive).length}
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
              <div className="p-3 bg-blue-100 rounded-full mr-4">
                <UsersIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Tổng khách hàng</p>
                <p className="text-2xl font-semibold">{customers.length}</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
              <div className="p-3 bg-green-100 rounded-full mr-4">
                <UsersIcon className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Đang hoạt động</p>
                <p className="text-2xl font-semibold">
                  {customers.filter(c => c.isActive).length}
                </p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center">
              <div className="p-3 bg-gray-100 rounded-full mr-4">
                <UsersIcon className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Không hoạt động</p>
                <p className="text-2xl font-semibold">
                  {customers.filter(c => !c.isActive).length}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Filters and Actions */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input 
                type="text" 
                placeholder={activeTab === 'suppliers' ? 'Tìm kiếm nhà cung cấp...' : 'Tìm kiếm khách hàng...'} 
                className="pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" 
                value={searchQuery} 
                onChange={e => setSearchQuery(e.target.value)} 
              />
            </div>
          </div>
          <div className="flex gap-2">
            {hasPermission('manage_products') && (
              <button 
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-indigo-700 transition-colors" 
                onClick={activeTab === 'suppliers' ? handleAddSupplier : handleAddCustomer}
              >
                <PlusIcon className="h-5 w-5 mr-1" />
                {activeTab === 'suppliers' ? 'Thêm nhà cung cấp' : 'Thêm khách hàng'}
              </button>
            )}
            <button 
              className="bg-white border border-gray-300 px-4 py-2 rounded-lg flex items-center text-gray-700 shadow-sm hover:bg-gray-50 transition-colors" 
              onClick={handleRefresh}
            >
              <RefreshCwIcon className="h-5 w-5 mr-1" />
              Làm mới
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-medium">
            {activeTab === 'suppliers' ? 'Danh sách nhà cung cấp' : 'Danh sách khách hàng'}
          </h2>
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
                    {activeTab === 'suppliers' ? 'Mã nhà cung cấp' : 'Mã khách hàng'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {activeTab === 'suppliers' ? 'Tên nhà cung cấp' : 'Tên khách hàng'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thông tin liên hệ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Địa chỉ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày tạo
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {activeTab === 'suppliers' ? (
                  filteredSuppliers.map(supplier => (
                  <tr key={supplier.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {supplier.code}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {supplier.supplierName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        {supplier.contactPerson && (
                          <div className="flex items-center text-sm text-gray-600">
                            <UserIcon className="h-4 w-4 mr-2 text-gray-400" />
                            {supplier.contactPerson}
                          </div>
                        )}
                        {supplier.phone && (
                          <div className="flex items-center text-sm text-gray-600">
                            <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                            {supplier.phone}
                          </div>
                        )}
                        {supplier.email && (
                          <div className="flex items-center text-sm text-gray-600">
                            <MailIcon className="h-4 w-4 mr-2 text-gray-400" />
                            {supplier.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {supplier.address ? (
                        <div className="flex items-center">
                          <MapPinIcon className="h-4 w-4 mr-2 text-gray-400" />
                          {supplier.address}
                        </div>
                      ) : (
                        'Không có địa chỉ'
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        supplier.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {supplier.isActive ? 'Hoạt động' : 'Không hoạt động'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(supplier.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {hasPermission('edit_products') && (
                          <button 
                            className="text-indigo-600 hover:text-indigo-900"
                            onClick={() => handleEditSupplier(supplier)}
                          >
                            <EditIcon className="h-5 w-5" />
                          </button>
                        )}
                        {hasPermission('delete_products') && (
                          <button 
                            className="text-red-600 hover:text-red-900"
                            onClick={() => handleDeleteSupplier(supplier.id)}
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  ))
                ) : (
                  filteredCustomers.map(customer => (
                    <tr key={customer.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">
                          {customer.customerCode}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">
                          {customer.customerName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          {customer.contactPerson && (
                            <div className="flex items-center text-sm text-gray-600">
                              <UserIcon className="h-4 w-4 mr-2 text-gray-400" />
                              {customer.contactPerson}
                            </div>
                          )}
                          {customer.phone && (
                            <div className="flex items-center text-sm text-gray-600">
                              <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                              {customer.phone}
                            </div>
                          )}
                          {customer.email && (
                            <div className="flex items-center text-sm text-gray-600">
                              <MailIcon className="h-4 w-4 mr-2 text-gray-400" />
                              {customer.email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {customer.address ? (
                          <div className="flex items-center">
                            <MapPinIcon className="h-4 w-4 mr-2 text-gray-400" />
                            {customer.address}
                          </div>
                        ) : (
                          'Không có địa chỉ'
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          customer.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {customer.isActive ? 'Hoạt động' : 'Không hoạt động'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(customer.createdAt).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          {hasPermission('edit_products') && (
                            <button 
                              className="text-indigo-600 hover:text-indigo-900"
                              onClick={() => handleEditCustomer(customer)}
                            >
                              <EditIcon className="h-5 w-5" />
                            </button>
                          )}
                          {hasPermission('delete_products') && (
                            <button 
                              className="text-red-600 hover:text-red-900"
                              onClick={() => handleDeleteCustomer(customer.id)}
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {activeTab === 'suppliers' ? (
              filteredSuppliers.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Không tìm thấy nhà cung cấp nào phù hợp với điều kiện tìm kiếm
                </div>
              )
            ) : (
              filteredCustomers.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Không tìm thấy khách hàng nào phù hợp với điều kiện tìm kiếm
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Supplier Modal */}
      {(showAddSupplierModal || showEditSupplierModal) && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-2/3 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingSupplier ? 'Chỉnh sửa nhà cung cấp' : 'Thêm nhà cung cấp mới'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddSupplierModal(false);
                    setShowEditSupplierModal(false);
                    setEditingSupplier(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tên nhà cung cấp *
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.supplierName}
                    onChange={e => setFormData({...formData, supplierName: e.target.value})}
                    placeholder="Nhập tên nhà cung cấp"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Người liên hệ
                  </label>
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.contactPerson}
                    onChange={e => setFormData({...formData, contactPerson: e.target.value})}
                    placeholder="Nhập tên người liên hệ"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder="Nhập số điện thoại"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    placeholder="Nhập email"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Địa chỉ
                  </label>
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    placeholder="Nhập địa chỉ"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddSupplierModal(false);
                    setShowEditSupplierModal(false);
                    setEditingSupplier(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveSupplier}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center"
                >
                  <SaveIcon className="h-4 w-4 mr-1" />
                  {editingSupplier ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Customer Modal */}
      {(showAddCustomerModal || showEditCustomerModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingCustomer ? 'Chỉnh sửa khách hàng' : 'Thêm khách hàng mới'}
              </h2>
              <button
                onClick={() => {
                  setShowAddCustomerModal(false);
                  setShowEditCustomerModal(false);
                  setEditingCustomer(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mã khách hàng *
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={formData.customerCode || ''}
                  onChange={e => setFormData({...formData, customerCode: e.target.value})}
                  placeholder="Nhập mã khách hàng"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên khách hàng *
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={formData.customerName || ''}
                  onChange={e => setFormData({...formData, customerName: e.target.value})}
                  placeholder="Nhập tên khách hàng"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Người liên hệ
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={formData.contactPerson || ''}
                  onChange={e => setFormData({...formData, contactPerson: e.target.value})}
                  placeholder="Nhập tên người liên hệ"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={formData.phone || ''}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  placeholder="Nhập số điện thoại"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={formData.email || ''}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  placeholder="Nhập email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mã số thuế
                </label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={formData.taxCode || ''}
                  onChange={e => setFormData({...formData, taxCode: e.target.value})}
                  placeholder="Nhập mã số thuế"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Địa chỉ
                </label>
                <textarea
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={3}
                  value={formData.address || ''}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  placeholder="Nhập địa chỉ"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ghi chú
                </label>
                <textarea
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={3}
                  value={formData.notes || ''}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  placeholder="Nhập ghi chú"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddCustomerModal(false);
                  setShowEditCustomerModal(false);
                  setEditingCustomer(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveCustomer}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center"
              >
                <SaveIcon className="h-4 w-4 mr-1" />
                {editingCustomer ? 'Cập nhật' : 'Thêm mới'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Customer Form Modal */}
      {showAddCustomerModal && (
        <CreateCustomerForm
          onClose={() => setShowAddCustomerModal(false)}
          onSuccess={handleCustomerCreated}
        />
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        hasNextPage={hasNextPage}
        hasPreviousPage={hasPreviousPage}
      />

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

export default SupplierManagement;
