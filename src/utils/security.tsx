import React, { useEffect, useState, createElement } from 'react';
import { toast } from 'sonner';
// Generate CSRF token
export const generateCSRFToken = (): string => {
  return Array(40).fill(0).map(() => Math.random().toString(36).charAt(2)).join('');
};
// Sanitize input to prevent XSS attacks
export const sanitizeInput = (input: string): string => {
  if (!input) return input;
  return input.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;').replace(/\//g, '&#x2F;');
};
// Validate email format
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};
// Validate phone number format (Vietnamese format)
export const isValidPhone = (phone: string): boolean => {
  // Simplified Vietnamese phone validation
  const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
  return phoneRegex.test(phone);
};
// Validate ID number format
export const isValidIdNumber = (id: string): boolean => {
  // CMND (9 or 12 digits)
  return /^[0-9]{9}$|^[0-9]{12}$/.test(id);
};
// Check for common SQL injection patterns
export const hasSQLInjection = (input: string): boolean => {
  if (!input) return false;
  const sqlPatterns = [/(\s|^)(SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|EXEC|UNION|CREATE|WHERE)(\s|$)/i, /(\s|^)(OR|AND)(\s+)(['"]?\w+['"]?\s*=\s*['"]?\w+['"]?)/i, /--/, /;/, /\/\*/, /\*\//, /xp_/];
  return sqlPatterns.some(pattern => pattern.test(input));
};
// Hook for CSRF protection
export const useCSRFToken = () => {
  const [csrfToken, setCsrfToken] = useState<string>('');
  useEffect(() => {
    setCsrfToken(generateCSRFToken());
  }, []);
  return csrfToken;
};
// Hook for form security
export const useFormSecurity = () => {
  const csrfToken = useCSRFToken();
  // Track login attempts
  const [loginAttempts, setLoginAttempts] = useState<number>(0);
  const [lockoutUntil, setLockoutUntil] = useState<Date | null>(null);
  // Check if user is locked out
  const isLockedOut = (): boolean => {
    if (!lockoutUntil) return false;
    return new Date() < lockoutUntil;
  };
  // Record login attempt
  const recordLoginAttempt = (success: boolean) => {
    if (success) {
      // Reset on successful login
      setLoginAttempts(0);
      setLockoutUntil(null);
      return true;
    } else {
      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);
      // Implement exponential backoff for failed attempts
      if (newAttempts >= 5) {
        const lockoutMinutes = Math.min(Math.pow(2, newAttempts - 5), 30); // Max 30 minutes
        const lockoutTime = new Date();
        lockoutTime.setMinutes(lockoutTime.getMinutes() + lockoutMinutes);
        setLockoutUntil(lockoutTime);
        toast.error(`Tài khoản tạm thời bị khóa. Vui lòng thử lại sau ${lockoutMinutes} phút.`);
        return false;
      }
      return true;
    }
  };
  // Validate form input
  const validateInput = (value: string, type: 'email' | 'phone' | 'id' | 'text' | 'password', required: boolean = false): {
    valid: boolean;
    message: string;
  } => {
    // Check required fields
    if (required && (!value || value.trim() === '')) {
      return {
        valid: false,
        message: 'Trường này không được để trống'
      };
    }
    // Skip validation if field is empty and not required
    if (!value || value.trim() === '') {
      return {
        valid: true,
        message: ''
      };
    }
    // Check for SQL injection in all inputs
    if (hasSQLInjection(value)) {
      return {
        valid: false,
        message: 'Đầu vào chứa ký tự không hợp lệ'
      };
    }
    // Validate based on input type
    switch (type) {
      case 'email':
        return isValidEmail(value) ? {
          valid: true,
          message: ''
        } : {
          valid: false,
          message: 'Email không đúng định dạng'
        };
      case 'phone':
        return isValidPhone(value) ? {
          valid: true,
          message: ''
        } : {
          valid: false,
          message: 'Số điện thoại không đúng định dạng'
        };
      case 'id':
        return isValidIdNumber(value) ? {
          valid: true,
          message: ''
        } : {
          valid: false,
          message: 'Số CMND/CCCD không đúng định dạng'
        };
      case 'password':
        return value.length >= 8 ? {
          valid: true,
          message: ''
        } : {
          valid: false,
          message: 'Mật khẩu phải có ít nhất 8 ký tự'
        };
      default:
        return {
          valid: true,
          message: ''
        };
    }
  };
  // Log security events
  const logSecurityEvent = (event: string, severity: 'info' | 'warning' | 'error') => {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      event,
      severity,
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    // In a real application, send to server
    console.log('Security Event:', logEntry);
    // For high severity events, notify user
    if (severity === 'error') {
      toast.error(`Cảnh báo bảo mật: ${event}`);
    }
  };
  return {
    csrfToken,
    isLockedOut,
    recordLoginAttempt,
    validateInput,
    sanitizeInput,
    logSecurityEvent
  };
};
// Security headers component
export const SecurityHeaders = () => {
  useEffect(() => {
    // These would normally be set server-side, but we're simulating them here
    const metaCSP = document.createElement('meta');
    metaCSP.httpEquiv = 'Content-Security-Policy';
    metaCSP.content = "default-src 'self'; script-src 'self'; object-src 'none'";
    const metaXFO = document.createElement('meta');
    metaXFO.httpEquiv = 'X-Frame-Options';
    metaXFO.content = 'DENY';
    const metaXSS = document.createElement('meta');
    metaXSS.httpEquiv = 'X-XSS-Protection';
    metaXSS.content = '1; mode=block';
    document.head.appendChild(metaCSP);
    document.head.appendChild(metaXFO);
    document.head.appendChild(metaXSS);
    return () => {
      document.head.removeChild(metaCSP);
      document.head.removeChild(metaXFO);
      document.head.removeChild(metaXSS);
    };
  }, []);
  return null;
};
// Session timeout manager
export const useSessionTimeout = (timeoutMinutes: number = 30) => {
  const [lastActivity, setLastActivity] = useState<number>(Date.now());
  const [showWarning, setShowWarning] = useState<boolean>(false);
  useEffect(() => {
    const updateActivity = () => {
      setLastActivity(Date.now());
      setShowWarning(false);
    };
    // Track user activity
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('click', updateActivity);
    window.addEventListener('scroll', updateActivity);
    // Check session timeout
    const interval = setInterval(() => {
      const now = Date.now();
      const timeoutMs = timeoutMinutes * 60 * 1000;
      const timeSinceActivity = now - lastActivity;
      // Show warning 5 minutes before timeout
      if (timeSinceActivity > timeoutMs - 5 * 60 * 1000 && !showWarning) {
        setShowWarning(true);
        toast.warning('Phiên làm việc sắp hết hạn. Vui lòng tiếp tục hoạt động để duy trì phiên.');
      }
      // Logout on timeout
      if (timeSinceActivity > timeoutMs) {
        // In a real app, call logout function here
        toast.error('Phiên làm việc đã hết hạn vì không hoạt động. Vui lòng đăng nhập lại.');
      }
    }, 60000); // Check every minute
    return () => {
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('click', updateActivity);
      window.removeEventListener('scroll', updateActivity);
      clearInterval(interval);
    };
  }, [lastActivity, showWarning, timeoutMinutes]);
  return {
    showWarning
  };
};