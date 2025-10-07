import React, { useState, createContext, useContext, useEffect } from 'react';
import { apiService } from '../services/ApiService';

// Define the shape of our user context
type UserContextType = {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  role: string | null;
  setRole: (role: string | null) => void;
  login: (credentials: { username: string; password: string }) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  isInitialized: boolean;
};

// Define the User type
type User = {
  id: number;
  username: string;
  role: string;
  fullName: string;
  email: string;
  department: string;
  isActive: boolean;
};
// Create the context with a default value
const UserContext = createContext<UserContextType>({
  currentUser: null,
  setCurrentUser: () => {},
  role: null,
  setRole: () => {},
  login: async () => false,
  logout: () => {},
  isLoading: false,
  isInitialized: false
});

// Create a provider component
export const UserProvider = ({
  children
}: {
  children: React.ReactNode;
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
      try {
        apiService.setToken(token);
        const user = JSON.parse(userData);
        setCurrentUser(user);
        setRole(user.role);
      } catch (error) {
        console.error('❌ UserContext: Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('userData');
      }
    }
    
    // Mark as initialized after checking localStorage
    setIsInitialized(true);
  }, []);

  const login = async (credentials: { username: string; password: string }): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiService.login(credentials);
      
      // Check if response has success property and is successful
      if (!response || !(response as any).success) {
        // console.error('❌ UserContext: Login failed:', (response as any)?.message || 'Unknown error');
        return false; // Return false for failed login
      }
      
      // Check if response has required properties
      if (!response.token || !response.user) {
        // console.error('❌ UserContext: Invalid response structure:', response);
        return false; // Return false instead of throwing error
      }
      
      apiService.setToken(response.token);
      
      const userData = {
        id: response.user.id,
        username: response.user.username,
        role: response.user.role,
        fullName: response.user.fullName,
        email: response.user.email,
        department: response.user.departmentName || (response.user as any).department || '',
        isActive: true
      };
      
      setCurrentUser(userData);
      setRole(response.user.role);
      
      // Save user data to localStorage
      localStorage.setItem('userData', JSON.stringify(userData));
      return true;
    } catch (error) {
      // console.error('❌ UserContext: Login failed:', error);
      // console.error('❌ UserContext: Error details:', {
      //   message: error instanceof Error ? error.message : 'Unknown error',
      //   stack: error instanceof Error ? error.stack : undefined,
      //   name: error instanceof Error ? error.name : 'Unknown'
      // });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    apiService.clearToken();
    setCurrentUser(null);
    setRole(null);
    localStorage.removeItem('userData');
  };

  return <UserContext.Provider value={{
    currentUser,
    setCurrentUser,
    role,
    setRole,
    login,
    logout,
    isLoading,
    isInitialized
  }}>
      {children}
    </UserContext.Provider>;
};
// Create a hook for using the user context
export const useUser = () => useContext(UserContext);