import React, { useState } from 'react';
import { XIcon, MailIcon, UserIcon, MessageSquareIcon, LockIcon } from 'lucide-react';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isContactAdmin, setIsContactAdmin] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { apiService } = await import('../../services/ApiService');
      
      const endpoint = isContactAdmin ? '/password-reset/contact-admin' : '/password-reset/forgot-password';
      const response = await apiService.post(endpoint, formData) as any;

      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          onSuccess();
          handleClose();
        }, 2000);
      } else {
        setError(response.message || 'Có lỗi xảy ra khi gửi yêu cầu');
      }
    } catch (error) {
      console.error('Error submitting request:', error);
      setError('Có lỗi xảy ra khi gửi yêu cầu');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ username: '', email: '', message: '' });
    setError(null);
    setSuccess(false);
    setIsContactAdmin(false);
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <div className="flex items-center">
            <div className="bg-white bg-opacity-20 p-2 rounded-lg mr-3">
              {isContactAdmin ? <MessageSquareIcon className="h-5 w-5" /> : <LockIcon className="h-5 w-5" />}
            </div>
            <h2 className="text-xl font-semibold">
              {isContactAdmin ? 'Liên hệ Quản trị viên' : 'Quên mật khẩu'}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <XIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {success ? (
            <div className="text-center">
              <div className="bg-green-100 text-green-800 p-4 rounded-lg mb-4">
                <div className="flex items-center justify-center mb-2">
                  <div className="bg-green-500 text-white rounded-full p-2">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <h3 className="font-semibold text-lg mb-2">Yêu cầu đã được gửi!</h3>
                <p className="text-sm">
                  {isContactAdmin 
                    ? 'Yêu cầu liên hệ đã được gửi đến quản trị viên. Vui lòng chờ phản hồi qua email.'
                    : 'Yêu cầu cấp lại mật khẩu đã được gửi đến quản trị viên. Vui lòng chờ phản hồi qua email.'
                  }
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Toggle buttons */}
              <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setIsContactAdmin(false)}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    !isContactAdmin
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <LockIcon className="h-4 w-4 inline mr-2" />
                  Quên mật khẩu
                </button>
                <button
                  type="button"
                  onClick={() => setIsContactAdmin(true)}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    isContactAdmin
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <MessageSquareIcon className="h-4 w-4 inline mr-2" />
                  Liên hệ Admin
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tên đăng nhập
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Nhập tên đăng nhập"
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Nhập email của bạn"
                      required
                    />
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isContactAdmin ? 'Nội dung yêu cầu' : 'Lý do cần cấp lại mật khẩu (tùy chọn)'}
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={isContactAdmin 
                      ? 'Mô tả chi tiết yêu cầu của bạn...'
                      : 'Mô tả lý do cần cấp lại mật khẩu...'
                    }
                    required={isContactAdmin}
                  />
                </div>

                {/* Error message */}
                {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 px-4 rounded-md hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Đang gửi...
                    </div>
                  ) : (
                    isContactAdmin ? 'Gửi yêu cầu liên hệ' : 'Gửi yêu cầu cấp lại mật khẩu'
                  )}
                </button>
              </form>

              {/* Info */}
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Lưu ý:</strong> {isContactAdmin 
                    ? 'Yêu cầu liên hệ sẽ được gửi đến quản trị viên và bạn sẽ nhận phản hồi qua email.'
                    : 'Yêu cầu cấp lại mật khẩu sẽ được gửi đến quản trị viên để xem xét và xử lý.'
                  }
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
