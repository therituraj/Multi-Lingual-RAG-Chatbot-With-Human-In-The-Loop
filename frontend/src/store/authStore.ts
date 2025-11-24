import { create } from "zustand";

interface User {
  id: string;
  full_name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set: any) => ({
  user: null,
  setUser: (user: User | null) => set({ user }),
}));
