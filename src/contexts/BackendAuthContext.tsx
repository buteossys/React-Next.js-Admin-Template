'use client';
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { BackendAuth } from '../utils/apiHelper';
import type { BackendUserModel, BackendAuthResponse } from '../types/backendModels';

interface BackendAuthContextType {
  user: BackendUserModel | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (user: BackendUserModel) => void;
}

const BackendAuthContext = createContext<BackendAuthContextType | undefined>(undefined);

export function BackendAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<BackendUserModel | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback((redirectToLogin: boolean = true) => {
    BackendAuth.clearToken();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('backend_user_id');
      if (redirectToLogin) {
        window.location.href = '/login';
      }
    }
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const storedToken = BackendAuth.getToken();
    if (storedToken) {
      setToken(storedToken);
      const storedUserId = typeof window !== 'undefined' ? localStorage.getItem('backend_user_id') : null;
      if (storedUserId) {
        const fetchUserData = async () => {
          try {
            const { ApiHelper } = await import('../utils/apiHelper');
            const userResponse = await ApiHelper.getBackendUser(storedUserId);
            if (userResponse.success && userResponse.data) {
              setUser(userResponse.data as BackendUserModel);
            } else {
              const isAuthError = userResponse.message?.toLowerCase().includes('unauthorized') || 
                                 userResponse.message?.toLowerCase().includes('forbidden') ||
                                 userResponse.message?.toLowerCase().includes('expired');
              if (isAuthError) {
                logout();
              }
            }
          } catch (error) {
            console.error('Failed to fetch user data:', error);
            const errorMessage = error instanceof Error ? error.message : String(error);
            const isAuthError = errorMessage.includes('401') || 
                               errorMessage.includes('403') || 
                               errorMessage.includes('Unauthorized') ||
                               errorMessage.includes('expired');
            if (isAuthError) {
              logout();
            }
          }
        };
        fetchUserData();
      }
    }
    setIsLoading(false);
  }, [logout]);
  
  useEffect(() => {
    const handleTokenExpired = () => {
      logout(false);
    };
    
    if (typeof window !== 'undefined') {
      window.addEventListener('auth-token-expired', handleTokenExpired);
      return () => {
        window.removeEventListener('auth-token-expired', handleTokenExpired);
      };
    }
  }, [logout]);

  const login = async (email: string, password: string) => {
    try {
      const { ApiHelper } = await import('../utils/apiHelper');
      const response = await ApiHelper.backendLogin(email, password);
      
      if (response.success && response.data) {
        const authData = response.data as BackendAuthResponse;
        BackendAuth.setToken(authData.access_token);
        setToken(authData.access_token);
        
        if (typeof window !== 'undefined') {
          localStorage.setItem('backend_user_id', authData.user_id);
        }
        
        try {
          const userResponse = await ApiHelper.getBackendUser(authData.user_id);
          if (userResponse.success && userResponse.data) {
            setUser(userResponse.data as BackendUserModel);
          } else {
            const userData: BackendUserModel = {
              id: authData.user_id,
              email: email,
              role: authData.role,
              is_active: true,
              created_at: new Date().toISOString()
            };
            setUser(userData);
          }
        } catch (fetchError) {
          const userData: BackendUserModel = {
            id: authData.user_id,
            email: email,
            role: authData.role,
            is_active: true,
            created_at: new Date().toISOString()
          };
          setUser(userData);
        }
        
        return { success: true };
      } else {
        return { success: false, error: response.message || 'Login failed' };
      }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Login failed' };
    }
  };

  const updateUser = useCallback((userData: BackendUserModel) => {
    setUser(userData);
  }, []);

  return (
    <BackendAuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
        updateUser
      }}
    >
      {children}
    </BackendAuthContext.Provider>
  );
}

export function useBackendAuth() {
  const context = useContext(BackendAuthContext);
  if (context === undefined) {
    throw new Error('useBackendAuth must be used within a BackendAuthProvider');
  }
  return context;
}

