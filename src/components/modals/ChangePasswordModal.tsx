import React, { useState } from 'react';
import { XIcon, EyeIcon, EyeOffIcon, LockIcon, CheckIcon, XCircleIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useUser } from '../../context/UserContext';
import UserProfileService from '../../services/UserProfileService';
interface ChangePasswordModalProps {
  onClose: () => void;
}
const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  onClose
}) => {
  const {
    currentUser
  } = useUser();
  const userId = currentUser?.username || 'admin';
  const profileService = UserProfileService.getInstance();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  // Password validation states
  const [passwordValidations, setPasswordValidations] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  });
  // Update password validations when new password changes
  const validatePassword = (password: string) => {
    setPasswordValidations({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    });
  };
  const handleNewPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const password = e.target.value;
    setNewPassword(password);
    validatePassword(password);
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validate current password (in a real app, this would be checked against the server)
    if (currentPassword.length === 0) {
      toast.error('Vui lòng nhập mật khẩu hiện tại');
      return;
    }
    // Check if new password meets all requirements
    const isValidPassword = Object.values(passwordValidations).every(Boolean);
    if (!isValidPassword) {
      toast.error('Mật khẩu mới không đáp ứng yêu cầu bảo mật');
      return;
    }
    // Check if passwords match
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }
    // Change password
    setIsChanging(true);
    try {
      const success = await profileService.changePassword(userId, currentPassword, newPassword);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error('Không thể thay đổi mật khẩu');
    } finally {
      setIsChanging(false);
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-indigo-50">
          <h2 className="text-lg font-medium text-indigo-800">Đổi mật khẩu</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <XIcon className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="current-password">
              Mật khẩu hiện tại
            </label>
            <div className="relative">
              <div className="absolute left-3 top-3 text-gray-400">
                <LockIcon className="h-5 w-5" />
              </div>
              <input id="current-password" type={showCurrentPassword ? 'text' : 'password'} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập mật khẩu hiện tại" />
              <button type="button" className="absolute right-3 top-3 text-gray-400 hover:text-gray-600" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>
                {showCurrentPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="new-password">
              Mật khẩu mới
            </label>
            <div className="relative">
              <div className="absolute left-3 top-3 text-gray-400">
                <LockIcon className="h-5 w-5" />
              </div>
              <input id="new-password" type={showNewPassword ? 'text' : 'password'} value={newPassword} onChange={handleNewPasswordChange} className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập mật khẩu mới" />
              <button type="button" className="absolute right-3 top-3 text-gray-400 hover:text-gray-600" onClick={() => setShowNewPassword(!showNewPassword)}>
                {showNewPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="confirm-password">
              Xác nhận mật khẩu mới
            </label>
            <div className="relative">
              <div className="absolute left-3 top-3 text-gray-400">
                <LockIcon className="h-5 w-5" />
              </div>
              <input id="confirm-password" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nhập lại mật khẩu mới" />
              <button type="button" className="absolute right-3 top-3 text-gray-400 hover:text-gray-600" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && <p className="text-red-500 text-xs mt-1">
                Mật khẩu xác nhận không khớp
              </p>}
          </div>
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              Yêu cầu mật khẩu:
            </h3>
            <div className="space-y-2">
              <div className="flex items-center">
                {passwordValidations.length ? <CheckIcon className="h-4 w-4 text-green-500 mr-2" /> : <XCircleIcon className="h-4 w-4 text-red-500 mr-2" />}
                <span className="text-sm text-gray-600">Ít nhất 8 ký tự</span>
              </div>
              <div className="flex items-center">
                {passwordValidations.uppercase ? <CheckIcon className="h-4 w-4 text-green-500 mr-2" /> : <XCircleIcon className="h-4 w-4 text-red-500 mr-2" />}
                <span className="text-sm text-gray-600">Ít nhất 1 chữ hoa</span>
              </div>
              <div className="flex items-center">
                {passwordValidations.lowercase ? <CheckIcon className="h-4 w-4 text-green-500 mr-2" /> : <XCircleIcon className="h-4 w-4 text-red-500 mr-2" />}
                <span className="text-sm text-gray-600">
                  Ít nhất 1 chữ thường
                </span>
              </div>
              <div className="flex items-center">
                {passwordValidations.number ? <CheckIcon className="h-4 w-4 text-green-500 mr-2" /> : <XCircleIcon className="h-4 w-4 text-red-500 mr-2" />}
                <span className="text-sm text-gray-600">Ít nhất 1 số</span>
              </div>
              <div className="flex items-center">
                {passwordValidations.special ? <CheckIcon className="h-4 w-4 text-green-500 mr-2" /> : <XCircleIcon className="h-4 w-4 text-red-500 mr-2" />}
                <span className="text-sm text-gray-600">
                  Ít nhất 1 ký tự đặc biệt
                </span>
              </div>
            </div>
          </div>
          <div className="flex justify-between">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100">
              Hủy
            </button>
            <button type="submit" disabled={isChanging} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center">
              {isChanging ? <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang xử lý...
                </> : 'Đổi mật khẩu'}
            </button>
          </div>
        </form>
      </div>
    </div>;
};
export default ChangePasswordModal;