import React, { createContext, useContext, ReactNode } from 'react';
import { User } from '@/types';
import { getCurrentUser } from '@/services/mockData';

interface UserContextType {
  currentUser: User;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const currentUser = getCurrentUser();

  return (
    <UserContext.Provider value={{ currentUser }}>{children}</UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
