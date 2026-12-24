"use client";

import { create } from "zustand";

/* Global UI state: modals, drawers, quick view */

interface UIState {
  searchOpen: boolean;
  mobileMenuOpen: boolean;
  quickViewProductId: string | null;
  /** In-place login modal — opened by requireLogin() and header/nav entry points */
  authModalOpen: boolean;
  /** Same-app hash path to navigate to after a successful modal login */
  authModalRedirect: string | null;
  setSearchOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setQuickView: (productId: string | null) => void;
  openAuthModal: (redirect?: string) => void;
  closeAuthModal: () => void;
}

export const useUI = create<UIState>()((set) => ({
  searchOpen: false,
  mobileMenuOpen: false,
  quickViewProductId: null,
  authModalOpen: false,
  authModalRedirect: null,
  setSearchOpen: (open) => set({ searchOpen: open }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setQuickView: (productId) => set({ quickViewProductId: productId }),
  openAuthModal: (redirect) =>
    set({ authModalOpen: true, authModalRedirect: redirect ?? null }),
  closeAuthModal: () => set({ authModalOpen: false, authModalRedirect: null }),
}));
