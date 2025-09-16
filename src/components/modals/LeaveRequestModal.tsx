import React, { useState } from 'react';
import { XIcon, Search, CheckIcon, XIcon as XMarkIcon } from 'lucide-react';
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
            <div className="relative">
              <Search className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none h-5 w-5 text-gray-400" />
              <input type="text" placeholder="Tìm kiếm..." className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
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