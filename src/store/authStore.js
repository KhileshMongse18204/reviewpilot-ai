import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  authChecked: false,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: Boolean(user),
      authChecked: true,
    }),

  setAuthChecked: () =>
    set({
      authChecked: true,
    }),

  logout: () =>
    set({
      user: null,
      isAuthenticated: false,
      authChecked: true,
    }),
}));