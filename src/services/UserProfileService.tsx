import React from 'react';
import { toast } from 'sonner';
// Interface for user profile data
export interface UserProfile {
  username: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  department: string;
  position: string;
  bio: string;
  avatar: string;
}
class UserProfileService {
  private static instance: UserProfileService;
  private constructor() {
    // Private constructor for singleton pattern
  }
  public static getInstance(): UserProfileService {
    if (!UserProfileService.instance) {
      UserProfileService.instance = new UserProfileService();
    }
    return UserProfileService.instance;
  }
  // Get user profile from local storage or return default profile
  public getUserProfile(userId: string): UserProfile {
    const storedProfile = localStorage.getItem(`userProfile_${userId}`);
    if (storedProfile) {
      return JSON.parse(storedProfile);
    }
    // Return default profile if not found
    return {
      username: userId,
      fullName: 'Người dùng',
      email: `${userId.toLowerCase()}@example.com`,
      phone: '',
      address: '',
      department: 'Chưa cập nhật',
      position: 'Nhân viên',
      bio: '',
      avatar: ''
    };
  }
  // Update user profile
  public updateUserProfile(userId: string, profile: UserProfile): boolean {
    try {
      // In a real app, this would be an API call
      localStorage.setItem(`userProfile_${userId}`, JSON.stringify(profile));
      return true;
    } catch (error) {
      console.error('Error updating user profile:', error);
      return false;
    }
  }
  // Update user avatar
  public updateAvatar(userId: string, file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      // In a real app, this would upload to a server
      // For now, we'll use FileReader to convert to base64
      const reader = new FileReader();
      reader.onload = e => {
        try {
          const avatarUrl = e.target?.result as string;
          const profile = this.getUserProfile(userId);
          profile.avatar = avatarUrl;
          this.updateUserProfile(userId, profile);
          resolve(avatarUrl);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = error => {
        reject(error);
      };
      reader.readAsDataURL(file);
    });
  }
  // Change password
  public changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
    return new Promise(resolve => {
      // In a real app, this would be an API call to validate current password and update
      // For demo purposes, we'll simulate a successful change after a short delay
      setTimeout(() => {
        // Simulate password validation (in real app would verify against stored password)
        if (currentPassword === 'password') {
          toast.success('Mật khẩu đã được thay đổi thành công');
          resolve(true);
        } else {
          toast.error('Mật khẩu hiện tại không chính xác');
          resolve(false);
        }
      }, 800);
    });
  }
}
export default UserProfileService;