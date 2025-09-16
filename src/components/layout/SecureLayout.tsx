import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { LockIcon, AlertTriangleIcon, LogOutIcon, ActivityIcon, ShieldIcon, EyeIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useSessionTimeout, SecurityHeaders } from '../../utils/security';
interface SecureLayoutProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}
const SecureLayout: React.FC<SecureLayoutProps> = ({
  children,
  requireAuth = true
}) => {
  const {
    currentUser,
    setCurrentUser
  } = useUser();
  const navigate = useNavigate();
  const [activityLogs, setActivityLogs] = useState<string[]>([]);
  const [securityStatus, setSecurityStatus] = useState<'secure' | 'warning' | 'breach'>('secure');
  const [securityChecks, setSecurityChecks] = useState({
    httpsEnabled: false,
    cookiesSecure: false,
    browserSupported: true,
    privateMode: false
  });
  // Use session timeout hook
  const {
    showWarning
  } = useSessionTimeout(30); // 30 minutes timeout
  // Check security status
  useEffect(() => {
    // Check if using HTTPS
    const isHttps = window.location.protocol === 'https:';
    // Check if cookies are secure
    const cookiesSecure = document.cookie.includes('Secure');
    // Check browser support (simplified)
    const userAgent = navigator.userAgent.toLowerCase();
    const isOutdatedBrowser = userAgent.indexOf('msie') !== -1 ||
    // IE
    userAgent.indexOf('trident') !== -1; // IE 11
    // Attempt to detect private browsing (not reliable across all browsers)
    let isPrivateMode = false;
    try {
      const testKey = 'test';
      localStorage.setItem(testKey, testKey);
      localStorage.removeItem(testKey);
    } catch (e) {
      isPrivateMode = true;
    }
    setSecurityChecks({
      httpsEnabled: isHttps,
      cookiesSecure: cookiesSecure,
      browserSupported: !isOutdatedBrowser,
      privateMode: isPrivateMode
    });
    // Set overall security status
    if (!isHttps || isOutdatedBrowser) {
      setSecurityStatus('breach');
    } else if (!cookiesSecure) {
      setSecurityStatus('warning');
    } else {
      setSecurityStatus('secure');
    }
    // Log security status
    if (currentUser) {
      logActivity(`Kiểm tra bảo mật: ${securityStatus}`);
    }
  }, [currentUser]);
  // Ghi log hoạt động
  const logActivity = (action: string) => {
    const timestamp = new Date().toLocaleString('vi-VN');
    const log = `[${timestamp}] ${currentUser?.username || 'Người dùng'}: ${action}`;
    setActivityLogs(prev => [log, ...prev].slice(0, 100)); // Giới hạn lưu trữ 100 log gần nhất
    // In a real app, send this to server
    console.log('Activity Log:', log);
  };
  // Phát hiện cố gắng sao chép dữ liệu
  useEffect(() => {
    const handleCopy = (e: ClipboardEvent) => {
      if (currentUser) {
        logActivity('Đã sao chép dữ liệu: ' + (e.target as HTMLElement)?.textContent?.substring(0, 30) + '...');
        toast.warning('Lưu ý: Hoạt động sao chép đã được ghi lại', {
          duration: 3000
        });
      }
    };
    const handlePaste = (e: ClipboardEvent) => {
      if (currentUser) {
        logActivity('Đã dán dữ liệu từ clipboard');
      }
    };
    const handlePrint = () => {
      if (currentUser) {
        logActivity('Đã in trang');
        toast.warning('Lưu ý: Hoạt động in đã được ghi lại', {
          duration: 3000
        });
      }
    };
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    window.addEventListener('beforeprint', handlePrint);
    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
      window.removeEventListener('beforeprint', handlePrint);
    };
  }, [currentUser]);
  // Ngăn chặn inspect element
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      if (process.env.NODE_ENV === 'production') {
        e.preventDefault();
        toast.error('Chức năng này bị vô hiệu hóa vì lý do bảo mật', {
          duration: 3000
        });
        logActivity('Cố gắng mở menu ngữ cảnh/inspect');
        return false;
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      // Block F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
      if (e.key === 'F12' || e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) {
        e.preventDefault();
        toast.error('Chức năng này bị vô hiệu hóa vì lý do bảo mật', {
          duration: 3000
        });
        logActivity('Cố gắng mở developer tools');
        return false;
      }
    };
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  // Detect screen capture attempts
  useEffect(() => {
    if (!currentUser) return;
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        logActivity('Chuyển khỏi trang');
      } else {
        logActivity('Quay lại trang');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentUser]);
  // Phần UI bảo mật
  const SecurityBanner = () => <div className={`text-white py-1 px-4 text-xs flex justify-between items-center ${securityStatus === 'secure' ? 'bg-indigo-900' : securityStatus === 'warning' ? 'bg-amber-700' : 'bg-red-800'}`}>
      <div className="flex items-center">
        {securityStatus === 'secure' ? <ShieldIcon className="h-3 w-3 mr-1" /> : securityStatus === 'warning' ? <AlertTriangleIcon className="h-3 w-3 mr-1" /> : <AlertTriangleIcon className="h-3 w-3 mr-1 animate-pulse" />}
        <span>
          {securityStatus === 'secure' ? 'Phiên bảo mật - ' : securityStatus === 'warning' ? 'Cảnh báo bảo mật - ' : 'Rủi ro bảo mật - '}
          {currentUser?.role || 'Khách'}
        </span>
      </div>
      <div className="flex items-center">
        {showWarning && <span className="flex items-center text-yellow-300 mr-4">
            <AlertTriangleIcon className="h-3 w-3 mr-1" />
            Phiên sắp hết hạn
          </span>}
        <span>{new Date().toLocaleString('vi-VN')}</span>
      </div>
    </div>;
  return <div className="flex flex-col min-h-screen">
      <SecurityHeaders />
      {currentUser && <SecurityBanner />}
      {/* Security warning for insecure connections */}
      {securityStatus === 'breach' && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
          <div className="flex items-center">
            <AlertTriangleIcon className="h-5 w-5 mr-2" />
            <p className="font-medium">Cảnh báo bảo mật</p>
          </div>
          <p className="mt-1 text-sm">
            Hệ thống phát hiện rủi ro bảo mật:
            {!securityChecks.httpsEnabled && <span className="block mt-1">
                - Kết nối không được mã hóa (không sử dụng HTTPS)
              </span>}
            {!securityChecks.browserSupported && <span className="block mt-1">
                - Trình duyệt của bạn đã lỗi thời và có thể không an toàn
              </span>}
          </p>
        </div>}
      <div className="flex-grow">{children}</div>
    </div>;
};
export default SecureLayout;