import React, { useEffect, useState } from 'react';
import { PlusIcon, CheckCircleIcon, XCircleIcon, ClockIcon, SearchIcon, RefreshCwIcon, CalendarIcon, AlertTriangleIcon } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { usePermission } from '../context/PermissionContext';
import { Navigate } from 'react-router-dom';
import { apiService } from '../services/ApiService';
import { toast } from 'sonner';
type LeaveRequest = {
  id: number;
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  type: 'annual' | 'sick' | 'personal' | 'other';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestDate: string;
  approvedBy?: string;
  approvedDate?: string;
  comments?: string;
};
const LeaveRequests: React.FC = () => {
  const {
    currentUser
  } = useUser();
  const {
    hasPermission
  } = usePermission();
  // Check if user has permission to access this page
  if (!hasPermission('view_leave_requests')) {
    return <Navigate to="/dashboard" replace />;
  }
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [showViewRequestModal, setShowViewRequestModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  // Rejection modal state
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [requestToReject, setRequestToReject] = useState<number | null>(null);
  // Load data from API
  useEffect(() => {
    const fetchLeaveRequests = async () => {
      try {
        const response = await apiService.get('/leave-requests') as any;
        if (response.success && response.data) {
          setRequests(response.data);
        } else {
          toast.error('Không thể tải danh sách đơn xin phép');
          setRequests([]);
        }
      } catch (error) {
        console.error('Failed to fetch leave requests:', error);
        toast.error('Lỗi khi tải danh sách đơn xin phép');
        setRequests([]);
      }
    };

    fetchLeaveRequests();
  }, []);

  // Mock data function
  const getMockLeaveRequests = (): LeaveRequest[] => {
    return [{
      id: 1001,
      employeeId: 'NV001',
      employeeName: 'Nguyễn Văn A',
      department: 'Kho hàng',
      position: 'Nhân viên kho',
      type: 'annual',
      startDate: '2023-06-15',
      endDate: '2023-06-20',
      totalDays: 6,
      reason: 'Nghỉ phép năm',
      status: 'approved',
      requestDate: '2023-06-01',
      approvedBy: 'Trần Văn Quản Lý',
      approvedDate: '2023-06-02',
      comments: 'Đã duyệt'
    }, {
      id: 1002,
      employeeId: 'NV002',
      employeeName: 'Trần Thị B',
      department: 'Kế toán',
      position: 'Kế toán viên',
      type: 'sick',
      startDate: '2023-06-10',
      endDate: '2023-06-12',
      totalDays: 3,
      reason: 'Nghỉ ốm, có giấy bác sĩ đính kèm',
      status: 'approved',
      requestDate: '2023-06-09',
      approvedBy: 'Trần Văn Quản Lý',
      approvedDate: '2023-06-09'
    }, {
      id: 1003,
      employeeId: 'NV003',
      employeeName: 'Lê Văn C',
      department: 'Sản xuất',
      position: 'Công nhân',
      type: 'personal',
      startDate: '2023-06-25',
      endDate: '2023-06-25',
      totalDays: 1,
      reason: 'Việc gia đình',
      status: 'pending',
      requestDate: '2023-06-20'
    }, {
      id: 1004,
      employeeId: 'NV004',
      employeeName: 'Phạm Thị D',
      department: 'Kinh doanh',
      position: 'Nhân viên kinh doanh',
      type: 'other',
      startDate: '2023-07-05',
      endDate: '2023-07-07',
      totalDays: 3,
      reason: 'Tham gia đào tạo',
      status: 'rejected',
      requestDate: '2023-06-18',
      approvedBy: 'Trần Văn Quản Lý',
      approvedDate: '2023-06-19',
      comments: 'Thời gian không phù hợp, đề nghị chọn thời gian khác'
    }, {
      id: 1005,
      employeeId: 'NV005',
      employeeName: 'Hoàng Văn E',
      department: 'IT',
      position: 'Kỹ sư phần mềm',
      type: 'annual',
      startDate: '2023-07-10',
      endDate: '2023-07-15',
      totalDays: 6,
      reason: 'Nghỉ phép năm',
      status: 'pending',
      requestDate: '2023-06-15'
    }, {
      id: 1006,
      employeeId: currentUser?.username || 'admin',
      employeeName: currentUser?.username || 'Admin',
      department: 'Ban điều hành',
      position: 'Quản trị viên',
      type: 'personal',
      startDate: '2023-07-20',
      endDate: '2023-07-21',
      totalDays: 2,
      reason: 'Việc gia đình',
      status: 'pending',
      requestDate: '2023-07-10'
    }];
  };
  // Filter requests based on status, type, and search query
  // Also filter by current user unless they have admin role
  const filteredRequests = requests.filter(request => {
    // Filter by user - only admin can see all requests, other roles only see their own
    if (currentUser?.role !== 'admin' && request.employeeId !== currentUser?.username) {
      return false;
    }
    // Filter by status
    if (filterStatus !== 'all' && request.status !== filterStatus) {
      return false;
    }
    // Filter by type
    if (filterType !== 'all' && request.type !== filterType) {
      return false;
    }
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return request.employeeName.toLowerCase().includes(query) || request.employeeId.toLowerCase().includes(query) || request.department.toLowerCase().includes(query) || request.reason.toLowerCase().includes(query);
    }
    return true;
  });
  // Handle view request details
  const handleViewRequest = (request: LeaveRequest) => {
    setSelectedRequest(request);
    setShowViewRequestModal(true);
  };
  // Handle new request
  const handleNewRequest = () => {
    setShowNewRequestModal(true);
  };
  // Handle request approval
  const handleApproveRequest = async (id: number) => {
    if (!hasPermission('approve_leave_requests')) {
      toast.error('Bạn không có quyền phê duyệt đơn xin phép!');
      return;
    }
    
    try {
      // Call API to approve request
      const response = await apiService.post(`/leave-requests/${id}/approve`, {
        approvedBy: currentUser?.username || 'Admin',
        comments: 'Đã duyệt'
      }) as any;

      if (response.success) {
        toast.success('Duyệt đơn xin phép thành công!');
        // Update local state
        setRequests(prevRequests => prevRequests.map(request => request.id === id ? {
          ...request,
          status: 'approved',
          approvedBy: currentUser?.username || 'Admin',
          approvedDate: new Date().toISOString().split('T')[0],
          comments: 'Đã duyệt'
        } : request));
        
        if (selectedRequest && selectedRequest.id === id) {
          setSelectedRequest({
            ...selectedRequest,
            status: 'approved',
            approvedBy: currentUser?.username || 'Admin',
            approvedDate: new Date().toISOString().split('T')[0],
            comments: 'Đã duyệt'
          });
        }
      } else {
        toast.error('Lỗi khi duyệt đơn xin phép');
      }
    } catch (error) {
      console.error('Approve request error:', error);
      toast.error('Lỗi khi duyệt đơn xin phép');
    }
  };
  // Show reject modal
  const showRejectConfirmation = (id: number) => {
    if (!hasPermission('reject_leave_requests')) {
      alert('Bạn không có quyền từ chối đơn xin phép!');
      return;
    }
    setRequestToReject(id);
    setRejectReason('');
    setShowRejectModal(true);
  };
  // Handle request rejection with custom modal
  const handleRejectRequest = async () => {
    if (requestToReject && rejectReason.trim()) {
      try {
        // Call API to reject request
        const response = await apiService.post(`/leave-requests/${requestToReject}/reject`, {
          approvedBy: currentUser?.username || 'Admin',
          comments: rejectReason.trim()
        }) as any;

        if (response.success) {
          toast.success('Từ chối đơn xin phép thành công!');
          // Update local state
          setRequests(prevRequests => prevRequests.map(request => request.id === requestToReject ? {
            ...request,
            status: 'rejected',
            approvedBy: currentUser?.username || 'Admin',
            approvedDate: new Date().toISOString().split('T')[0],
            comments: rejectReason.trim()
          } : request));  
          
          if (selectedRequest && selectedRequest.id === requestToReject) {
            setSelectedRequest({
              ...selectedRequest,
              status: 'rejected',
              approvedBy: currentUser?.username || 'Admin',
              approvedDate: new Date().toISOString().split('T')[0],
              comments: rejectReason.trim()
            });
          }
        } else {
          toast.error('Lỗi khi từ chối đơn xin phép');
        }
      } catch (error) {
        console.error('Reject request error:', error);
        toast.error('Lỗi khi từ chối đơn xin phép');
      } finally {
        // Close the modal
        setShowRejectModal(false);
        setRequestToReject(null);
        setRejectReason('');
      }
    }
  };
  // Cancel rejection
  const cancelReject = () => {
    setShowRejectModal(false);
    setRequestToReject(null);
    setRejectReason('');
  };
  // Get status badge color
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Đã duyệt
          </span>;
      case 'rejected':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircleIcon className="w-3 h-3 mr-1" />
            Từ chối
          </span>;
      case 'pending':
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <ClockIcon className="w-3 h-3 mr-1" />
            Chờ duyệt
          </span>;
    }
  };
  // Get leave type badge
  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'annual':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Nghỉ phép
          </span>;
      case 'sick':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            Nghỉ ốm
          </span>;
      case 'personal':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
            Việc cá nhân
          </span>;
      case 'other':
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Khác
          </span>;
    }
  };
  // Handle form submission for new request
  const handleSubmitNewRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Get form data
      const form = e.target as HTMLFormElement;
      const formData = new FormData(form);
      const type = formData.get('leaveType') as string;
      const startDate = formData.get('startDate') as string;
      const endDate = formData.get('endDate') as string;
      const days = Number(formData.get('days'));
      const reason = formData.get('reason') as string;

      // Call API to create leave request
      const response = await apiService.createLeaveRequest({
        type,
        startDate,
        endDate,
        totalDays: days,
        reason
      }) as any;

      if (response.success) {
        toast.success('Đã gửi đơn xin phép thành công!');
        setShowNewRequestModal(false);
        // Refresh the list
        const fetchResponse = await apiService.get('/leave-requests') as any;
        if (fetchResponse.success && fetchResponse.data) {
          setRequests(fetchResponse.data);
        }
      } else {
        toast.error(response.message || 'Có lỗi xảy ra khi gửi đơn xin phép');
      }
    } catch (error) {
      console.error('Error creating leave request:', error);
      toast.error('Có lỗi xảy ra khi gửi đơn xin phép');
    }
  };
  return <div className="w-full px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Quản lý đơn xin phép</h1>
        {hasPermission('create_leave_requests') && <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center" onClick={handleNewRequest}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Tạo đơn mới
          </button>}
      </div>
      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-4 border-b">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Trạng thái:
                </label>
                <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="all">Tất cả</option>
                  <option value="pending">Chờ duyệt</option>
                  <option value="approved">Đã duyệt</option>
                  <option value="rejected">Từ chối</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loại đơn:
                </label>
                <select className="border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={filterType} onChange={e => setFilterType(e.target.value)}>
                  <option value="all">Tất cả</option>
                  <option value="annual">Nghỉ phép</option>
                  <option value="sick">Nghỉ ốm</option>
                  <option value="personal">Việc cá nhân</option>
                  <option value="other">Khác</option>
                </select>
              </div>
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tìm kiếm:
                </label>
                <div className="relative">
                  <input type="text" placeholder="Tìm kiếm nhân viên, mã, phòng ban..." className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>
            <button className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-md flex items-center text-sm hover:bg-gray-200" onClick={() => {
            setFilterStatus('all');
            setFilterType('all');
            setSearchQuery('');
          }}>
              <RefreshCwIcon className="h-4 w-4 mr-1" />
              Làm mới
            </button>
          </div>
        </div>
      </div>
      {/* Leave Requests Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-lg font-medium">
            {currentUser?.role !== 'admin' ? 'Đơn xin phép của tôi' : 'Danh sách đơn xin phép'}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mã NV
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nhân viên
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phòng ban
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loại đơn
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày bắt đầu
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Số ngày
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
              {filteredRequests.length > 0 ? filteredRequests.map(request => <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {request.employeeId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {request.employeeName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {request.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getTypeBadge(request.type)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(request.startDate).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {request.totalDays}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(request.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleViewRequest(request)} className="text-indigo-600 hover:text-indigo-900 mr-3">
                        Chi tiết
                      </button>
                      {request.status === 'pending' && hasPermission('approve_leave_requests') && <>
                            <button onClick={() => handleApproveRequest(request.id)} className="text-green-600 hover:text-green-900 mr-3">
                              Duyệt
                            </button>
                            <button onClick={() => showRejectConfirmation(request.id)} className="text-red-600 hover:text-red-900">
                              Từ chối
                            </button>
                          </>}
                    </td>
                  </tr>) : <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                    Không tìm thấy đơn xin phép nào phù hợp với điều kiện tìm
                    kiếm.
                  </td>
                </tr>}
            </tbody>
          </table>
        </div>
      </div>
      {/* Reject Request Modal */}
      {showRejectModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 transform transition-all animate-scaleIn">
            <div className="p-5 bg-red-50 rounded-t-lg border-b border-red-100 flex items-center">
              <div className="bg-red-100 p-2 rounded-full">
                <AlertTriangleIcon className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="ml-3 text-lg font-medium text-red-800">
                Từ chối đơn xin phép
              </h3>
            </div>
            <div className="p-5">
              <p className="text-gray-700 mb-4">
                Vui lòng nhập lý do từ chối đơn xin phép này:
              </p>
              <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={4} placeholder="Nhập lý do từ chối..." className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" required />
              <div className="mt-6 flex justify-end space-x-3">
                <button onClick={cancelReject} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors duration-200">
                  Hủy
                </button>
                <button onClick={handleRejectRequest} disabled={!rejectReason.trim()} className={`px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200 flex items-center ${!rejectReason.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <XCircleIcon className="h-4 w-4 mr-1.5" />
                  Từ chối đơn
                </button>
              </div>
            </div>
          </div>
        </div>}
      {/* View Request Modal */}
      {showViewRequestModal && selectedRequest && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-semibold">Chi tiết đơn xin phép</h2>
              <button onClick={() => setShowViewRequestModal(false)} className="text-white hover:text-gray-200">
                <XCircleIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Mã nhân viên:</p>
                  <p className="font-medium">{selectedRequest.employeeId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Họ tên:</p>
                  <p className="font-medium">{selectedRequest.employeeName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Phòng ban:</p>
                  <p className="font-medium">{selectedRequest.department}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Chức vụ:</p>
                  <p className="font-medium">{selectedRequest.position}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Loại đơn:</p>
                  <p className="font-medium">
                    {selectedRequest.type === 'annual' && 'Nghỉ phép'}
                    {selectedRequest.type === 'sick' && 'Nghỉ ốm'}
                    {selectedRequest.type === 'personal' && 'Việc cá nhân'}
                    {selectedRequest.type === 'other' && 'Khác'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Trạng thái:</p>
                  <div>{getStatusBadge(selectedRequest.status)}</div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Ngày bắt đầu:</p>
                  <p className="font-medium">
                    {new Date(selectedRequest.startDate).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Ngày kết thúc:</p>
                  <p className="font-medium">
                    {new Date(selectedRequest.endDate).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Tổng số ngày:</p>
                  <p className="font-medium">{selectedRequest.totalDays}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Ngày tạo đơn:</p>
                  <p className="font-medium">
                    {new Date(selectedRequest.requestDate).toLocaleDateString('vi-VN')}
                  </p>
                </div>
              </div>
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-1">Lý do xin phép:</p>
                <p className="p-3 bg-gray-50 rounded-md">
                  {selectedRequest.reason}
                </p>
              </div>
              {(selectedRequest.status === 'approved' || selectedRequest.status === 'rejected') && <div className="border-t border-gray-200 pt-4">
                  <div className="grid grid-cols-2 gap-6 mb-4">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Người duyệt:</p>
                      <p className="font-medium">
                        {selectedRequest.approvedBy}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Ngày duyệt:</p>
                      <p className="font-medium">
                        {selectedRequest.approvedDate && new Date(selectedRequest.approvedDate).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                  </div>
                  {selectedRequest.comments && <div>
                      <p className="text-sm text-gray-500 mb-1">Ghi chú:</p>
                      <p className="p-3 bg-gray-50 rounded-md">
                        {selectedRequest.comments}
                      </p>
                    </div>}
                </div>}
              <div className="mt-6 flex justify-end space-x-3">
                <button onClick={() => setShowViewRequestModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                  Đóng
                </button>
                {selectedRequest.status === 'pending' && hasPermission('approve_leave_requests') && <>
                      <button onClick={() => {
                handleApproveRequest(selectedRequest.id);
                setShowViewRequestModal(false);
              }} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                        Phê duyệt
                      </button>
                      <button onClick={() => {
                showRejectConfirmation(selectedRequest.id);
                setShowViewRequestModal(false);
              }} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
                        Từ chối
                      </button>
                    </>}
              </div>
            </div>
          </div>
        </div>}
      {/* New Request Modal */}
      {showNewRequestModal && <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="bg-indigo-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h2 className="text-xl font-semibold">Tạo đơn xin phép mới</h2>
              <button onClick={() => setShowNewRequestModal(false)} className="text-white hover:text-gray-200">
                <XCircleIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmitNewRequest}>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Loại đơn:
                    </label>
                    <select name="leaveType" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required>
                      <option value="">-- Chọn loại đơn --</option>
                      <option value="annual">Nghỉ phép</option>
                      <option value="sick">Nghỉ ốm</option>
                      <option value="personal">Việc cá nhân</option>
                      <option value="other">Khác</option>
                    </select>
                  </div>
                  <div></div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày bắt đầu:
                    </label>
                    <div className="relative">
                      <input type="date" name="startDate" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                      <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ngày kết thúc:
                    </label>
                    <div className="relative">
                      <input type="date" name="endDate" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                      <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Số ngày nghỉ:
                    </label>
                    <input type="number" name="days" min="1" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Người thay thế (nếu có):
                    </label>
                    <input type="text" name="replacement" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lý do xin phép:
                  </label>
                  <textarea rows={4} name="reason" className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập lý do xin phép..." required></textarea>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    File đính kèm (nếu có):
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                          <span>Tải tệp lên</span>
                          <input id="file-upload" name="fileUpload" type="file" className="sr-only" />
                        </label>
                        <p className="pl-1">hoặc kéo và thả</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, PDF tối đa 10MB
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                  <button type="button" onClick={() => setShowNewRequestModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                    Hủy
                  </button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                    Gửi đơn
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>}
    </div>;
};
export default LeaveRequests;