import { create } from 'zustand';
import { api } from '../services/api.service';
import { storageService } from '../services/storage.service';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  hasSeenOnboarding: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

export const useAuthViewModel = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  hasSeenOnboarding: false,
  isLoading: true,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      await storageService.setToken(data.accessToken);
      set({
        user: data.user,
        accessToken: data.accessToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Login failed', isLoading: false });
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      await storageService.setToken(data.accessToken);
      set({
        user: data.user,
        accessToken: data.accessToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Registration failed', isLoading: false });
    }
  },

  logout: async () => {
    await storageService.removeToken();
    set({ user: null, accessToken: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const token = await storageService.getToken();
      const hasSeenOnboarding = await storageService.getHasSeenOnboarding();
      if (!token) {
        set({ isLoading: false, isAuthenticated: false, hasSeenOnboarding });
        return;
      }

      const { data } = await api.get('/auth/me');
      set({
        user: data,
        accessToken: token,
        isAuthenticated: true,
        hasSeenOnboarding,
        isLoading: false,
      });
    } catch (error) {
      await storageService.removeToken();
      const hasSeenOnboarding = await storageService.getHasSeenOnboarding();
      set({ user: null, accessToken: null, isAuthenticated: false, hasSeenOnboarding, isLoading: false });
    }
  },

  completeOnboarding: async () => {
    await storageService.setHasSeenOnboarding(true);
    set({ hasSeenOnboarding: true });
  },
}));
