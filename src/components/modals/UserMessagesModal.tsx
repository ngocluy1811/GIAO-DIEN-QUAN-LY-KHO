import React, { useEffect, useState, useRef } from 'react';
import { XIcon, SendIcon, Search, UserIcon, CheckIcon, TrashIcon, ArchiveIcon, StarIcon, PhoneIcon, VideoIcon } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { toast } from 'sonner';
import MessageService, { Message, User } from '../../services/MessageService';
import { useSocket } from '../../services/SocketService';
interface UserMessagesModalProps {
  onClose: () => void;
}
const UserMessagesModal: React.FC<UserMessagesModalProps> = ({
  onClose
}) => {
  const {
    currentUser
  } = useUser();
  const userId = currentUser?.username || 'admin';
  const messageService = MessageService.getInstance();
  const {
    isConnected,
    sendMessage: sendSocketMessage,
    on,
    off
  } = useSocket(userId);
  // State
  const [activeTab, setActiveTab] = useState<'inbox' | 'sent' | 'starred'>('inbox');
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [conversations, setConversations] = useState<{
    user: User;
    lastMessage: Message;
    unreadCount: number;
  }[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newMessageContent, setNewMessageContent] = useState('');
  const [newMessageRecipient, setNewMessageRecipient] = useState('');
  const [recipientOptions, setRecipientOptions] = useState<User[]>([]);
  const [isComposing, setIsComposing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [conversationMessages, setConversationMessages] = useState<Message[]>([]);
  const [replyContent, setReplyContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      // Load users
      const userList = messageService.getUsers();
      setUsers(userList);
      setRecipientOptions(userList.filter(u => u.id !== userId));
      // Load messages
      const messageList = messageService.getMessages(userId);
      setMessages(messageList);
      // Load conversations
      const conversationList = messageService.getConversations(userId);
      setConversations(conversationList);
      setIsLoading(false);
    };
    loadData();
  }, [userId]);
  // Setup socket message handlers
  useEffect(() => {
    const handleMessageReceived = (data: any) => {
      // Add the new message to our state
      const newMessage: Message = {
        id: data.id,
        sender: data.from,
        recipient: data.to,
        content: data.content,
        timestamp: data.timestamp,
        read: false,
        starred: false
      };
      // Add sender info
      const sender = messageService.getUserById(data.from);
      if (sender) {
        newMessage.senderName = sender.name;
        newMessage.senderRole = sender.role;
      }
      setMessages(prev => [newMessage, ...prev]);
      // Update conversations
      const updatedConversations = [...conversations];
      const existingConversation = updatedConversations.find(c => c.user.id === data.from);
      if (existingConversation) {
        existingConversation.lastMessage = newMessage;
        existingConversation.unreadCount++;
        // Move to top
        const index = updatedConversations.indexOf(existingConversation);
        if (index > 0) {
          updatedConversations.splice(index, 1);
          updatedConversations.unshift(existingConversation);
        }
      } else {
        const sender = messageService.getUserById(data.from);
        if (sender) {
          updatedConversations.unshift({
            user: sender,
            lastMessage: newMessage,
            unreadCount: 1
          });
        }
      }
      setConversations(updatedConversations);
      // If we're in a conversation with this user, update the conversation messages
      if (selectedUser?.id === data.from) {
        setConversationMessages(prev => [...prev, newMessage]);
        scrollToBottom();
        // Mark as read
        messageService.markAsRead(userId, newMessage.id);
      } else {
        // Show toast notification
        toast(sender?.name || data.from, {
          description: data.content.length > 50 ? data.content.substring(0, 50) + '...' : data.content,
          action: {
            label: 'Xem',
            onClick: () => {
              const user = messageService.getUserById(data.from);
              if (user) {
                handleUserSelect(user);
              }
            }
          }
        });
      }
    };
    const handleTypingStatus = (data: any) => {
      if (data.from === selectedUser?.id) {
        setIsTyping(data.isTyping);
      }
    };
    // Register socket handlers
    on('message:received', handleMessageReceived);
    on('user:typing', handleTypingStatus);
    // Cleanup
    return () => {
      off('message:received', handleMessageReceived);
      off('user:typing', handleTypingStatus);
    };
  }, [on, off, userId, selectedUser, conversations]);
  // Scroll to bottom when conversation messages change
  useEffect(() => {
    scrollToBottom();
  }, [conversationMessages]);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  };
  // Filter messages based on active tab and search term
  const filteredMessages = messages.filter(message => {
    // Filter by search term
    if (searchTerm) {
      const content = message.content.toLowerCase();
      const sender = message.senderName?.toLowerCase() || '';
      if (!content.includes(searchTerm.toLowerCase()) && !sender.includes(searchTerm.toLowerCase())) {
        return false;
      }
    }
    // Filter by tab
    if (activeTab === 'inbox') {
      return message.recipient === userId;
    }
    if (activeTab === 'sent') {
      return message.sender === userId;
    }
    if (activeTab === 'starred') {
      return message.starred;
    }
    return true;
  });
  // Filter conversations based on search term
  const filteredConversations = conversations.filter(conversation => {
    if (!searchTerm) return true;
    const name = conversation.user.name.toLowerCase();
    const lastMessage = conversation.lastMessage.content.toLowerCase();
    return name.includes(searchTerm.toLowerCase()) || lastMessage.includes(searchTerm.toLowerCase());
  });
  // Handle user selection for conversation view
  const handleUserSelect = async (user: User) => {
    setSelectedUser(user);
    setSelectedMessage(null);
    setIsComposing(false);
    // Get all messages between current user and selected user
    const userMessages = messages.filter(m => m.sender === userId && m.recipient === user.id || m.sender === user.id && m.recipient === userId).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    setConversationMessages(userMessages);
    // Mark all messages from this user as read
    await messageService.markAllAsRead(userId, user.id);
    // Update conversations to reflect read messages
    setConversations(prev => prev.map(c => c.user.id === user.id ? {
      ...c,
      unreadCount: 0
    } : c));
  };
  const handleMessageClick = async (message: Message) => {
    setSelectedMessage(message);
    setSelectedUser(null);
    setIsComposing(false);
    // Mark message as read
    if (!message.read && message.recipient === userId) {
      await messageService.markAsRead(userId, message.id);
      // Update messages state
      setMessages(prev => prev.map(m => m.id === message.id ? {
        ...m,
        read: true
      } : m));
      // Update conversations
      const updatedConversations = [...conversations];
      const conversation = updatedConversations.find(c => c.user.id === message.sender);
      if (conversation && conversation.lastMessage.id === message.id) {
        conversation.unreadCount = Math.max(0, conversation.unreadCount - 1);
        setConversations(updatedConversations);
      }
    }
  };
  const handleStarMessage = async (messageId: number | string) => {
    const result = await messageService.toggleStar(userId, messageId.toString());
    if (result) {
      // Update messages state
      setMessages(prev => prev.map(m => m.id === messageId ? {
        ...m,
        starred: !m.starred
      } : m));
      // Update selected message if needed
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(prev => prev ? {
          ...prev,
          starred: !prev.starred
        } : null);
      }
      // Update conversation messages if needed
      setConversationMessages(prev => prev.map(m => m.id === messageId ? {
        ...m,
        starred: !m.starred
      } : m));
    }
  };
  const handleDeleteMessage = async (messageId: number | string) => {
    const result = await messageService.deleteMessage(userId, messageId.toString());
    if (result) {
      toast.success('Đã xóa tin nhắn');
      // Update messages state
      const updatedMessages = messages.filter(m => m.id !== messageId);
      setMessages(updatedMessages);
      // Clear selected message if needed
      if (selectedMessage?.id === messageId) {
        setSelectedMessage(null);
      }
      // Update conversation messages if needed
      setConversationMessages(prev => prev.filter(m => m.id !== messageId));
      // Update conversations
      const updatedConversations = messageService.getConversations(userId);
      setConversations(updatedConversations);
    }
  };
  const handleSendMessage = async () => {
    if (!newMessageContent.trim()) return;
    if (isComposing) {
      // Sending a new message
      if (!newMessageRecipient) {
        toast.error('Vui lòng chọn người nhận');
        return;
      }
      const recipientUser = users.find(u => u.id === newMessageRecipient);
      if (!recipientUser) {
        toast.error('Người nhận không hợp lệ');
        return;
      }
      try {
        const sentMessage = await messageService.sendMessage(userId, newMessageRecipient, newMessageContent);
        // Update messages state
        setMessages(prev => [sentMessage, ...prev]);
        // Update conversations
        const updatedConversations = messageService.getConversations(userId);
        setConversations(updatedConversations);
        // Switch to conversation with this user
        handleUserSelect(recipientUser);
        setNewMessageContent('');
        setNewMessageRecipient('');
        setIsComposing(false);
        toast.success('Tin nhắn đã được gửi');
      } catch (error) {
        toast.error('Không thể gửi tin nhắn');
        console.error(error);
      }
    } else if (selectedUser) {
      // Replying in a conversation
      try {
        const sentMessage = await messageService.sendMessage(userId, selectedUser.id, newMessageContent);
        // Update messages state
        setMessages(prev => [sentMessage, ...prev]);
        // Update conversation messages
        setConversationMessages(prev => [...prev, sentMessage]);
        // Update conversations
        const updatedConversations = [...conversations];
        const conversation = updatedConversations.find(c => c.user.id === selectedUser.id);
        if (conversation) {
          conversation.lastMessage = sentMessage;
          // Move to top
          const index = updatedConversations.indexOf(conversation);
          if (index > 0) {
            updatedConversations.splice(index, 1);
            updatedConversations.unshift(conversation);
          }
          setConversations(updatedConversations);
        }
        setNewMessageContent('');
        scrollToBottom();
        // Send via socket if connected
        if (isConnected) {
          sendSocketMessage(selectedUser.id, newMessageContent);
        }
      } catch (error) {
        toast.error('Không thể gửi tin nhắn');
        console.error(error);
      }
    }
  };
  const handleReply = () => {
    if (!replyContent.trim() || !selectedMessage) return;
    const recipientId = selectedMessage.sender === userId ? selectedMessage.recipient : selectedMessage.sender;
    messageService.sendMessage(userId, recipientId, replyContent).then(message => {
      // Update messages state
      setMessages(prev => [message, ...prev]);
      // Update conversations
      const updatedConversations = messageService.getConversations(userId);
      setConversations(updatedConversations);
      setReplyContent('');
      toast.success('Phản hồi đã được gửi');
      // Send via socket if connected
      if (isConnected) {
        sendSocketMessage(recipientId, replyContent);
      }
    }).catch(error => {
      toast.error('Không thể gửi phản hồi');
      console.error(error);
    });
  };
  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessageContent(e.target.value);
    // Send typing status via socket
    if (selectedUser && isConnected) {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
      // Send typing = true
      // This could be throttled in a production app
      sendSocketMessage(selectedUser.id, 'typing:true');
      // Set timeout to send typing = false after 2 seconds
      const timeout = setTimeout(() => {
        sendSocketMessage(selectedUser.id, 'typing:false');
      }, 2000);
      setTypingTimeout(timeout);
    }
  };
  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) {
      // Today, show time only
      return date.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (diffDays === 1) {
      // Yesterday
      return 'Hôm qua, ' + date.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (diffDays < 7) {
      // This week
      return date.toLocaleDateString('vi-VN', {
        weekday: 'long'
      }) + ', ' + date.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      // Older
      return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-indigo-50">
          <h2 className="text-lg font-medium text-indigo-800">Tin nhắn</h2>
          <div className="flex items-center">
            {isConnected ? <span className="flex items-center text-green-600 mr-4 text-sm">
                <span className="w-2 h-2 bg-green-600 rounded-full mr-1"></span>
                Đã kết nối
              </span> : <span className="flex items-center text-orange-600 mr-4 text-sm">
                <span className="w-2 h-2 bg-orange-600 rounded-full mr-1"></span>
                Đang kết nối...
              </span>}
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <XIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-80 border-r border-gray-200 bg-gray-50 flex flex-col">
            <div className="p-3">
              <button onClick={() => {
              setIsComposing(true);
              setSelectedMessage(null);
              setSelectedUser(null);
            }} className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 flex items-center justify-center">
                <SendIcon className="h-4 w-4 mr-2" />
                Soạn tin nhắn
              </button>
            </div>
            <div className="border-b border-gray-200">
              <div className="flex">
                <button className={`flex-1 py-2 text-center text-sm font-medium ${activeTab === 'inbox' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('inbox')}>
                  Hộp thư đến
                </button>
                <button className={`flex-1 py-2 text-center text-sm font-medium ${activeTab === 'sent' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('sent')}>
                  Đã gửi
                </button>
                <button className={`flex-1 py-2 text-center text-sm font-medium ${activeTab === 'starred' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab('starred')}>
                  Đánh dấu sao
                </button>
              </div>
            </div>
            <div className="p-3 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input type="text" placeholder="Tìm kiếm tin nhắn..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
            </div>
            <div className="overflow-y-auto flex-1">
              {isLoading ? <div className="p-4 text-center text-gray-500">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-500 mx-auto mb-2"></div>
                  Đang tải...
                </div> : <>
                  {/* Show conversations if no specific view is active */}
                  {!selectedMessage && !isComposing && !selectedUser && <div>
                      <h3 className="px-3 pt-2 pb-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Cuộc trò chuyện
                      </h3>
                      {filteredConversations.length === 0 ? <div className="p-4 text-center text-gray-500">
                          Không có cuộc trò chuyện nào
                        </div> : filteredConversations.map(conversation => <div key={conversation.user.id} className={`p-3 border-b border-gray-200 cursor-pointer ${selectedUser?.id === conversation.user.id ? 'bg-indigo-50' : 'hover:bg-gray-100'}`} onClick={() => handleUserSelect(conversation.user)}>
                            <div className="flex items-start">
                              <div className="flex-shrink-0 mr-3 relative">
                                {conversation.user.avatar ? <img src={conversation.user.avatar} alt={conversation.user.name} className="w-10 h-10 rounded-full object-cover" /> : <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                    <UserIcon className="h-5 w-5 text-indigo-600" />
                                  </div>}
                                {conversation.user.status === 'online' && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>}
                                {conversation.user.status === 'away' && <span className="absolute bottom-0 right-0 w-3 h-3 bg-yellow-500 border-2 border-white rounded-full"></span>}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {conversation.user.name}
                                    {conversation.unreadCount > 0 && <span className="ml-2 bg-indigo-600 text-white text-xs rounded-full px-1.5 py-0.5">
                                        {conversation.unreadCount}
                                      </span>}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {formatMessageTime(conversation.lastMessage.timestamp)}
                                  </p>
                                </div>
                                <p className="text-xs text-gray-500">
                                  {conversation.user.role}
                                </p>
                                <p className="text-sm text-gray-600 truncate mt-1">
                                  {conversation.lastMessage.sender === userId ? <span className="text-gray-400">Bạn: </span> : null}
                                  {conversation.lastMessage.content}
                                </p>
                              </div>
                            </div>
                          </div>)}
                    </div>}
                  {/* Show message list for specific tabs */}
                  {!selectedUser && !isComposing && <>
                      {filteredMessages.map(message => <div key={message.id} className={`p-3 border-b border-gray-200 cursor-pointer ${selectedMessage?.id === message.id ? 'bg-indigo-50' : ''} ${!message.read && message.recipient === userId ? 'bg-blue-50' : 'hover:bg-gray-100'}`} onClick={() => handleMessageClick(message)}>
                          <div className="flex justify-between items-start">
                            <div className="font-medium text-sm">
                              {message.sender === userId ? `Đến: ${messageService.getUserById(message.recipient)?.name || message.recipient}` : message.senderName || message.sender}
                              {!message.read && message.recipient === userId && <span className="ml-2 w-2 h-2 inline-block bg-blue-500 rounded-full"></span>}
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatMessageTime(message.timestamp)}
                            </div>
                          </div>
                          <div className="text-xs text-gray-500 mb-1">
                            {message.sender === userId ? 'Đã gửi' : message.senderRole || ''}
                            {message.starred && <StarIcon className="h-3 w-3 text-yellow-500 inline ml-1" />}
                          </div>
                          <div className="text-sm text-gray-600 truncate">
                            {message.content}
                          </div>
                        </div>)}
                      {filteredMessages.length === 0 && <div className="p-4 text-center text-gray-500">
                          Không có tin nhắn nào
                        </div>}
                    </>}
                </>}
            </div>
          </div>
          {/* Main content */}
          <div className="flex-1 flex flex-col">
            {selectedMessage ? <>
                <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between">
                  <div>
                    <h3 className="font-medium">
                      {selectedMessage.sender === userId ? `Đến: ${messageService.getUserById(selectedMessage.recipient)?.name || selectedMessage.recipient}` : selectedMessage.senderName || selectedMessage.sender}
                    </h3>
                    <div className="text-xs text-gray-500">
                      {selectedMessage.sender === userId ? 'Đã gửi' : selectedMessage.senderRole || ''}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button onClick={() => handleStarMessage(selectedMessage.id)} className={`p-1 rounded-full ${selectedMessage.starred ? 'text-yellow-500 hover:text-yellow-600' : 'text-gray-400 hover:text-gray-600'}`} title={selectedMessage.starred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao'}>
                      <StarIcon className="h-5 w-5" />
                    </button>
                    <button className="p-1 text-gray-400 hover:text-gray-600 rounded-full" title="Lưu trữ">
                      <ArchiveIcon className="h-5 w-5" />
                    </button>
                    <button onClick={() => handleDeleteMessage(selectedMessage.id)} className="p-1 text-gray-400 hover:text-red-600 rounded-full" title="Xóa">
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                <div className="p-4 flex-1 overflow-y-auto">
                  <div className="mb-4">
                    <div className="text-sm text-gray-500">
                      {formatMessageTime(selectedMessage.timestamp)}
                    </div>
                  </div>
                  <div className="text-gray-800 whitespace-pre-line">
                    {selectedMessage.content}
                  </div>
                </div>
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                  <div className="flex items-center">
                    <input type="text" placeholder="Viết trả lời..." value={replyContent} onChange={e => setReplyContent(e.target.value)} className="flex-1 border border-gray-300 rounded-l-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500" onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleReply();
                  }
                }} />
                    <button className="bg-indigo-600 text-white py-2 px-4 rounded-r-md hover:bg-indigo-700" onClick={handleReply}>
                      Gửi
                    </button>
                  </div>
                </div>
              </> : isComposing ? <div className="flex-1 flex flex-col">
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                  <h3 className="font-medium">Soạn tin nhắn mới</h3>
                </div>
                <div className="p-4 flex-1 overflow-y-auto">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Người nhận
                    </label>
                    <select value={newMessageRecipient} onChange={e => setNewMessageRecipient(e.target.value)} className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="">Chọn người nhận...</option>
                      {recipientOptions.map(user => <option key={user.id} value={user.id}>
                          {user.name} ({user.role})
                        </option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nội dung
                    </label>
                    <textarea value={newMessageContent} onChange={e => setNewMessageContent(e.target.value)} placeholder="Nhập nội dung tin nhắn..." rows={10} className="w-full border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
                <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-between">
                  <button onClick={() => setIsComposing(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100">
                    Hủy
                  </button>
                  <button onClick={handleSendMessage} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                    Gửi
                  </button>
                </div>
              </div> : selectedUser ? <>
                <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                  <div className="flex items-center">
                    {selectedUser.avatar ? <img src={selectedUser.avatar} alt={selectedUser.name} className="w-10 h-10 rounded-full object-cover mr-3" /> : <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mr-3">
                        <UserIcon className="h-5 w-5 text-indigo-600" />
                      </div>}
                    <div>
                      <h3 className="font-medium">{selectedUser.name}</h3>
                      <div className="text-xs text-gray-500 flex items-center">
                        {selectedUser.status === 'online' ? <span className="flex items-center text-green-600">
                            <span className="w-2 h-2 bg-green-600 rounded-full mr-1"></span>
                            Đang trực tuyến
                          </span> : selectedUser.status === 'away' ? <span className="flex items-center text-yellow-600">
                            <span className="w-2 h-2 bg-yellow-600 rounded-full mr-1"></span>
                            Đang chờ
                          </span> : <span className="flex items-center text-gray-500">
                            <span className="w-2 h-2 bg-gray-400 rounded-full mr-1"></span>
                            Ngoại tuyến
                            {selectedUser.lastActive && ` - Hoạt động ${selectedUser.lastActive}`}
                          </span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button className="p-2 text-gray-500 hover:text-indigo-600 rounded-full" title="Gọi thoại">
                      <PhoneIcon className="h-5 w-5" />
                    </button>
                    <button className="p-2 text-gray-500 hover:text-indigo-600 rounded-full" title="Gọi video">
                      <VideoIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 bg-gray-100">
                  <div className="space-y-4">
                    {conversationMessages.length === 0 ? <div className="text-center text-gray-500 my-8">
                        Chưa có tin nhắn. Hãy bắt đầu cuộc trò chuyện!
                      </div> : conversationMessages.map(message => <div key={message.id} className={`flex ${message.sender === userId ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] rounded-lg p-3 ${message.sender === userId ? 'bg-indigo-600 text-white' : 'bg-white text-gray-800 border border-gray-200'}`}>
                            <div className="text-sm">{message.content}</div>
                            <div className={`text-xs mt-1 ${message.sender === userId ? 'text-indigo-200' : 'text-gray-500'}`}>
                              {formatMessageTime(message.timestamp)}
                              {message.sender === userId && <CheckIcon className="h-3 w-3 inline ml-1" />}
                            </div>
                          </div>
                        </div>)}
                    {isTyping && <div className="flex justify-start">
                        <div className="bg-white text-gray-800 border border-gray-200 rounded-lg p-3">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{
                        animationDelay: '0.2s'
                      }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{
                        animationDelay: '0.4s'
                      }}></div>
                          </div>
                        </div>
                      </div>}
                    <div ref={messagesEndRef} />
                  </div>
                </div>
                <div className="p-3 border-t border-gray-200 bg-white">
                  <div className="flex items-center">
                    <input type="text" placeholder="Nhập tin nhắn..." value={newMessageContent} onChange={handleTyping} className="flex-1 border border-gray-300 rounded-l-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500" onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }} />
                    <button onClick={handleSendMessage} className="bg-indigo-600 text-white py-2 px-4 rounded-r-md hover:bg-indigo-700 flex items-center">
                      <SendIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </> : <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="mb-3">
                    <SendIcon className="h-12 w-12 mx-auto text-gray-300" />
                  </div>
                  <p>Chọn một tin nhắn hoặc soạn tin nhắn mới</p>
                </div>
              </div>}
          </div>
        </div>
      </div>
    </div>;
};
export default UserMessagesModal;