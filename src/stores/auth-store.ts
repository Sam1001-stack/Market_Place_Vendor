import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AuthUser {
  id: string;
  email: string;
  storeName: string;
  avatar?: string;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (input: {
    email: string;
    password: string;
    storeName: string;
  }) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: async (email, password) => {
        void password;
        await new Promise((r) => setTimeout(r, 400));
        set({
          user: {
            id: "vnd_nordic_001",
            email,
            storeName: "Nordic Craft Co",
            avatar: "https://picsum.photos/seed/nordic-logo/120/120",
          },
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      register: async ({ email, storeName }) => {
        await new Promise((r) => setTimeout(r, 500));
        set({
          user: {
            id: `vnd_${Date.now()}`,
            email,
            storeName,
          },
          isAuthenticated: true,
        });
      },
    }),
    {
      name: "vendor-auth",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
