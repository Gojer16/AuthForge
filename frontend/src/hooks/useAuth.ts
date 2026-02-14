import { create } from 'zustand';
import type { User, Token } from '../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  tempToken: string | null; // For 2FA flow
  
  // Actions
  setUser: (user: User | null) => void;
  setTokens: (tokens: Token) => void;
  setTempToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  tempToken: null,
  
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  
  setTokens: (tokens) => {
    localStorage.setItem('access_token', tokens.access_token);
    if (tokens.refresh_token) {
      localStorage.setItem('refresh_token', tokens.refresh_token);
    }
  },
  
  setTempToken: (token) => set({ tempToken: token }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),
  
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    set({ 
      user: null, 
      isAuthenticated: false, 
      tempToken: null,
      error: null 
    });
  },
  
  clearError: () => set({ error: null }),
}));

// Initialize auth state from localStorage
const accessToken = localStorage.getItem('access_token');
if (accessToken) {
  useAuthStore.getState().setLoading(true);
}