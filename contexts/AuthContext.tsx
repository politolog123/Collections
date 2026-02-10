import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { db } from '../services/db';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUserId = localStorage.getItem('currentUserId');
    if (storedUserId) {
      const u = db.getUsers().find(u => u.id === storedUserId);
      if (u && !u.isBlocked) setUser(u);
      else localStorage.removeItem('currentUserId');
    }
  }, []);

  const refreshUser = () => {
    if (user) {
      const updated = db.getUsers().find(u => u.id === user.id);
      if (updated && !updated.isBlocked) setUser(updated);
      else logout();
    }
  };

  const login = async (email: string, password: string) => {
    const u = db.findUserByEmail(email);
    if (!u) throw new Error("User not found");
    if (u.passwordHash !== password) throw new Error("Invalid credentials"); // Simulating hash check
    if (u.isBlocked) throw new Error("User is blocked");
    
    setUser(u);
    localStorage.setItem('currentUserId', u.id);
  };

  const register = async (email: string, password: string, name: string) => {
    if (db.findUserByEmail(email)) throw new Error("Email already in use");
    const newUser: User = {
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash: password,
      isAdmin: false,
      isBlocked: false,
      createdAt: Date.now()
    };
    db.saveUser(newUser);
    setUser(newUser);
    localStorage.setItem('currentUserId', newUser.id);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUserId');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
