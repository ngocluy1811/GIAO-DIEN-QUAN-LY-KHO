import React, { useEffect, useState } from 'react';
import { PlusIcon, EditIcon, TrashIcon, Search, Building2Icon, XIcon, AlertCircleIcon } from 'lucide-react';
import { useNotification } from '../modals/NotificationSystem';
import { toast } from 'sonner';
import { departmentService, Department } from '../../services/DepartmentService';
import DepartmentFormModal from './DepartmentFormModal';

const DepartmentManagement: React.FC = () => {
  const { showNotification } = useNotification();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteDepartmentModal, setShowDeleteDepartmentModal] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState<number | null>(null);

  // Load departments from API
  const loadDepartments = async () => {
    try {
      setLoading(true);
      const departmentsData = await departmentService.getDepartments();
      
      setDepartments(departmentsData);
    } catch (error) {
      console.error('Error loading departments:', error);
      showNotification({
        message: 'Không thể tải danh sách phòng ban',
        type: 'error',
        duration: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  // Load departments on component mount
  useEffect(() => {
    loadDepartments();
  }, []);

  // Filter departments based on search
  const filteredDepartments = departments.filter(department => {
    const matchesSearch = searchQuery === '' || 
      department.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (department.description && department.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSearch;
  });

  const handleAddDepartment = () => {
    setSelectedDepartmentId(null);
    setShowDepartmentModal(true);
  };

  const handleEditDepartment = (departmentId: number) => {
    setSelectedDepartmentId(departmentId);
    setShowDepartmentModal(true);
  };

  const handleDeleteDepartment = async () => {
    if (departmentToDelete !== null) {
      try {
        await departmentService.deleteDepartment(departmentToDelete);
        await loadDepartments();
        toast.success('Đã xóa phòng ban thành công');
        showNotification({
          message: 'Đã xóa phòng ban thành công',
          type: 'success',
          duration: 3000
        });
      } catch (error) {
        console.error('Lỗi khi xóa phòng ban:', error);
        toast.error(`Có lỗi xảy ra khi xóa phòng ban: ${error}`);
        showNotification({
          message: `Có lỗi xảy ra khi xóa phòng ban: ${error}`,
          type: 'error',
          duration: 5000
        });
      }
      setShowDeleteDepartmentModal(false);
      setDepartmentToDelete(null);
    }
  };

  const confirmDeleteDepartment = (departmentId: number) => {
    setDepartmentToDelete(departmentId);
    setShowDeleteDepartmentModal(true);
  };

  // Handle form submission
  const handleDepartmentFormSubmit = async (departmentData: any) => {
    try {
      
      // Validate required fields
      if (!departmentData.name || !departmentData.name.trim()) {
        throw new Error('Tên phòng ban không được để trống');
      }
      
      if (!departmentData.code || !departmentData.code.trim()) {
        throw new Error('Mã phòng ban không được để trống');
      }
      
      if (!departmentData.companyId || departmentData.companyId === 0) {
        throw new Error('Vui lòng chọn công ty');
      }
      
      if (!departmentData.status || !departmentData.status.trim()) {
        throw new Error('Vui lòng chọn trạng thái');
      }
      
      if (selectedDepartmentId === null) {
        // Create new department
        const createData = {
          name: departmentData.name.trim(),
          code: departmentData.code.trim(),
          description: departmentData.description || '',
          companyId: Number(departmentData.companyId),
          status: departmentData.status || 'Active',
          isActive: departmentData.isActive
        };
        const response = await departmentService.createDepartment(createData);
        toast.success(`Đã thêm phòng ban ${departmentData.name} thành công`);
        showNotification({
          message: `Đã thêm phòng ban ${departmentData.name} thành công`,
          type: 'success',
          duration: 3000
        });
      } else {
        // Update existing department
        const updateData = {
          name: departmentData.name.trim(),
          code: departmentData.code.trim(),
          description: departmentData.description || '',
          companyId: Number(departmentData.companyId),
          status: departmentData.status || 'Active',
          isActive: departmentData.isActive
        };
        const response = await departmentService.updateDepartment(selectedDepartmentId, updateData);
        toast.success(`Đã cập nhật phòng ban ${departmentData.name} thành công`);
        showNotification({
          message: `Đã cập nhật phòng ban ${departmentData.name} thành công`,
          type: 'success',
          duration: 3000
        });
      }

      await loadDepartments();
      setShowDepartmentModal(false);
    } catch (error) {
      console.error('Lỗi khi lưu phòng ban:', error);
      toast.error(`Có lỗi xảy ra khi lưu phòng ban: ${error}`);
      showNotification({
        message: `Có lỗi xảy ra khi lưu phòng ban: ${error}`,
        type: 'error',
        duration: 5000
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Quản lý phòng ban</h2>
          <p className="text-gray-600">Quản lý các phòng ban trong công ty</p>
        </div>
        <button
          onClick={handleAddDepartment}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          <span>Thêm phòng ban</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center space-x-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm kiếm phòng ban..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Departments Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phòng ban
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mô tả
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày tạo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span className="ml-2 text-gray-500">Đang tải...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredDepartments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                    Không tìm thấy phòng ban nào
                  </td>
                </tr>
              ) : (
                filteredDepartments.map(department => (
                  <tr key={department.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Building2Icon className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {department.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {department.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {department.description || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        department.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {department.isActive ? 'Hoạt động' : 'Không hoạt động'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(department.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditDepartment(department.id)}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                          title="Chỉnh sửa"
                        >
                          <EditIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => confirmDeleteDepartment(department.id)}
                          className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                          title="Xóa"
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
        <div className="flex items-center justify-between mt-6 px-6 py-3 bg-gray-50">
          <div className="text-sm text-gray-700">
            Hiển thị <span className="font-medium">{filteredDepartments.length}</span>{' '}
            trong số <span className="font-medium">{departments.length}</span> phòng ban
          </div>
        </div>
      </div>

      {/* Department Form Modal */}
      {showDepartmentModal && (
        <DepartmentFormModal
          departmentId={selectedDepartmentId}
          onClose={() => setShowDepartmentModal(false)}
          onSubmit={handleDepartmentFormSubmit}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteDepartmentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-red-100 rounded-full">
                  <AlertCircleIcon className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Xác nhận xóa</h3>
                  <p className="text-sm text-gray-500">
                    Bạn có chắc chắn muốn xóa phòng ban này không?
                  </p>
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteDepartmentModal(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleDeleteDepartment}
                  className="flex-1 px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors"
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentManagement;
