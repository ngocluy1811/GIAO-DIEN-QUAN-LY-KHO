import React, { useEffect, useState } from 'react';
import { XIcon, ClipboardIcon, CalendarIcon, UserIcon, ClockIcon, BarChart3Icon, PackageIcon } from 'lucide-react';
interface ProductionOrderModalProps {
  onClose: () => void;
  onSave: (order: any) => void;
  formulas: any[];
  machines: any[];
  order?: any; // Optional order for editing
}
const ProductionOrderModal: React.FC<ProductionOrderModalProps> = ({
  onClose,
  onSave,
  formulas,
  machines,
  order
}) => {
  // Initial form state - either from provided order or default values
  const [formData, setFormData] = useState({
    id: order?.id || `LSX-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000)).padStart(4, '0')}`,
    product: order?.product || (formulas.length > 0 ? formulas[0].name : ''),
    quantity: order?.quantity || '',
    startDate: order?.startDate || new Date().toLocaleDateString('vi-VN'),
    endDate: order?.endDate || '',
    status: order?.status || 'pending',
    priority: order?.priority || 'medium',
    assignedTo: order?.assignedTo || '',
    machine: order?.machine || (machines.length > 0 ? machines[0].name : ''),
    notes: order?.notes || '',
    batchSize: order?.batchSize || '',
    packagingType: order?.packagingType || 'Bao 50kg',
    qualityRequirements: order?.qualityRequirements || 'Tiêu chuẩn',
    requester: order?.requester || ''
  });
  // List of available employees
  const [employees, setEmployees] = useState<string[]>([]);
  // Simulate fetching employees from API
  useEffect(() => {
    // Mock API call to get employees
    setTimeout(() => {
      setEmployees(['Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C', 'Phạm Thị D', 'Hoàng Văn E', 'Đỗ Thị F', 'Vũ Văn G', 'Ngô Thị H']);
    }, 300);
  }, []);
  // Get formula details based on selected product
  const selectedFormula = formulas.find(f => f.name === formData.product) || null;
  // Handle form input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const {
      name,
      value
    } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Calculate expected completion rate based on quantity and formula
    const completionRate = 0;
    // Create production order object
    const newOrder = {
      ...formData,
      completionRate,
      createdAt: new Date().toISOString()
    };
    onSave(newOrder);
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-5xl max-h-[90vh] overflow-y-auto">
        <div className="bg-blue-600 p-4 text-white flex justify-between items-center rounded-t-lg">
          <h2 className="text-lg font-semibold flex items-center">
            <ClipboardIcon className="h-5 w-5 mr-2" />
            {order ? 'Chỉnh sửa lệnh sản xuất' : 'Tạo lệnh sản xuất mới'}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left column */}
            <div className="space-y-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-blue-800 font-medium mb-3 flex items-center">
                  <ClipboardIcon className="h-4 w-4 mr-2" />
                  Thông tin lệnh sản xuất
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mã lệnh sản xuất
                    </label>
                    <input type="text" name="id" value={formData.id} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" readOnly />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sản phẩm
                    </label>
                    <select name="product" value={formData.product} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                      {formulas.map(formula => <option key={formula.id} value={formula.name}>
                          {formula.name}
                        </option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Số lượng
                    </label>
                    <div className="flex">
                      <input type="text" name="quantity" value={formData.quantity} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500" required placeholder="Ví dụ: 2,500" />
                      <span className="inline-flex items-center px-3 py-2 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500">
                        kg
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Loại đóng gói
                    </label>
                    <select name="packagingType" value={formData.packagingType} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="Bao 50kg">Bao 50kg</option>
                      <option value="Bao 25kg">Bao 25kg</option>
                      <option value="Bao 10kg">Bao 10kg</option>
                      <option value="Bao 5kg">Bao 5kg</option>
                      <option value="Đóng gói đặc biệt">
                        Đóng gói đặc biệt
                      </option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="text-green-800 font-medium mb-3 flex items-center">
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  Thời gian và phân công
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày bắt đầu
                    </label>
                    <input type="text" name="startDate" value={formData.startDate} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày kết thúc dự kiến
                    </label>
                    <input type="text" name="endDate" value={formData.endDate} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Người vận hành
                    </label>
                    <select name="assignedTo" value={formData.assignedTo} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" required>
                      <option value="">-- Chọn người vận hành --</option>
                      {employees.map(employee => <option key={employee} value={employee}>
                          {employee}
                        </option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Người yêu cầu
                    </label>
                    <input type="text" name="requester" value={formData.requester} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500" />
                  </div>
                </div>
              </div>
            </div>
            {/* Right column */}
            <div className="space-y-6">
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="text-purple-800 font-medium mb-3 flex items-center">
                  <BarChart3Icon className="h-4 w-4 mr-2" />
                  Thông tin sản xuất
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Máy sản xuất
                    </label>
                    <select name="machine" value={formData.machine} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500" required>
                      {machines.map(machine => <option key={machine.id} value={machine.name}>
                          {machine.name}{' '}
                          {machine.status === 'idle' ? '(Sẵn sàng)' : ''}
                        </option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Kích thước mẻ sản xuất
                    </label>
                    <div className="flex">
                      <input type="text" name="batchSize" value={formData.batchSize} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-purple-500" placeholder="Ví dụ: 500" />
                      <span className="inline-flex items-center px-3 py-2 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500">
                        kg/mẻ
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Độ ưu tiên
                    </label>
                    <select name="priority" value={formData.priority} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500">
                      <option value="low">Thấp</option>
                      <option value="medium">Trung bình</option>
                      <option value="high">Cao</option>
                      <option value="urgent">Khẩn cấp</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Yêu cầu chất lượng
                    </label>
                    <select name="qualityRequirements" value={formData.qualityRequirements} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500">
                      <option value="Tiêu chuẩn">Tiêu chuẩn</option>
                      <option value="Cao cấp">Cao cấp</option>
                      <option value="Xuất khẩu">Xuất khẩu</option>
                      <option value="Đặc biệt">Đặc biệt</option>
                    </select>
                  </div>
                </div>
              </div>
              {selectedFormula && <div className="bg-amber-50 p-4 rounded-lg">
                  <h3 className="text-amber-800 font-medium mb-3 flex items-center">
                    <PackageIcon className="h-4 w-4 mr-2" />
                    Chi tiết công thức
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-amber-200">
                      <thead>
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-medium text-amber-800 uppercase tracking-wider">
                            Nguyên liệu
                          </th>
                          <th className="px-3 py-2 text-right text-xs font-medium text-amber-800 uppercase tracking-wider">
                            %
                          </th>
                          <th className="px-3 py-2 text-right text-xs font-medium text-amber-800 uppercase tracking-wider">
                            Lượng/mẻ
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-amber-100">
                        {selectedFormula.components.map((component: any, index: number) => <tr key={index}>
                              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-700">
                                {component.name}
                              </td>
                              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-700 text-right">
                                {component.percentage}%
                              </td>
                              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-700 text-right">
                                {component.amount}
                              </td>
                            </tr>)}
                      </tbody>
                    </table>
                  </div>
                </div>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ghi chú
                </label>
                <textarea name="notes" value={formData.notes} onChange={handleChange} rows={4} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Nhập các ghi chú bổ sung cho lệnh sản xuất..." />
              </div>
            </div>
          </div>
          <div className="mt-8 flex justify-end space-x-3">
            <button type="button" onClick={onClose} className="px-5 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
              Hủy
            </button>
            <button type="submit" className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
              {order ? 'Cập nhật' : 'Tạo lệnh sản xuất'}
            </button>
          </div>
        </form>
      </div>
    </div>;
};
export default ProductionOrderModal;