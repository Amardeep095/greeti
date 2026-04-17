import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authService } from '../services/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:      null,
      token:     null,
      isLoading: false,
      error:     null,

      register: async (name, email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await authService.register({ name, email, password });
          localStorage.setItem('vivah_token', data.token);
          set({ user: data.user, token: data.token, isLoading: false });
          return { success: true };
        } catch (err) {
          const message = err?.message || 'Registration failed.';
          set({ isLoading: false, error: message });
          return { success: false, message };
        }
      },

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await authService.login({ email, password });
          localStorage.setItem('vivah_token', data.token);
          set({ user: data.user, token: data.token, isLoading: false });
          return { success: true };
        } catch (err) {
          const message = err?.message || 'Invalid email or password.';
          set({ isLoading: false, error: message });
          return { success: false, message };
        }
      },

      logout: () => {
        localStorage.removeItem('vivah_token');
        set({ user: null, token: null, error: null });
      },

      fetchMe: async () => {
        try {
          const { data } = await authService.me();
          set({ user: data.user });
        } catch {
          // Token expired or invalid — clear silently
          localStorage.removeItem('vivah_token');
          set({ user: null, token: null });
        }
      },

      clearError: () => set({ error: null }),
      isAdmin:    () => get().user?.role === 'admin',
      isLoggedIn: () => !!(get().user && get().token),
    }),
    {
      name:    'vivah-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ token: s.token, user: s.user }),
    }
  )
);
