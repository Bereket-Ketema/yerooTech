import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from './types';
import { api } from './api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  registerTaker: (data: any) => Promise<User>;
  registerParticipant: (data: any) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [savedUser, token] = await Promise.all([
          AsyncStorage.getItem('user_profile'),
          AsyncStorage.getItem('access_token'),
        ]);
        if (savedUser && token) {
          setUser(JSON.parse(savedUser));
        }
      } catch {
        await AsyncStorage.removeItem('user_profile');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const clearStoredAuth = async () => {
    await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user_profile']);
  };

  const persistAuth = async (userData: User, tokens: { access: string; refresh: string }) => {
    await AsyncStorage.multiSet([
      ['access_token', tokens.access],
      ['refresh_token', tokens.refresh],
      ['user_profile', JSON.stringify(userData)],
    ]);
    setUser(userData);
  };

  const login = async (email: string, password: string): Promise<User> => {
    await clearStoredAuth();
    const res: any = await api.post('/auth/login/', { email, password });
    const { user: userData, tokens } = res.data;
    await persistAuth(userData, tokens);
    return userData;
  };

  const registerTaker = async (data: any): Promise<User> => {
    await clearStoredAuth();
    const res: any = await api.post('/auth/register/', data);
    const { user: userData, tokens } = res.data;
    await persistAuth(userData, tokens);
    return userData;
  };

  const registerParticipant = async (data: any): Promise<User> => {
    await clearStoredAuth();
    const res: any = await api.post('/auth/register/participant/', data);
    const { user: userData, tokens } = res.data;
    await persistAuth(userData, tokens);
    return userData;
  };

  const logout = async () => {
    const refresh = await AsyncStorage.getItem('refresh_token');
    if (refresh) {
      api.post('/auth/logout/', { refresh }).catch(() => {});
    }
    await clearStoredAuth();
    setUser(null);
  };

  const refreshProfile = async () => {
    try {
      const res: any = await api.get('/auth/profile/');
      if (res.data) {
        setUser(res.data);
        await AsyncStorage.setItem('user_profile', JSON.stringify(res.data));
      }
    } catch {}
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        registerTaker,
        registerParticipant,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

