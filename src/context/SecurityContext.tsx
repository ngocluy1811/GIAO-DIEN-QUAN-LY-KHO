import React, { useEffect, useState, createContext, useContext } from 'react';
import { useUser } from './UserContext';
import { toast } from 'sonner';
interface SecurityContextType {
  logActivity: (action: string) => void;
  securityLogs: SecurityLog[];
  securityLevel: 'low' | 'medium' | 'high';
  setSecurityLevel: (level: 'low' | 'medium' | 'high') => void;
  lastLogin: string | null;
  lastFailedAttempts: number;
  isSessionLocked: boolean;
  lockSession: () => void;
  unlockSession: (pin: string) => boolean;
}
interface SecurityLog {
  id: string;
  timestamp: Date;
  user: string | null;
  action: string;
  ipAddress: string | null;
  userAgent: string | null;
}
const SecurityContext = createContext<SecurityContextType | undefined>(undefined);
export const SecurityProvider: React.FC<{
  children: React.ReactNode;
}> = ({
  children
}) => {
  const {
    currentUser
  } = useUser();
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
  const [securityLevel, setSecurityLevel] = useState<'low' | 'medium' | 'high'>('high');
  const [lastLogin, setLastLogin] = useState<string | null>(null);
  const [lastFailedAttempts, setLastFailedAttempts] = useState(0);
  const [isSessionLocked, setIsSessionLocked] = useState(false);
  const [sessionLockPin, setSessionLockPin] = useState('1234'); // Mã PIN mặc định
  // Giả lập IP và User Agent
  const mockIpAddress = '192.168.1.100';
  const mockUserAgent = navigator.userAgent;
  // Khởi tạo dữ liệu đăng nhập khi user thay đổi
  useEffect(() => {
    if (currentUser) {
      setLastLogin(new Date().toLocaleString('vi-VN'));
      logActivity('Đăng nhập vào hệ thống');
    }
  }, [currentUser]);
  // Ghi log hoạt động
  const logActivity = (action: string) => {
    const newLog: SecurityLog = {
      id: Date.now().toString(),
      timestamp: new Date(),
      user: currentUser?.username || null,
      action,
      ipAddress: mockIpAddress,
      userAgent: mockUserAgent
    };
    setSecurityLogs(prev => [newLog, ...prev].slice(0, 1000)); // Giới hạn 1000 log gần nhất
    // Trong thực tế, gửi log này đến server
    console.log('Security Log:', newLog);
    // Phát hiện hoạt động đáng ngờ
    if (action.toLowerCase().includes('xóa') || action.toLowerCase().includes('delete') || action.toLowerCase().includes('reset')) {
      // Ghi log đặc biệt cho hoạt động nhạy cảm
      console.warn('Sensitive action detected:', action);
    }
  };
  // Khóa phiên làm việc
  const lockSession = () => {
    logActivity('Khóa phiên làm việc');
    setIsSessionLocked(true);
    toast.info('Phiên làm việc đã bị khóa. Vui lòng nhập mã PIN để mở khóa.');
  };
  // Mở khóa phiên làm việc
  const unlockSession = (pin: string): boolean => {
    if (pin === sessionLockPin) {
      setIsSessionLocked(false);
      logActivity('Mở khóa phiên làm việc thành công');
      toast.success('Mở khóa phiên làm việc thành công');
      return true;
    } else {
      setLastFailedAttempts(prev => prev + 1);
      logActivity(`Mở khóa phiên thất bại (lần thứ ${lastFailedAttempts + 1})`);
      toast.error('Mã PIN không chính xác');
      return false;
    }
  };
  // Giá trị context
  const value = {
    logActivity,
    securityLogs,
    securityLevel,
    setSecurityLevel,
    lastLogin,
    lastFailedAttempts,
    isSessionLocked,
    lockSession,
    unlockSession
  };
  return <SecurityContext.Provider value={value}>
      {children}
    </SecurityContext.Provider>;
};
export const useSecurity = () => {
  const context = useContext(SecurityContext);
  if (context === undefined) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
};