import React from 'react';
import { toast } from 'sonner';
export interface DeviceInfo {
  device: string;
  ip: string;
  lastActive: string;
  current: boolean;
  id: string;
}
export interface SecuritySettings {
  twoFactorAuth: boolean;
  loginNotifications: boolean;
  sessionTimeout: string;
  deviceHistory: DeviceInfo[];
}
class SecurityService {
  private static instance: SecurityService;
  private constructor() {
    // Private constructor for singleton pattern
  }
  public static getInstance(): SecurityService {
    if (!SecurityService.instance) {
      SecurityService.instance = new SecurityService();
    }
    return SecurityService.instance;
  }
  // Get security settings from local storage or return default settings
  public getSecuritySettings(userId: string): SecuritySettings {
    const storedSettings = localStorage.getItem(`securitySettings_${userId}`);
    if (storedSettings) {
      return JSON.parse(storedSettings);
    }
    // Return default settings if not found
    return {
      twoFactorAuth: false,
      loginNotifications: true,
      sessionTimeout: '30',
      deviceHistory: [{
        id: 'device_current',
        device: this.getCurrentBrowser(),
        ip: '192.168.1.' + Math.floor(Math.random() * 255),
        lastActive: new Date().toLocaleString('vi-VN'),
        current: true
      }, {
        id: 'device_old_1',
        device: 'Mobile App on Android',
        ip: '192.168.1.' + Math.floor(Math.random() * 255),
        lastActive: new Date(Date.now() - 86400000).toLocaleString('vi-VN'),
        current: false
      }]
    };
  }
  // Update security settings
  public updateSecuritySettings(userId: string, settings: SecuritySettings): boolean {
    try {
      // In a real app, this would be an API call
      localStorage.setItem(`securitySettings_${userId}`, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('Error updating security settings:', error);
      return false;
    }
  }
  // Logout from a specific device
  public logoutDevice(userId: string, deviceId: string): Promise<boolean> {
    return new Promise(resolve => {
      try {
        const settings = this.getSecuritySettings(userId);
        // Don't allow logging out from current device via this method
        const device = settings.deviceHistory.find(d => d.id === deviceId);
        if (device?.current) {
          toast.error('Không thể đăng xuất khỏi thiết bị hiện tại');
          resolve(false);
          return;
        }
        // Remove device from history
        settings.deviceHistory = settings.deviceHistory.filter(d => d.id !== deviceId);
        this.updateSecuritySettings(userId, settings);
        toast.success('Đã đăng xuất khỏi thiết bị');
        resolve(true);
      } catch (error) {
        console.error('Error logging out device:', error);
        resolve(false);
      }
    });
  }
  // Logout from all devices except current
  public logoutAllDevices(userId: string): Promise<boolean> {
    return new Promise(resolve => {
      try {
        const settings = this.getSecuritySettings(userId);
        // Keep only current device
        settings.deviceHistory = settings.deviceHistory.filter(d => d.current);
        this.updateSecuritySettings(userId, settings);
        toast.success('Đã đăng xuất khỏi tất cả các thiết bị khác');
        resolve(true);
      } catch (error) {
        console.error('Error logging out all devices:', error);
        resolve(false);
      }
    });
  }
  // Enable two-factor authentication
  public enableTwoFactor(userId: string): Promise<boolean> {
    return new Promise(resolve => {
      // In a real app, this would generate a QR code and secret for the user
      // For demo purposes, we'll simulate success after a short delay
      setTimeout(() => {
        try {
          const settings = this.getSecuritySettings(userId);
          settings.twoFactorAuth = true;
          this.updateSecuritySettings(userId, settings);
          resolve(true);
        } catch (error) {
          console.error('Error enabling two-factor auth:', error);
          resolve(false);
        }
      }, 800);
    });
  }
  // Disable two-factor authentication
  public disableTwoFactor(userId: string): Promise<boolean> {
    return new Promise(resolve => {
      setTimeout(() => {
        try {
          const settings = this.getSecuritySettings(userId);
          settings.twoFactorAuth = false;
          this.updateSecuritySettings(userId, settings);
          resolve(true);
        } catch (error) {
          console.error('Error disabling two-factor auth:', error);
          resolve(false);
        }
      }, 800);
    });
  }
  // Helper method to get current browser info
  private getCurrentBrowser(): string {
    const userAgent = navigator.userAgent;
    let browserName = 'Unknown Browser';
    if (userAgent.match(/chrome|chromium|crios/i)) {
      browserName = 'Chrome';
    } else if (userAgent.match(/firefox|fxios/i)) {
      browserName = 'Firefox';
    } else if (userAgent.match(/safari/i)) {
      browserName = 'Safari';
    } else if (userAgent.match(/opr\//i)) {
      browserName = 'Opera';
    } else if (userAgent.match(/edg/i)) {
      browserName = 'Edge';
    }
    let os = 'Unknown OS';
    if (userAgent.indexOf('Win') !== -1) os = 'Windows';else if (userAgent.indexOf('Mac') !== -1) os = 'MacOS';else if (userAgent.indexOf('Linux') !== -1) os = 'Linux';else if (userAgent.indexOf('Android') !== -1) os = 'Android';else if (userAgent.indexOf('iOS') !== -1) os = 'iOS';
    return `${browserName} on ${os}`;
  }
}
export default SecurityService;