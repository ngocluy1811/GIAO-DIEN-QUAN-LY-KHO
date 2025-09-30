import React from 'react';
import { toast } from 'sonner';
import SocketService from './SocketService';
export interface User {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  status?: 'online' | 'offline' | 'away';
  lastActive?: string;
}
export interface Message {
  id: string;
  sender: string;
  senderName?: string;
  senderRole?: string;
  recipient: string;
  content: string;
  timestamp: string;
  read: boolean;
  starred: boolean;
}
class MessageService {
  private static instance: MessageService;
  private socketService: SocketService;
  private mockUsers: User[] = []; // Will be populated from API
  private mockMessages: Record<string, Message[]> = {};
  private constructor() {
    this.socketService = SocketService.getInstance();
    this.initMockMessages();
  }
  private initMockMessages() {
    // No mock messages - will be loaded from API
    this.mockMessages = {};
  }
  public static getInstance(): MessageService {
    if (!MessageService.instance) {
      MessageService.instance = new MessageService();
    }
    return MessageService.instance;
  }
  public getUsers(): User[] {
    return this.mockUsers;
  }
  public getUserById(userId: string): User | undefined {
    return this.mockUsers.find(user => user.id === userId);
  }
  public getMessages(userId: string): Message[] {
    return this.mockMessages[userId] || [];
  }
  public getConversations(userId: string): {
    user: User;
    lastMessage: Message;
    unreadCount: number;
  }[] {
    const messages = this.getMessages(userId);
    const conversations: Record<string, {
      user: User;
      lastMessage: Message;
      unreadCount: number;
    }> = {};
    // Group messages by conversation partner
    messages.forEach(message => {
      const partnerId = message.sender === userId ? message.recipient : message.sender;
      if (!conversations[partnerId]) {
        const partner = this.getUserById(partnerId);
        if (!partner) return;
        conversations[partnerId] = {
          user: partner,
          lastMessage: message,
          unreadCount: message.sender !== userId && !message.read ? 1 : 0
        };
      } else {
        // Update last message if this one is newer
        if (new Date(message.timestamp) > new Date(conversations[partnerId].lastMessage.timestamp)) {
          conversations[partnerId].lastMessage = message;
        }
        // Count unread messages
        if (message.sender !== userId && !message.read) {
          conversations[partnerId].unreadCount++;
        }
      }
    });
    // Convert to array and sort by last message timestamp
    return Object.values(conversations).sort((a, b) => new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime());
  }
  public sendMessage(from: string, to: string, content: string): Promise<Message> {
    return new Promise(resolve => {
      // In a real app, this would be sent via socket and stored in a database
      const newMessage: Message = {
        id: `msg_${Date.now()}`,
        sender: from,
        recipient: to,
        content,
        timestamp: new Date().toISOString(),
        read: false,
        starred: false
      };
      // Add sender info
      const sender = this.getUserById(from);
      if (sender) {
        newMessage.senderName = sender.name;
        newMessage.senderRole = sender.role;
      }
      // Add to mock messages
      if (!this.mockMessages[from]) {
        this.mockMessages[from] = [];
      }
      this.mockMessages[from].push(newMessage);
      // If socket is connected, send via socket
      if (this.socketService.isConnected()) {
        this.socketService.sendMessage(to, content);
      }
      // Simulate server delay
      setTimeout(() => {
        resolve(newMessage);
      }, 300);
    });
  }
  public markAsRead(userId: string, messageId: string): Promise<boolean> {
    return new Promise(resolve => {
      const messages = this.getMessages(userId);
      const messageIndex = messages.findIndex(m => m.id === messageId);
      if (messageIndex >= 0) {
        messages[messageIndex].read = true;
        this.mockMessages[userId] = [...messages];
        resolve(true);
      } else {
        resolve(false);
      }
    });
  }
  public markAllAsRead(userId: string, fromUserId?: string): Promise<boolean> {
    return new Promise(resolve => {
      const messages = this.getMessages(userId);
      let updated = false;
      messages.forEach(message => {
        if (message.sender !== userId && !message.read) {
          if (!fromUserId || message.sender === fromUserId) {
            message.read = true;
            updated = true;
          }
        }
      });
      if (updated) {
        this.mockMessages[userId] = [...messages];
      }
      resolve(updated);
    });
  }
  public toggleStar(userId: string, messageId: string): Promise<boolean> {
    return new Promise(resolve => {
      const messages = this.getMessages(userId);
      const messageIndex = messages.findIndex(m => m.id === messageId);
      if (messageIndex >= 0) {
        messages[messageIndex].starred = !messages[messageIndex].starred;
        this.mockMessages[userId] = [...messages];
        resolve(true);
      } else {
        resolve(false);
      }
    });
  }
  public deleteMessage(userId: string, messageId: string): Promise<boolean> {
    return new Promise(resolve => {
      const messages = this.getMessages(userId);
      const filteredMessages = messages.filter(m => m.id !== messageId);
      if (filteredMessages.length < messages.length) {
        this.mockMessages[userId] = filteredMessages;
        resolve(true);
      } else {
        resolve(false);
      }
    });
  }
}
export default MessageService;