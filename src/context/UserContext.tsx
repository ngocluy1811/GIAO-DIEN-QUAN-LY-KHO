import React, { useState, createContext, useContext } from 'react';
// Define the shape of our user context
type UserContextType = {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  role: string | null;
  setRole: (role: string | null) => void;
};
// Define the User type
type User = {
  id?: string;
  username: string;
  role: string;
  fullName?: string;
  email?: string;
};
// Create the context with a default value
const UserContext = createContext<UserContextType>({
  currentUser: null,
  setCurrentUser: () => {},
  role: null,
  setRole: () => {}
});
// Create a provider component
export const UserProvider = ({
  children
}: {
  children: React.ReactNode;
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  return <UserContext.Provider value={{
    currentUser,
    setCurrentUser,
    role,
    setRole
  }}>
      {children}
    </UserContext.Provider>;
};
// Create a hook for using the user context
export const useUser = () => useContext(UserContext);