import React, { useState, useEffect } from 'react';
import { 
  RefreshCwIcon, 
  CheckIcon, 
  XIcon, 
  EyeIcon, 
  ClockIcon,
  UserIcon,
  MailIcon,
  MessageSquareIcon,
  KeyIcon
} from 'lucide-react';

interface PasswordResetRequest {
  id: number;
  username: string;
  email: string;
  message?: string;
  status: string;
  requestedAt: string;
  processedAt?: string;
  processedBy?: string;
  adminNotes?: string;
  passwordResetAt?: string;
}

const PasswordResetManagement: React.FC = () => {
  const [requests, setRequests] = useState<PasswordResetRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<PasswordResetRequest | null>(null);
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetNotes, setResetNotes] = useState('');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const { apiService } = await import('../../services/ApiService');
      const response = await apiService.get('/password-reset/requests') as any;
      
      if (response.success) {
        setRequests(response.data);
      } else {
        setError('Không thể tải danh sách yêu cầu');
      }
    } catch (error) {
      console.error('Error loading requests:', error);
      setError('Có lỗi xảy ra khi tải danh sách yêu cầu');
    } finally {
      setLoading(false);
    }
  };

  const handleProcessRequest = async (action: 'Approve' | 'Reject') => {
    if (!selectedRequest) return;

    try {
      setLoading(true);
      const { apiService } = await import('../../services/ApiService');
      const response = await apiService.post('/password-reset/process-request', {
        requestId: selectedRequest.id,
        action: action,
        adminNotes: adminNotes
      }) as any;

      if (response.success) {
        await loadRequests();
        setShowProcessModal(false);
        setSelectedRequest(null);
        setAdminNotes('');
      } else {
        setError(response.message || 'Có lỗi xảy ra khi xử lý yêu cầu');
      }
    } catch (error) {
      console.error('Error processing request:', error);
      setError('Có lỗi xảy ra khi xử lý yêu cầu');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!selectedRequest) return;

    try {
      setLoading(true);
      const { apiService } = await import('../../services/ApiService');
      
      // First, get user ID by username
      const usersResponse = await apiService.get('/users') as any;
      const user = usersResponse.data?.find((u: any) => u.username === selectedRequest.username);
      
      if (!user) {
        setError('Không tìm thấy người dùng');
        return;
      }

      const response = await apiService.post('/password-reset/reset-user-password', {
        userId: user.id,
        newPassword: newPassword,
        notes: resetNotes
      }) as any;

      if (response.success) {
        await loadRequests();
        setShowResetModal(false);
        setSelectedRequest(null);
        setNewPassword('');
        setResetNotes('');
      } else {
        setError(response.message || 'Có lỗi xảy ra khi cập nhật mật khẩu');
      }
    } catch (error) {
      console.error('Error resetting password:', error);
      setError('Có lỗi xảy ra khi cập nhật mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      case 'Contact': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'Pending': return 'Chờ xử lý';
      case 'Approved': return 'Đã duyệt';
      case 'Rejected': return 'Đã từ chối';
      case 'Completed': return 'Hoàn thành';
      case 'Contact': return 'Liên hệ';
      default: return status;
    }
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(password);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Yêu cầu Mật khẩu</h1>
          <p className="text-gray-600">Xem và xử lý các yêu cầu cấp lại mật khẩu từ người dùng</p>
        </div>
        <button
          onClick={loadRequests}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
        >
          <RefreshCwIcon className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Tải lại
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Requests table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Người dùng
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loại yêu cầu
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thời gian
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <UserIcon className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{request.username}</div>
                        {request.processedBy && (
                          <div className="text-sm text-gray-500">Xử lý bởi: {request.processedBy}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <MailIcon className="h-5 w-5 text-gray-400 mr-3" />
                      <div className="text-sm text-gray-900">{request.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {request.status === 'Contact' ? (
                        <MessageSquareIcon className="h-5 w-5 text-purple-400 mr-2" />
                      ) : (
                        <KeyIcon className="h-5 w-5 text-blue-400 mr-2" />
                      )}
                      <span className="text-sm text-gray-900">
                        {request.status === 'Contact' ? 'Liên hệ Admin' : 'Quên mật khẩu'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                      {getStatusText(request.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <ClockIcon className="h-4 w-4 mr-2" />
                      {new Date(request.requestedAt).toLocaleString('vi-VN')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setSelectedRequest(request);
                          setShowProcessModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      {request.status === 'Approved' && (
                        <button
                          onClick={() => {
                            setSelectedRequest(request);
                            setShowResetModal(true);
                          }}
                          className="text-green-600 hover:text-green-900"
                        >
                          <KeyIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Process Modal */}
      {showProcessModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-blue-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h3 className="text-lg font-semibold">Xử lý yêu cầu</h3>
              <button
                onClick={() => setShowProcessModal(false)}
                className="text-white hover:text-gray-200"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <p><strong>Người dùng:</strong> {selectedRequest.username}</p>
                <p><strong>Email:</strong> {selectedRequest.email}</p>
                <p><strong>Nội dung:</strong></p>
                <div className="bg-gray-100 p-3 rounded mt-2">
                  {selectedRequest.message || 'Không có nội dung'}
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ghi chú của admin
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập ghi chú..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => handleProcessRequest('Approve')}
                  disabled={loading}
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  <CheckIcon className="h-4 w-4 inline mr-2" />
                  Duyệt
                </button>
                <button
                  onClick={() => handleProcessRequest('Reject')}
                  disabled={loading}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50"
                >
                  <XIcon className="h-4 w-4 inline mr-2" />
                  Từ chối
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-green-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h3 className="text-lg font-semibold">Cấp lại mật khẩu</h3>
              <button
                onClick={() => setShowResetModal(false)}
                className="text-white hover:text-gray-200"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <p><strong>Người dùng:</strong> {selectedRequest.username}</p>
                <p><strong>Email:</strong> {selectedRequest.email}</p>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mật khẩu mới
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Nhập mật khẩu mới"
                  />
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="bg-gray-600 text-white px-3 py-2 rounded-md hover:bg-gray-700"
                  >
                    Tạo
                  </button>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ghi chú (tùy chọn)
                </label>
                <textarea
                  value={resetNotes}
                  onChange={(e) => setResetNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Ghi chú về việc cấp lại mật khẩu..."
                />
              </div>
              <button
                onClick={handleResetPassword}
                disabled={loading || !newPassword}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PasswordResetManagement;
