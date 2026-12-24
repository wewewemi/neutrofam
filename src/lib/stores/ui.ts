"use client";

import { create } from "zustand";

/* Global UI state: modals, drawers, quick view */

interface UIState {
  searchOpen: boolean;
  mobileMenuOpen: boolean;
  quickViewProductId: string | null;
  setSearchOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setQuickView: (productId: string | null) => void;
}

export const useUI = create<UIState>()((set) => ({
  searchOpen: false,
  mobileMenuOpen: false,
  quickViewProductId: null,
  setSearchOpen: (open) => set({ searchOpen: open }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setQuickView: (productId) => set({ quickViewProductId: productId }),
}));
