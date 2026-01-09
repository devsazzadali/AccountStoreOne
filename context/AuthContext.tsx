import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { supabase, mockLogin, registerUser } from '../services/supabaseService';

interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Map Supabase User to App User
  const mapUser = (sbUser: any): User => {
    // HARDCODED ADMIN CHECK FOR MVP
    const isAdmin = sbUser.email === 'org.sajjadali@gmail.com';
    return {
      id: sbUser.id,
      email: sbUser.email,
      name: sbUser.user_metadata?.name || sbUser.email?.split('@')[0] || 'User',
      role: isAdmin ? 'admin' : 'user',
      balance: 0 
    };
  };

  useEffect(() => {
    // Check if Supabase is configured (hybrid mode)
    if (supabase) {
      // Real Supabase Auth
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(mapUser(session.user));
        }
        setIsLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser(mapUser(session.user));
        } else {
          setUser(null);
        }
        setIsLoading(false);
      });
      return () => subscription.unsubscribe();
    } else {
      // Mock Auth Fallback
      const stored = localStorage.getItem('gv_user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      if (supabase) {
        // Real Login
        if (!password) throw new Error("Password is required for real login.");
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        // Mock Login
        const userData = await mockLogin(email);
        setUser(userData);
        localStorage.setItem('gv_user', JSON.stringify(userData));
      }
    } catch (error: any) {
      console.error("Login failed", error.message);
      throw error; // Rethrow to let UI handle it
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    setIsLoading(true);
    try {
      const newUser = await registerUser(email, password, name);
      // For mock mode, we auto-login. For Supabase, onAuthStateChange handles it (or we set it manually if auto-confirm is on)
      if (!supabase) {
        setUser(newUser);
        localStorage.setItem('gv_user', JSON.stringify(newUser));
      }
    } catch (error: any) {
      console.error("Signup failed", error.message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem('gv_user');
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, signup, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};