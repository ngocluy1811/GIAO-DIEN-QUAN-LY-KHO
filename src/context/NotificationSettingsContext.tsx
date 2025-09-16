import React, { useEffect, useState, createContext, useContext } from 'react';
import { toast } from 'sonner';
interface NotificationSettings {
  emailNotifications: boolean;
  browserNotifications: boolean;
  smsNotifications: boolean;
  lowStockAlerts: boolean;
  systemUpdates: boolean;
  taskAssignments: boolean;
  dailyReports: boolean;
}
interface NotificationSettingsContextType {
  settings: NotificationSettings;
  updateSettings: (newSettings: Partial<NotificationSettings>) => void;
  saveSettings: () => void;
  requestNotificationPermission: () => void;
  hasNotificationPermission: boolean;
}
const NotificationSettingsContext = createContext<NotificationSettingsContextType | undefined>(undefined);
export const NotificationSettingsProvider: React.FC<{
  children: React.ReactNode;
}> = ({
  children
}) => {
  // Load settings from localStorage or use defaults
  const [settings, setSettings] = useState<NotificationSettings>(() => {
    const savedSettings = localStorage.getItem('notificationSettings');
    if (savedSettings) {
      return JSON.parse(savedSettings);
    }
    return {
      emailNotifications: true,
      browserNotifications: true,
      smsNotifications: false,
      lowStockAlerts: true,
      systemUpdates: true,
      taskAssignments: true,
      dailyReports: false
    };
  });
  const [hasNotificationPermission, setHasNotificationPermission] = useState<boolean>(false);
  // Check notification permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      setHasNotificationPermission(Notification.permission === 'granted');
    }
  }, []);
  const updateSettings = (newSettings: Partial<NotificationSettings>) => {
    setSettings(prev => ({
      ...prev,
      ...newSettings
    }));
  };
  const saveSettings = () => {
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
    toast.success('Cài đặt thông báo đã được lưu');
    // If browser notifications are enabled but permission not granted, request it
    if (settings.browserNotifications && !hasNotificationPermission) {
      requestNotificationPermission();
    }
  };
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      toast.error('Trình duyệt của bạn không hỗ trợ thông báo');
      return;
    }
    if (Notification.permission === 'granted') {
      setHasNotificationPermission(true);
      return;
    }
    if (Notification.permission !== 'denied') {
      try {
        const permission = await Notification.requestPermission();
        setHasNotificationPermission(permission === 'granted');
        if (permission !== 'granted') {
          toast.error('Bạn cần cấp quyền thông báo để nhận thông báo trên trình duyệt');
        }
      } catch (error) {
        console.error('Error requesting notification permission:', error);
        toast.error('Không thể yêu cầu quyền thông báo');
      }
    } else {
      toast.error('Quyền thông báo đã bị từ chối. Vui lòng cấp quyền trong cài đặt trình duyệt');
    }
  };
  const value = {
    settings,
    updateSettings,
    saveSettings,
    requestNotificationPermission,
    hasNotificationPermission
  };
  return <NotificationSettingsContext.Provider value={value}>
      {children}
    </NotificationSettingsContext.Provider>;
};
export const useNotificationSettings = () => {
  const context = useContext(NotificationSettingsContext);
  if (context === undefined) {
    throw new Error('useNotificationSettings must be used within a NotificationSettingsProvider');
  }
  return context;
};