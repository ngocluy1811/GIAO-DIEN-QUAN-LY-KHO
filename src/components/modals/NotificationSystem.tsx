import React, { useEffect, useState, createContext, useContext } from 'react';
import { CheckCircleIcon, XCircleIcon, AlertCircleIcon, InfoIcon, XIcon, ShieldIcon, AlertTriangleIcon, AlertOctagonIcon } from 'lucide-react';
export type NotificationType = 'success' | 'error' | 'warning' | 'info';
export type NotificationProps = {
  id?: string;
  message: string;
  type: NotificationType;
  duration?: number;
  requiresConfirmation?: boolean;
  onConfirm?: () => void;
};
type NotificationContextType = {
  showNotification: (props: NotificationProps) => string;
  hideNotification: (id: string) => void;
};
const NotificationContext = createContext<NotificationContextType | undefined>(undefined);
export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
export const NotificationProvider: React.FC<{
  children: React.ReactNode;
}> = ({
  children
}) => {
  const [notifications, setNotifications] = useState<(NotificationProps & {
    id: string;
  })[]>([]);
  const showNotification = (props: NotificationProps) => {
    const id = props.id || `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const notification = {
      ...props,
      id
    };
    setNotifications(prev => [...prev, notification]);
    if (props.duration && !props.requiresConfirmation) {
      setTimeout(() => {
        hideNotification(id);
      }, props.duration);
    }
    return id;
  };
  const hideNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };
  return <NotificationContext.Provider value={{
    showNotification,
    hideNotification
  }}>
      {children}
      <div className="fixed inset-x-0 top-0 flex flex-col items-center justify-start pt-4 pointer-events-none z-50">
        {notifications.map(notification => <NotificationToast key={notification.id} {...notification} onClose={() => hideNotification(notification.id)} />)}
      </div>
    </NotificationContext.Provider>;
};
const NotificationToast: React.FC<NotificationProps & {
  onClose: () => void;
}> = ({
  message,
  type,
  requiresConfirmation,
  onConfirm,
  onClose
}) => {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    // Animation timing
    setTimeout(() => setIsVisible(true), 10);
    return () => setIsVisible(false);
  }, []);
  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };
  const getBackgroundColor = () => {
    switch (type) {
      case 'success':
        return 'bg-white border-green-500';
      case 'error':
        return 'bg-white border-red-500';
      case 'warning':
        return 'bg-white border-yellow-500';
      case 'info':
        return 'bg-white border-blue-500';
      default:
        return 'bg-white border-gray-300';
    }
  };
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon className="h-6 w-6 text-green-500" />;
      case 'error':
        return <XCircleIcon className="h-6 w-6 text-red-500" />;
      case 'warning':
        return <AlertCircleIcon className="h-6 w-6 text-yellow-500" />;
      case 'info':
        return <InfoIcon className="h-6 w-6 text-blue-500" />;
      default:
        return <InfoIcon className="h-6 w-6 text-gray-500" />;
    }
  };
  const getHeaderText = () => {
    switch (type) {
      case 'success':
        return 'Thành công';
      case 'error':
        return 'Lỗi';
      case 'warning':
        return 'Cảnh báo';
      case 'info':
        return 'Thông báo';
      default:
        return 'Thông báo';
    }
  };
  const getButtonColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-600 hover:bg-green-700';
      case 'error':
        return 'bg-red-600 hover:bg-red-700';
      case 'warning':
        return 'bg-yellow-600 hover:bg-yellow-700';
      case 'info':
        return 'bg-blue-600 hover:bg-blue-700';
      default:
        return 'bg-indigo-600 hover:bg-indigo-700';
    }
  };
  return <div className={`pointer-events-auto max-w-sm w-full bg-white shadow-lg rounded-lg border-l-4 overflow-hidden mb-4 transform transition-all duration-300 ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'} ${getBackgroundColor()}`}>
      <div className="p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">{getIcon()}</div>
          <div className="ml-3 w-0 flex-1">
            <p className="text-sm font-medium text-gray-900">
              {getHeaderText()}
            </p>
            <p className="mt-1 text-sm text-gray-500">{message}</p>
            {requiresConfirmation && <div className="mt-3 flex gap-x-3">
                <button onClick={handleConfirm} className={`inline-flex rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm ${getButtonColor()}`}>
                  Xác nhận
                </button>
                <button onClick={onClose} className="inline-flex rounded-md px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm bg-gray-100 hover:bg-gray-200">
                  Hủy
                </button>
              </div>}
          </div>
          <div className="ml-4 flex flex-shrink-0">
            <button onClick={onClose} className="inline-flex rounded-md bg-white text-gray-400 hover:text-gray-500">
              <span className="sr-only">Đóng</span>
              <XIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>;
};
// Global notification function (can be used outside of React components)
let globalShowNotification: ((props: NotificationProps) => string) | null = null;
export const setGlobalNotificationHandler = (handler: (props: NotificationProps) => string) => {
  globalShowNotification = handler;
};
export const showGlobalNotification = (props: NotificationProps): string => {
  if (!globalShowNotification) {
    console.error('Global notification handler not set. Use setGlobalNotificationHandler first.');
    return '';
  }
  return globalShowNotification(props);
};
export const showSecurityAlert = (message: string, severity: 'info' | 'warning' | 'error') => {
  const icon = severity === 'info' ? <ShieldIcon className="h-5 w-5" /> : severity === 'warning' ? <AlertTriangleIcon className="h-5 w-5" /> : <AlertOctagonIcon className="h-5 w-5" />;
  const bgColor = severity === 'info' ? 'bg-blue-50 border-blue-500 text-blue-700' : severity === 'warning' ? 'bg-yellow-50 border-yellow-500 text-yellow-700' : 'bg-red-50 border-red-500 text-red-700';
  toast(message, {
    icon,
    className: bgColor,
    duration: severity === 'error' ? 10000 : 5000
  });
  // Log security event
  console.log(`Security ${severity}:`, message);
};