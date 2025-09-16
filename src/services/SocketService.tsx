import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
// Mock Socket interface to replace socket.io types
interface MockSocket {
  id: string;
  connected: boolean;
  on: (event: string, callback: Function) => void;
  emit: (event: string, data: any, callback?: Function) => void;
  disconnect: () => void;
}
// Mock Socket.IO service that doesn't require the socket.io-client library
class SocketService {
  private static instance: SocketService;
  private socket: MockSocket | null = null;
  private listeners: Map<string, Function[]> = new Map();
  private connected: boolean = false;
  private userId: string | null = null;
  private mockCallbacks: Map<string, Function> = new Map();
  private reconnectInterval: any = null;
  private constructor() {
    // Private constructor for singleton pattern
  }
  public static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }
  public connect(userId: string): void {
    if (this.socket) {
      this.disconnect();
    }
    this.userId = userId;
    // Create a mock socket instead of using socket.io
    this.socket = {
      id: `mock_socket_${Math.random().toString(36).substring(2, 9)}`,
      connected: true,
      on: (event: string, callback: Function) => {
        this.mockCallbacks.set(event, callback);
      },
      emit: (event: string, data: any, callback?: Function) => {
        // Simulate server response
        setTimeout(() => {
          if (callback) {
            callback({
              success: true
            });
          }
        }, 100);
      },
      disconnect: () => {
        this.connected = false;
      }
    };
    this.connected = true;
    console.log('Mock socket connected:', this.socket.id);
    toast.success('Kết nối tin nhắn thành công');
    // Simulate occasional disconnects and reconnects for realism
    this.reconnectInterval = setInterval(() => {
      if (Math.random() > 0.95) {
        this.connected = false;
        console.log('Mock socket disconnected');
        setTimeout(() => {
          this.connected = true;
          console.log('Mock socket reconnected');
        }, 2000);
      }
    }, 30000);
  }
  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      this.userId = null;
    }
    if (this.reconnectInterval) {
      clearInterval(this.reconnectInterval);
      this.reconnectInterval = null;
    }
  }
  public isConnected(): boolean {
    return this.connected;
  }
  public getCurrentUserId(): string | null {
    return this.userId;
  }
  public sendMessage(to: string, content: string): void {
    if (!this.socket || !this.connected) {
      toast.error('Không thể gửi tin nhắn, mất kết nối');
      return;
    }
    const message = {
      from: this.userId,
      to,
      content,
      timestamp: new Date().toISOString(),
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    // Simulate sending message
    this.socket.emit('message:send', message, (status: any) => {
      if (status.success) {
        this.emit('message:sent', {
          message,
          status
        });
      } else {
        toast.error('Không thể gửi tin nhắn: ' + status.error);
      }
    });
    // For demo purposes, simulate receiving a reply after a delay
    if (content !== 'typing:true' && content !== 'typing:false') {
      setTimeout(() => {
        // 30% chance of getting a reply
        if (Math.random() > 0.7 && this.connected) {
          const reply = {
            from: to,
            to: this.userId,
            content: `Đã nhận tin nhắn của bạn: "${content.substring(0, 20)}${content.length > 20 ? '...' : ''}"`,
            timestamp: new Date().toISOString(),
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          };
          this.emit('message:received', reply);
        }
      }, 2000 + Math.random() * 3000);
    } else if (content === 'typing:true') {
      // Simulate typing indicator
      this.emit('user:typing', {
        from: to,
        isTyping: true
      });
      // Auto turn off after a while
      setTimeout(() => {
        this.emit('user:typing', {
          from: to,
          isTyping: false
        });
      }, 3000);
    }
  }
  public sendTypingStatus(to: string, isTyping: boolean): void {
    if (!this.socket || !this.connected) return;
    // Simulate sending typing status
    this.socket.emit('user:typing', {
      from: this.userId,
      to,
      isTyping
    });
  }
  public on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }
  public off(event: string, callback: Function): void {
    if (!this.listeners.has(event)) return;
    const callbacks = this.listeners.get(event) || [];
    const index = callbacks.indexOf(callback);
    if (index !== -1) {
      callbacks.splice(index, 1);
      this.listeners.set(event, callbacks);
    }
  }
  private emit(event: string, data: any): void {
    if (!this.listeners.has(event)) return;
    const callbacks = this.listeners.get(event) || [];
    callbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in socket event handler for ${event}:`, error);
      }
    });
  }
}
// React Hook to use socket in components
export const useSocket = (userId?: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const socketService = SocketService.getInstance();
  useEffect(() => {
    if (userId) {
      socketService.connect(userId);
      setIsConnected(socketService.isConnected());
      const checkConnection = setInterval(() => {
        setIsConnected(socketService.isConnected());
      }, 1000);
      return () => {
        clearInterval(checkConnection);
        socketService.disconnect();
      };
    }
  }, [userId]);
  return {
    isConnected,
    sendMessage: (to: string, content: string) => socketService.sendMessage(to, content),
    sendTypingStatus: (to: string, isTyping: boolean) => socketService.sendTypingStatus(to, isTyping),
    on: (event: string, callback: Function) => socketService.on(event, callback),
    off: (event: string, callback: Function) => socketService.off(event, callback),
    disconnect: () => socketService.disconnect()
  };
};
export default SocketService;