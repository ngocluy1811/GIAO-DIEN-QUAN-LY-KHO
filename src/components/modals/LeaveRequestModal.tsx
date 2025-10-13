import React, { useState } from 'react';
import { XIcon, Search, CheckIcon, XIcon as XMarkIcon, PlusIcon } from 'lucide-react';
import { apiService } from '../../services/ApiService';
import { toast } from 'sonner';
interface LeaveRequestModalProps {
  onClose: () => void;
  leaveRequests: any[];
  employees: any[];
}
const LeaveRequestModal: React.FC<LeaveRequestModalProps> = ({
  onClose,
  leaveRequests,
  employees
}) => {
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewRequestForm, setShowNewRequestForm] = useState(false);
  const [newRequest, setNewRequest] = useState({
    employeeId: '',
    type: 'annual',
    startDate: '',
    endDate: '',
    reason: '',
    totalDays: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Filter leave requests based on status and search query
  const filteredRequests = leaveRequests.filter(request => {
    if (activeTab !== 'all' && request.status !== activeTab) {
      return false;
    }
    if (searchQuery && !request.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) && !request.employeeId.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });
  // Get status color
  const getLeaveStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  // Get status text
  const getLeaveStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return 'Đã duyệt';
      case 'pending':
        return 'Đang chờ';
      case 'rejected':
        return 'Từ chối';
      default:
        return 'Không xác định';
    }
  };

  // Handle new request form change
  const handleNewRequestChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewRequest(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Calculate total days
  const calculateTotalDays = (startDate: string, endDate: string) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  // Handle new request submission
  const handleSubmitNewRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      
      const totalDays = calculateTotalDays(newRequest.startDate, newRequest.endDate);
      const requestData = {
        type: newRequest.type,
        startDate: new Date(newRequest.startDate + 'T00:00:00.000Z'),
        endDate: new Date(newRequest.endDate + 'T00:00:00.000Z'),
        totalDays,
        reason: newRequest.reason
      };

      const response = await apiService.post('/leave-requests', requestData);
      
      if (response.success) {
        toast.success('Tạo đơn xin nghỉ thành công!');
        setShowNewRequestForm(false);
        setNewRequest({
          employeeId: '',
          type: 'annual',
          startDate: '',
          endDate: '',
          reason: '',
          totalDays: 0
        });
      } else {
        toast.error('Lỗi khi tạo đơn xin nghỉ');
      }
    } catch (error) {
      console.error('Error creating leave request:', error);
      toast.error('Có lỗi xảy ra khi tạo đơn xin nghỉ');
    } finally {
      setIsSubmitting(false);
    }
  };
  // Handle approval
  const handleApprove = (requestId: string) => {
    console.log(`Approving request ${requestId}`);
  };
  // Handle rejection
  const handleReject = (requestId: string) => {
    console.log(`Rejecting request ${requestId}`);
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="bg-indigo-600 p-4 text-white flex justify-between items-center rounded-t-lg">
          <h2 className="text-lg font-semibold">Quản lý đơn xin nghỉ phép</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex border-b border-gray-200">
              <button className={`px-4 py-2 font-medium text-sm ${activeTab === 'all' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('all')}>
                Tất cả
              </button>
              <button className={`px-4 py-2 font-medium text-sm ${activeTab === 'pending' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('pending')}>
                Đang chờ duyệt
              </button>
              <button className={`px-4 py-2 font-medium text-sm ${activeTab === 'approved' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('approved')}>
                Đã duyệt
              </button>
              <button className={`px-4 py-2 font-medium text-sm ${activeTab === 'rejected' ? 'border-b-2 border-indigo-500 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('rejected')}>
                Đã từ chối
              </button>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowNewRequestForm(true)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center hover:bg-indigo-700"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Tạo đơn xin nghỉ mới
              </button>
              <div className="relative">
                <Search className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none h-5 w-5 text-gray-400" />
                <input type="text" placeholder="Tìm kiếm..." className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nhân viên
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bộ phận
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Loại nghỉ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thời gian
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lý do
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRequests.map(request => <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {request.employeeName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {request.employeeId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {request.department}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {request.type}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {request.startDate} - {request.endDate}
                      </div>
                      <div className="text-sm text-gray-500">
                        {request.days} ngày
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {request.reason}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getLeaveStatusColor(request.status)}`}>
                        {getLeaveStatusText(request.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {request.status === 'pending' && <div className="flex space-x-2">
                          <button className="bg-green-100 text-green-700 p-1 rounded hover:bg-green-200" onClick={() => handleApprove(request.id)}>
                            <CheckIcon className="h-4 w-4" />
                          </button>
                          <button className="bg-red-100 text-red-700 p-1 rounded hover:bg-red-200" onClick={() => handleReject(request.id)}>
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        </div>}
                      {request.status !== 'pending' && <div className="text-sm text-gray-500">
                          {request.approvedBy}
                          <br />
                          {request.approvedOn}
                        </div>}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
          {filteredRequests.length === 0 && <div className="text-center py-6">
              <p className="text-gray-500">Không có đơn xin nghỉ phép nào</p>
            </div>}
          
          {/* New Leave Request Form */}
          {showNewRequestForm && (
            <div className="mt-6 p-6 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-medium mb-4">Tạo đơn xin nghỉ mới</h3>
              <form onSubmit={handleSubmitNewRequest} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nhân viên <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="employeeId"
                      value={newRequest.employeeId}
                      onChange={handleNewRequestChange}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      required
                    >
                      <option value="">Chọn nhân viên...</option>
                      {employees.map(employee => (
                        <option key={employee.id} value={employee.id}>
                          {employee.name} ({employee.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Loại nghỉ phép <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="type"
                      value={newRequest.type}
                      onChange={handleNewRequestChange}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      required
                    >
                      <option value="annual">Nghỉ phép năm</option>
                      <option value="sick">Nghỉ ốm</option>
                      <option value="personal">Nghỉ cá nhân</option>
                      <option value="maternity">Nghỉ thai sản</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày bắt đầu <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={newRequest.startDate}
                      onChange={handleNewRequestChange}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày kết thúc <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={newRequest.endDate}
                      onChange={handleNewRequestChange}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lý do nghỉ phép <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="reason"
                    value={newRequest.reason}
                    onChange={handleNewRequestChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    placeholder="Nhập lý do nghỉ phép..."
                    required
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowNewRequestForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Đang tạo...' : 'Tạo đơn xin nghỉ'}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          <div className="mt-6 flex justify-end">
            <button onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>;
};
export default LeaveRequestModal;