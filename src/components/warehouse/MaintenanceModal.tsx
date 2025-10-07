import React, { useState, useEffect } from 'react';
import { XIcon, WrenchIcon, CheckIcon, AlertCircleIcon } from 'lucide-react';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';
import { useUser } from '../../context/UserContext';
type MaintenanceModalProps = {
  onClose: () => void;
  warehouse: string;
  warehouseId?: number;
  warehouseCellId?: number;
};
const MaintenanceModal: React.FC<MaintenanceModalProps> = ({
  onClose,
  warehouse,
  warehouseId,
  warehouseCellId
}) => {
  const { currentUser } = useUser();
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    maintenanceType: '',
    priority: 'medium',
    assignedTo: '',
    scheduledDate: '',
    estimatedDuration: '',
    description: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  // Load employees on component mount
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setLoadingEmployees(true);
        const response = await apiService.get('/maintenance/employees') as any;
        if (response.success) {
          setEmployees(response.data);
        }
      } catch (error) {
        console.error('Error loading employees:', error);
        toast.error('❌ Lỗi khi tải danh sách nhân viên', {
          description: 'Vui lòng thử lại sau',
          duration: 4000,
        });
      } finally {
        setLoadingEmployees(false);
      }
    };

    loadEmployees();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const {
      name,
      value
    } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const requestData = {
        title: formData.title || `Bảo trì ${formData.location}`,
        description: formData.description,
        location: formData.location,
        maintenanceType: formData.maintenanceType,
        priority: formData.priority,
        assignedTo: formData.assignedTo,
        scheduledDate: new Date(formData.scheduledDate).toISOString(),
        estimatedDuration: formData.estimatedDuration,
        notes: formData.notes,
        warehouseId: warehouseId || 1, // Default warehouse ID
        warehouseCellId: warehouseCellId,
        createdBy: formData.assignedTo || currentUser?.username || 'System'
      };

      await apiService.post('/maintenance', requestData);
      
      setIsSubmitting(false);
      setSubmitSuccess(true);
      toast.success('🔧 Tạo yêu cầu bảo trì thành công!', {
        description: 'Yêu cầu bảo trì đã được gửi đến bộ phận kỹ thuật',
        duration: 4000,
      });
      
      // Close modal after showing success message
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Error creating maintenance request:', error);
      setIsSubmitting(false);
      toast.error('❌ Lỗi khi tạo yêu cầu bảo trì', {
        description: 'Vui lòng thử lại sau',
        duration: 4000,
      });
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto py-8">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
        {/* Header */}
        <div className="bg-amber-500 p-4 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-white p-2 rounded-full mr-3">
              <WrenchIcon className="h-5 w-5 text-amber-500" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              Yêu Cầu Bảo Trì Kho
            </h2>
          </div>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          {submitSuccess ? <div className="text-center py-8">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                <CheckIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="mt-3 text-lg font-medium text-gray-900">
                Yêu cầu bảo trì đã được tạo!
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Yêu cầu bảo trì đã được gửi đến bộ phận kỹ thuật.
              </p>
            </div> : <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mb-4">
                  <p className="text-sm text-amber-800">
                    Đang tạo yêu cầu bảo trì cho kho:{' '}
                    <span className="font-semibold">{warehouse}</span>
                  </p>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tiêu đề yêu cầu bảo trì <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" 
                  name="title" 
                  value={formData.title} 
                  onChange={handleChange} 
                  placeholder="VD: Bảo trì hệ thống thông gió kho A" 
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vị trí cần bảo trì <span className="text-red-500">*</span>
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" name="location" value={formData.location} onChange={handleChange} required>
                    <option value="">Chọn vị trí</option>
                    <option value="A001">A001</option>
                    <option value="A002">A002</option>
                    <option value="A003">A003</option>
                    <option value="A004">A004</option>
                    <option value="all">Toàn bộ kho</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Loại bảo trì <span className="text-red-500">*</span>
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" name="maintenanceType" value={formData.maintenanceType} onChange={handleChange} required>
                    <option value="">Chọn loại bảo trì</option>
                    <option value="regular">Bảo trì định kỳ</option>
                    <option value="repair">Sửa chữa thiết bị</option>
                    <option value="inspection">Kiểm tra an toàn</option>
                    <option value="cleaning">Vệ sinh kho</option>
                    <option value="upgrade">Nâng cấp hệ thống</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mức độ ưu tiên
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" name="priority" value={formData.priority} onChange={handleChange}>
                    <option value="low">Thấp</option>
                    <option value="medium">Trung bình</option>
                    <option value="high">Cao</option>
                    <option value="urgent">Khẩn cấp</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ngày thực hiện <span className="text-red-500">*</span>
                  </label>
                  <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" name="scheduledDate" value={formData.scheduledDate} onChange={handleChange} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Thời gian dự kiến
                  </label>
                  <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" name="estimatedDuration" value={formData.estimatedDuration} onChange={handleChange} placeholder="VD: 2 giờ, 1 ngày..." />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nhân viên phụ trách <span className="text-red-500">*</span>
                </label>
                <select 
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" 
                  name="assignedTo" 
                  value={formData.assignedTo} 
                  onChange={handleChange} 
                  required
                  disabled={loadingEmployees}
                >
                  <option value="">
                    {loadingEmployees ? 'Đang tải danh sách nhân viên...' : 'Chọn nhân viên'}
                  </option>
                  {employees.map(employee => (
                    <option key={employee.id} value={employee.username}>
                      {employee.fullName || employee.username} ({employee.username})
                    </option>
                  ))}
                </select>
                {loadingEmployees && (
                  <p className="text-sm text-gray-500 mt-1">Đang tải danh sách nhân viên...</p>
                )}
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô tả công việc <span className="text-red-500">*</span>
                </label>
                <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" name="description" value={formData.description} onChange={handleChange} rows={3} placeholder="Mô tả chi tiết công việc bảo trì cần thực hiện..." required></textarea>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-md p-3 mb-4 flex items-start">
                <div className="bg-orange-100 p-1 rounded-full mr-2 mt-0.5">
                  <AlertCircleIcon className="h-4 w-4 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-orange-800 mb-1">
                    Lưu ý quan trọng:
                  </h3>
                  <p className="text-xs text-orange-700">
                    Việc bảo trì có thể ảnh hưởng đến hoạt động xuất nhập kho.
                    Vui lòng lên kế hoạch phù hợp và thông báo cho các bộ phận
                    liên quan trước khi thực hiện.
                  </p>
                </div>
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="flex-1 bg-amber-500 text-white py-2 px-4 rounded-md hover:bg-amber-600 transition-colors flex items-center justify-center" disabled={isSubmitting}>
                  {isSubmitting ? <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Đang xử lý...
                    </> : <>
                      <CheckIcon className="h-4 w-4 mr-2" />
                      Tạo yêu cầu bảo trì
                    </>}
                </button>
                <button type="button" onClick={onClose} className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors" disabled={isSubmitting}>
                  Hủy bỏ
                </button>
              </div>
            </form>}
        </div>
      </div>
    </div>;
};
export default MaintenanceModal;