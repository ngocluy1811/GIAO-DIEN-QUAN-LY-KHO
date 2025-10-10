import React, { useEffect, useState } from 'react';
import { PlusIcon, EditIcon, TrashIcon, Search, Building2Icon, XIcon, AlertCircleIcon } from 'lucide-react';
import { useNotification } from '../modals/NotificationSystem';
import { toast } from 'sonner';
import { companyService, Company, CreateCompanyRequest, UpdateCompanyRequest } from '../../services/CompanyService';
import CompanyFormModal from './CompanyFormModal';

const CompanyManagement: React.FC = () => {
  const { showNotification } = useNotification();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteCompanyModal, setShowDeleteCompanyModal] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<number | null>(null);
  const [showCompanyFormModal, setShowCompanyFormModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  // Load companies from API
  const loadCompanies = async () => {
    try {
      setLoading(true);
      const companiesData = await companyService.getCompanies();
      // Ensure companiesData is always an array
      const safeCompanies = Array.isArray(companiesData) ? companiesData : [];
      setCompanies(safeCompanies);
      console.log('Loaded companies:', safeCompanies);
    } catch (error) {
      console.error('Error loading companies:', error);
      setCompanies([]); // Set empty array on error
      showNotification({
        message: 'Không thể tải danh sách công ty',
        type: 'error',
        duration: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  // Load companies on component mount
  useEffect(() => {
    loadCompanies();
  }, []);

  // Filter companies based on search query
  const safeCompanies = Array.isArray(companies) ? companies : [];
  const filteredCompanies = safeCompanies.filter(company =>
    searchQuery === '' ||
    (company.companyName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (company.code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (company.address || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteCompany = async () => {
    if (companyToDelete !== null) {
      try {
        await companyService.deleteCompany(companyToDelete);
        await loadCompanies();
        toast.success('Đã xóa công ty thành công');
        showNotification({
          message: 'Đã xóa công ty thành công',
          type: 'success',
          duration: 3000
        });
      } catch (error) {
        console.error('Lỗi khi xóa công ty:', error);
        toast.error(`Có lỗi xảy ra khi xóa công ty: ${error}`);
        showNotification({
          message: `Có lỗi xảy ra khi xóa công ty: ${error}`,
          type: 'error',
          duration: 5000
        });
      }
      setShowDeleteCompanyModal(false);
      setCompanyToDelete(null);
    }
  };

  const confirmDeleteCompany = (companyId: number) => {
    setCompanyToDelete(companyId);
    setShowDeleteCompanyModal(true);
  };


  // Handle company form submission
  const handleCompanyFormSubmit = async (companyData: CreateCompanyRequest | UpdateCompanyRequest) => {
    try {
      if (editingCompany) {
        // Update existing company
        await companyService.updateCompany(editingCompany.id, companyData as UpdateCompanyRequest);
        toast.success('Đã cập nhật công ty thành công');
        showNotification({
          message: 'Đã cập nhật công ty thành công',
          type: 'success',
          duration: 3000
        });
      } else {
        // Create new company
        await companyService.createCompany(companyData as CreateCompanyRequest);
        toast.success('Đã thêm công ty mới thành công');
        showNotification({
          message: 'Đã thêm công ty mới thành công',
          type: 'success',
          duration: 3000
        });
      }
      
      await loadCompanies();
      setShowCompanyFormModal(false);
      setEditingCompany(null);
    } catch (error) {
      console.error('Lỗi khi xử lý công ty:', error);
      toast.error(`Có lỗi xảy ra: ${error}`);
      showNotification({
        message: `Có lỗi xảy ra: ${error}`,
        type: 'error',
        duration: 5000
      });
    }
  };

  // Handle edit company
  const handleEditCompany = (company: Company) => {
    setEditingCompany(company);
    setShowCompanyFormModal(true);
  };

  // Handle add new company
  const handleAddCompany = () => {
    setEditingCompany(null);
    setShowCompanyFormModal(true);
  };

  // Handle close form modal
  const handleCloseFormModal = () => {
    setShowCompanyFormModal(false);
    setEditingCompany(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Quản lý công ty</h2>
          <p className="text-gray-600">Quản lý các công ty trong hệ thống</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleAddCompany}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            <span>Thêm công ty</span>
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center space-x-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm công ty..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Company Table */}
      <div className="overflow-x-auto bg-white rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Công ty
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Mã công ty
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Địa chỉ
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Điện thoại
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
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
            {loading ? (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                  Đang tải công ty...
                </td>
              </tr>
            ) : filteredCompanies.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                  Không tìm thấy công ty nào
                </td>
              </tr>
            ) : (
              filteredCompanies.map(company => (
                <tr key={company.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Building2Icon className="h-5 w-5 text-gray-500 mr-3" />
                      <div className="text-sm font-medium text-gray-900">
                        {company.companyName}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {company.code}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {company.address}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {company.phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {company.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        (company.isActive === true || company.isActive === undefined) && 
                        (company.status === 'Active' || company.status === null || company.status === undefined)
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {(company.isActive === true || company.isActive === undefined) && 
                       (company.status === 'Active' || company.status === null || company.status === undefined) 
                        ? 'Hoạt động' : 'Không hoạt động'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => handleEditCompany(company)}
                        className="text-blue-600 hover:text-blue-900 px-2 py-1 rounded hover:bg-blue-50"
                      >
                        <EditIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => confirmDeleteCompany(company.id)}
                        className="text-red-600 hover:text-red-900 px-2 py-1 rounded hover:bg-red-50"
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

      {/* Pagination */}
      <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-gray-700">
          Hiển thị <span className="font-medium">{filteredCompanies.length}</span>{' '}
          trong số <span className="font-medium">{safeCompanies.length}</span> công ty
        </div>
        {loading && (
          <div className="text-sm text-gray-500">
            Đang tải...
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteCompanyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-red-600 text-white p-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-lg font-semibold">Xác nhận xóa công ty</h2>
              <button onClick={() => setShowDeleteCompanyModal(false)} className="text-white hover:text-gray-200">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center space-x-4">
                <AlertCircleIcon className="h-6 w-6 text-red-500" />
                <p className="text-gray-700">
                  Bạn có chắc chắn muốn xóa công ty này không? Hành động này không thể hoàn tác.
                </p>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteCompanyModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleDeleteCompany}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Xác nhận xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Company Form Modal */}
      <CompanyFormModal
        isOpen={showCompanyFormModal}
        onClose={handleCloseFormModal}
        onSubmit={handleCompanyFormSubmit}
        company={editingCompany}
        isEditing={!!editingCompany}
      />
    </div>
  );
};

export default CompanyManagement;
