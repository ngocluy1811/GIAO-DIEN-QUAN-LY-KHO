import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { usePermission } from '../context/PermissionContext';
import { apiService } from '../services/ApiService';
import { toast } from 'sonner';

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedOn?: string;
  comments?: string;
}

const LeaveRequestManagement: React.FC = () => {
  const { role, currentUser } = useUser();
  const { roles } = usePermission();
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Check if user is admin - flexible case
  const isAdmin = role === 'Admin' || role === 'admin' || 
                  roles.some((r: any) => r.name === 'Admin' || r.name === 'admin');
  
  // Debug: Log admin status (remove in production)
  // console.log('=== DEBUG ADMIN STATUS ===');
  // console.log('role:', role);
  // console.log('roles:', roles);
  // console.log('isAdmin:', isAdmin);
  // console.log('currentUser:', currentUser);
  // console.log('========================');

  // Fetch leave requests
  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      console.log('Fetching leave requests...');
      
      const response = await apiService.get('/leave-requests') as any;
      console.log('API Response:', response);
      
      if (response && response.success) {
        if (response.data && Array.isArray(response.data)) {
          const mappedRequests = response.data.map((request: any) => {
            console.log('Processing request:', request);
            return {
              id: request.Id?.toString() || request.id?.toString() || '',
              employeeId: request.EmployeeId || request.employeeId || '',
              employeeName: request.EmployeeName || request.employeeName || '',
              department: request.Department || request.department || 'N/A',
              type: request.Type || request.type || '',
              startDate: request.StartDate || request.startDate || '',
              endDate: request.EndDate || request.endDate || '',
              days: request.TotalDays || request.totalDays || request.days || 0,
              reason: request.Reason || request.reason || '',
              status: request.Status || request.status || 'pending',
              approvedBy: request.ApprovedBy || request.approvedBy || '',
              approvedOn: request.ApprovedDate || request.approvedDate || '',
              comments: request.Comments || request.comments || ''
            };
          });
          console.log('Mapped requests:', mappedRequests);
          setLeaveRequests(mappedRequests);
        } else {
          console.log('No data array in response, setting empty array');
          setLeaveRequests([]);
        }
      } else {
        console.log('Response not successful:', response);
        setLeaveRequests([]);
      }
    } catch (error: any) {
      console.error('Failed to fetch leave requests:', error);
      console.error('Error details:', error.message, error.stack);
      toast.error(`Lỗi khi tải danh sách đơn xin phép: ${error.message || 'Unknown error'}`);
      setLeaveRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  // Filter and search logic
  useEffect(() => {
    let filtered = leaveRequests;

    // Filter by user role - Admin xem tất cả, user khác chỉ xem đơn của mình
    if (!isAdmin && currentUser) {
      filtered = filtered.filter(request => 
        request.employeeId === currentUser.username || 
        request.employeeName === currentUser.fullName
      );
    }

    // Filter by status
    if (activeTab !== 'all') {
      filtered = filtered.filter(request => {
        switch (activeTab) {
          case 'pending':
            return request.status === 'pending';
          case 'approved':
            return request.status === 'approved';
          case 'rejected':
            return request.status === 'rejected';
          default:
            return true;
        }
      });
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(request =>
        request.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.reason.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredRequests(filtered);
  }, [leaveRequests, activeTab, searchTerm, isAdmin, currentUser]);

  // Handle approve
  const handleApprove = async (id: string, comments: string) => {
    try {
      setLoading(true);
      const response = await apiService.post(`/leave-requests/${id}/approve`, {
        comments: comments
      });
      
      if ((response as any).success) {
        toast.success('Duyệt đơn xin phép thành công');
        fetchLeaveRequests();
        setShowApproveModal(false);
      } else {
        toast.error('Lỗi khi duyệt đơn xin phép');
      }
    } catch (error) {
      console.error('Error approving leave request:', error);
      toast.error('Lỗi khi duyệt đơn xin phép');
    } finally {
      setLoading(false);
    }
  };

  // Handle reject
  const handleReject = async (id: string, comments: string) => {
    try {
      setLoading(true);
      const response = await apiService.post(`/leave-requests/${id}/reject`, {
        comments: comments
      });
      
      if ((response as any).success) {
        toast.success('Từ chối đơn xin phép thành công');
        fetchLeaveRequests();
        setShowRejectModal(false);
      } else {
        toast.error('Lỗi khi từ chối đơn xin phép');
      }
    } catch (error) {
      console.error('Error rejecting leave request:', error);
      toast.error('Lỗi khi từ chối đơn xin phép');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa đơn xin phép này?')) {
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.delete(`/leave-requests/${id}`);
      
      if ((response as any).success) {
        toast.success('Xóa đơn xin phép thành công');
        fetchLeaveRequests();
      } else {
        toast.error('Lỗi khi xóa đơn xin phép');
      }
    } catch (error) {
      console.error('Error deleting leave request:', error);
      toast.error('Lỗi khi xóa đơn xin phép');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Chờ duyệt';
      case 'approved':
        return 'Đã duyệt';
      case 'rejected':
        return 'Từ chối';
      default:
        return status;
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý đơn xin phép</h1>
        <p className="text-gray-600">Quản lý và duyệt đơn xin nghỉ phép của nhân viên</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'pending', label: 'Đang chờ duyệt' },
            { id: 'approved', label: 'Đã duyệt' },
            { id: 'rejected', label: 'Đã từ chối' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Action Bar */}
      <div className="mb-6 flex justify-between items-center">
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
        >
          + Tạo đơn xin phép
        </button>
        
        <div className="relative">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-blue-600 to-blue-700">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Nhân viên
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Phòng ban
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Loại nghỉ
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Thời gian
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Lý do
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white uppercase tracking-wider">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                    Đang tải...
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                    Không có đơn xin phép nào
                  </td>
                </tr>
              ) : (
                filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {request.employeeName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {request.employeeId}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {request.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {request.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm text-gray-900">
                          {request.startDate} - {request.endDate}
                        </div>
                        <div className="text-sm text-gray-500">
                          {request.days} ngày
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                      {request.reason}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                        {getStatusText(request.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {/* Xem chi tiết */}
                        <button
                          onClick={() => {
                            setSelectedRequest(request);
                            setShowEditModal(true);
                          }}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          Xem
                        </button>
                        
                        {/* Duyệt - chỉ hiện với Admin và đơn pending */}
                        {isAdmin && request.status === 'pending' && (
                          <button
                            onClick={() => {
                              setSelectedRequest(request);
                              setShowApproveModal(true);
                            }}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                          >
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Duyệt
                          </button>
                        )}
                        
                        {/* Từ chối - chỉ hiện với Admin và đơn pending */}
                        {isAdmin && request.status === 'pending' && (
                          <button
                            onClick={() => {
                              setSelectedRequest(request);
                              setShowRejectModal(true);
                            }}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                          >
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Từ chối
                          </button>
                        )}
                        
                        {/* Xóa - chỉ hiện với đơn pending */}
                        {request.status === 'pending' && (
                          <button
                            onClick={() => handleDelete(request.id)}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                          >
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Xóa
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateLeaveRequestModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchLeaveRequests();
          }}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && selectedRequest && (
        <EditLeaveRequestModal
          request={selectedRequest}
          onClose={() => {
            setShowEditModal(false);
            setSelectedRequest(null);
          }}
          isAdmin={isAdmin}
          setSelectedRequest={setSelectedRequest}
          setShowApproveModal={setShowApproveModal}
          setShowRejectModal={setShowRejectModal}
        />
      )}

      {/* Approve Modal */}
      {showApproveModal && selectedRequest && (
        <ApproveModal
          request={selectedRequest}
          onClose={() => {
            setShowApproveModal(false);
            setSelectedRequest(null);
          }}
          onApprove={handleApprove}
        />
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedRequest && (
        <RejectModal
          request={selectedRequest}
          onClose={() => {
            setShowRejectModal(false);
            setSelectedRequest(null);
          }}
          onReject={handleReject}
        />
      )}
    </div>
  );
};

// Create Leave Request Modal Component
const CreateLeaveRequestModal: React.FC<{
  onClose: () => void;
  onSuccess: () => void;
}> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    type: '',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.type || !formData.startDate || !formData.endDate || !formData.reason) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    if (totalDays <= 0) {
      toast.error('Ngày kết thúc phải sau ngày bắt đầu');
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.post('/leave-requests', {
        type: formData.type,
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalDays: totalDays,
        reason: formData.reason
      });

      if ((response as any).success) {
        toast.success('Tạo đơn xin phép thành công');
        onSuccess();
      } else {
        toast.error('Lỗi khi tạo đơn xin phép');
      }
    } catch (error) {
      console.error('Error creating leave request:', error);
      toast.error('Lỗi khi tạo đơn xin phép');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Tạo đơn xin phép</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Loại nghỉ
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Chọn loại nghỉ</option>
              <option value="Nghỉ phép">Nghỉ phép</option>
              <option value="Nghỉ ốm">Nghỉ ốm</option>
              <option value="Nghỉ việc riêng">Nghỉ việc riêng</option>
              <option value="Nghỉ không lương">Nghỉ không lương</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngày bắt đầu
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngày kết thúc
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lý do
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              required
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Đang tạo...' : 'Tạo đơn'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// View Leave Request Details Modal Component
const EditLeaveRequestModal: React.FC<{
  request: LeaveRequest;
  onClose: () => void;
  isAdmin: boolean;
  setSelectedRequest: (request: LeaveRequest) => void;
  setShowApproveModal: (show: boolean) => void;
  setShowRejectModal: (show: boolean) => void;
}> = ({ request, onClose, isAdmin, setSelectedRequest, setShowApproveModal, setShowRejectModal }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Chi tiết đơn xin phép</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Thông tin nhân viên */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Thông tin nhân viên
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Tên nhân viên</label>
                <p className="text-gray-900 font-medium">{request.employeeName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Mã nhân viên</label>
                <p className="text-gray-900">{request.employeeId}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Phòng ban</label>
                <p className="text-gray-900">{request.department}</p>
              </div>
            </div>
          </div>

          {/* Thông tin đơn xin phép */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Thông tin đơn xin phép
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Loại nghỉ</label>
                <p className="text-gray-900 font-medium">{request.type}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Thời gian</label>
                <p className="text-gray-900">{request.startDate} - {request.endDate}</p>
                <p className="text-sm text-gray-600">{request.days} ngày</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Ngày tạo đơn</label>
                <p className="text-gray-900">{request.approvedOn || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Lý do và trạng thái */}
        <div className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-500">Lý do xin nghỉ</label>
            <div className="mt-1 p-3 bg-gray-50 rounded-lg">
              <p className="text-gray-900">{request.reason}</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-500">Trạng thái</label>
              <div className="mt-1">
                <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                  request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  request.status === 'approved' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {request.status === 'pending' ? 'Chờ duyệt' :
                   request.status === 'approved' ? 'Đã duyệt' : 'Đã từ chối'}
                </span>
              </div>
            </div>
          </div>

          {/* Thông tin duyệt/từ chối */}
          {(request.status === 'approved' || request.status === 'rejected') && (
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Thông tin xử lý</h4>
              <div className="space-y-2">
                <div>
                  <label className="text-xs font-medium text-blue-700">Người xử lý</label>
                  <p className="text-blue-900">{request.approvedBy || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-blue-700">Ngày xử lý</label>
                  <p className="text-blue-900">{request.approvedOn || 'N/A'}</p>
                </div>
                {request.comments && (
                  <div>
                    <label className="text-xs font-medium text-blue-700">Nhận xét</label>
                    <p className="text-blue-900">{request.comments}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center mt-6">
          <div className="flex space-x-3">
            {/* Nút Duyệt - chỉ hiện với Admin và đơn pending */}
            {isAdmin && request.status === 'pending' && (
              <button
                onClick={() => {
                  onClose();
                  // Trigger approve modal
                  setTimeout(() => {
                    setSelectedRequest(request);
                    setShowApproveModal(true);
                  }, 100);
                }}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Duyệt đơn
              </button>
            )}
            
            {/* Nút Từ chối - chỉ hiện với Admin và đơn pending */}
            {isAdmin && request.status === 'pending' && (
              <button
                onClick={() => {
                  onClose();
                  // Trigger reject modal
                  setTimeout(() => {
                    setSelectedRequest(request);
                    setShowRejectModal(true);
                  }, 100);
                }}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Từ chối đơn
              </button>
            )}
          </div>
          
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

// Approve Modal Component
const ApproveModal: React.FC<{
  request: LeaveRequest;
  onClose: () => void;
  onApprove: (id: string, comments: string) => void;
}> = ({ request, onClose, onApprove }) => {
  const [comments, setComments] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApprove(request.id, comments);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg">
        <div className="flex items-center mb-6">
          <div className="flex-shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="ml-4">
            <h2 className="text-xl font-bold text-gray-900">Duyệt đơn xin phép</h2>
            <p className="text-sm text-gray-600">Xác nhận duyệt đơn xin nghỉ phép</p>
          </div>
        </div>
        
        {/* Thông tin đơn xin phép */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Thông tin đơn xin phép</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Nhân viên:</span>
              <span className="text-sm font-medium text-gray-900">{request.employeeName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Loại nghỉ:</span>
              <span className="text-sm font-medium text-gray-900">{request.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Thời gian:</span>
              <span className="text-sm font-medium text-gray-900">{request.startDate} - {request.endDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Số ngày:</span>
              <span className="text-sm font-medium text-gray-900">{request.days} ngày</span>
            </div>
            <div className="mt-2">
              <span className="text-sm text-gray-600">Lý do:</span>
              <p className="text-sm text-gray-900 mt-1">{request.reason}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nhận xét (tùy chọn)
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              rows={3}
              placeholder="Nhập nhận xét về đơn xin phép..."
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Duyệt đơn
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Reject Modal Component
const RejectModal: React.FC<{
  request: LeaveRequest;
  onClose: () => void;
  onReject: (id: string, comments: string) => void;
}> = ({ request, onClose, onReject }) => {
  const [comments, setComments] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comments.trim()) {
      toast.error('Vui lòng nhập lý do từ chối');
      return;
    }
    onReject(request.id, comments);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg">
        <div className="flex items-center mb-6">
          <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <div className="ml-4">
            <h2 className="text-xl font-bold text-gray-900">Từ chối đơn xin phép</h2>
            <p className="text-sm text-gray-600">Xác nhận từ chối đơn xin nghỉ phép</p>
          </div>
        </div>
        
        {/* Thông tin đơn xin phép */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Thông tin đơn xin phép</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Nhân viên:</span>
              <span className="text-sm font-medium text-gray-900">{request.employeeName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Loại nghỉ:</span>
              <span className="text-sm font-medium text-gray-900">{request.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Thời gian:</span>
              <span className="text-sm font-medium text-gray-900">{request.startDate} - {request.endDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Số ngày:</span>
              <span className="text-sm font-medium text-gray-900">{request.days} ngày</span>
            </div>
            <div className="mt-2">
              <span className="text-sm text-gray-600">Lý do:</span>
              <p className="text-sm text-gray-900 mt-1">{request.reason}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lý do từ chối <span className="text-red-500">*</span>
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              rows={3}
              placeholder="Nhập lý do từ chối đơn xin phép..."
              required
            />
            <p className="text-xs text-gray-500 mt-1">Lý do từ chối là bắt buộc để thông báo cho nhân viên</p>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Từ chối đơn
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeaveRequestManagement;
