import { create } from "zustand";
import { Models } from "appwrite";

interface AuthState {
  user: Models.User<Models.Preferences> | null;
  isLoginOpen: boolean;
  isLoading: boolean;
  setUser: (user: Models.User<Models.Preferences> | null) => void;
  openLogin: () => void;
  closeLogin: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoginOpen: false,
  isLoading: true, // Vital: Starts true so AuthGuard holds the gate
  setUser: (user) => set({ user }),
  openLogin: () => set({ isLoginOpen: true }),
  closeLogin: () => set({ isLoginOpen: false }),
  setLoading: (loading) => set({ isLoading: loading }),
}));
