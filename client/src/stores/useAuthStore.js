import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          // Call Express backend
          const response = await axios.post(`${API_URL}/auth/login`, { email, password });
          const { token, user } = response.data.data;

          set({
            user: user,
            token: token,
            isAuthenticated: true,
            isLoading: false
          });
          
          return true;
        } catch (error) {
          set({ 
            error: error.response?.data?.error?.message || error.message || 'Login failed',
            isLoading: false 
          });
          return false;
        }
      },

      // Sau khi đổi mật khẩu server cấp token mới (token cũ của khách còn cờ phải đổi mật khẩu).
      setSession: ({ token, user }) => set({ token, user, isAuthenticated: true }),

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      clearError: () => set({ error: null })
    }),
    {
      name: 'housef-auth-storage', 
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export default useAuthStore;
