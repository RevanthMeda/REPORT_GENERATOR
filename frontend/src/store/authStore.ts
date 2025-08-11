import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, AuthState, LoginCredentials, RegisterData } from '@/types';
import { authService } from '@/services/authService';
import toast from 'react-hot-toast';

interface AuthStore extends AuthState {
  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  changePassword: (data: { currentPassword: string; newPassword: string }) => Promise<void>;
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,

      // Actions
      login: async (credentials: LoginCredentials) => {
        try {
          set({ isLoading: true });
          
          const response = await authService.login(credentials);
          
          if (response.success && response.data) {
            const { user, accessToken } = response.data;
            
            set({
              user,
              accessToken,
              isAuthenticated: true,
              isLoading: false,
            });
            
            toast.success('Login successful!');
          } else {
            throw new Error(response.error || 'Login failed');
          }
        } catch (error: any) {
          set({ isLoading: false });
          const message = error.response?.data?.message || error.message || 'Login failed';
          toast.error(message);
          throw error;
        }
      },

      register: async (data: RegisterData) => {
        try {
          set({ isLoading: true });
          
          const response = await authService.register(data);
          
          if (response.success && response.data) {
            const { user, accessToken } = response.data;
            
            set({
              user,
              accessToken,
              isAuthenticated: true,
              isLoading: false,
            });
            
            toast.success('Registration successful!');
          } else {
            throw new Error(response.error || 'Registration failed');
          }
        } catch (error: any) {
          set({ isLoading: false });
          const message = error.response?.data?.message || error.message || 'Registration failed';
          toast.error(message);
          throw error;
        }
      },

      logout: () => {
        try {
          authService.logout();
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false,
          });
          toast.success('Logged out successfully');
        } catch (error) {
          console.error('Logout error:', error);
        }
      },

      refreshToken: async () => {
        try {
          const response = await authService.refreshToken();
          
          if (response.success && response.data) {
            const { accessToken } = response.data;
            set({ accessToken });
          } else {
            // If refresh fails, logout user
            get().logout();
          }
        } catch (error) {
          console.error('Token refresh error:', error);
          get().logout();
        }
      },

      updateProfile: async (data: Partial<User>) => {
        try {
          set({ isLoading: true });
          
          const response = await authService.updateProfile(data);
          
          if (response.success && response.data) {
            const { user } = response.data;
            set({ user, isLoading: false });
            toast.success('Profile updated successfully!');
          } else {
            throw new Error(response.error || 'Profile update failed');
          }
        } catch (error: any) {
          set({ isLoading: false });
          const message = error.response?.data?.message || error.message || 'Profile update failed';
          toast.error(message);
          throw error;
        }
      },

      changePassword: async (data: { currentPassword: string; newPassword: string }) => {
        try {
          set({ isLoading: true });
          
          const response = await authService.changePassword(data);
          
          if (response.success) {
            set({ isLoading: false });
            toast.success('Password changed successfully!');
          } else {
            throw new Error(response.error || 'Password change failed');
          }
        } catch (error: any) {
          set({ isLoading: false });
          const message = error.response?.data?.message || error.message || 'Password change failed';
          toast.error(message);
          throw error;
        }
      },

      setUser: (user: User | null) => {
        set({ user, isAuthenticated: !!user });
      },

      setAccessToken: (token: string | null) => {
        set({ accessToken: token });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      clearAuth: () => {
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Selectors
export const useAuth = () => {
  const store = useAuthStore();
  return {
    user: store.user,
    accessToken: store.accessToken,
    isAuthenticated: store.isAuthenticated,
    isLoading: store.isLoading,
  };
};

export const useAuthActions = () => {
  const store = useAuthStore();
  return {
    login: store.login,
    register: store.register,
    logout: store.logout,
    refreshToken: store.refreshToken,
    updateProfile: store.updateProfile,
    changePassword: store.changePassword,
    setUser: store.setUser,
    setAccessToken: store.setAccessToken,
    setLoading: store.setLoading,
    clearAuth: store.clearAuth,
  };
};

// Helper functions
export const hasRole = (user: User | null, roles: string | string[]): boolean => {
  if (!user) return false;
  
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  return allowedRoles.includes(user.role);
};

export const isManager = (user: User | null): boolean => {
  return hasRole(user, ['PROJECT_MANAGER', 'TECHNICAL_MANAGER']);
};

export const isTechnicalManager = (user: User | null): boolean => {
  return hasRole(user, 'TECHNICAL_MANAGER');
};

export const canApproveReports = (user: User | null): boolean => {
  return hasRole(user, ['PROJECT_MANAGER', 'TECHNICAL_MANAGER']);
};

export const canManageUsers = (user: User | null): boolean => {
  return hasRole(user, 'TECHNICAL_MANAGER');
};
