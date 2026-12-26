"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import { normalizePhone } from "@/lib/format";
import type { Address, BuyerInfo, CartLine, FormulationRef, UserProfile } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Formulation helper (cart lines that sell by weight)                 */
/* ------------------------------------------------------------------ */

export function makeFormulationLine(
  productId: string,
  slug: string,
  name: string,
  requestedQtyKg: number,
  requiredKg: number
): CartLine {
  const formulation: FormulationRef = { slug, name, requestedQty: requestedQtyKg };
  return { productId, packageId: `formulation-${slug}`, qty: requiredKg, unit: "kg", formulation };
}

/* ------------------------------------------------------------------ */
/* Auth / user store                                                   */
/* ------------------------------------------------------------------ */

interface AuthState {
  user: UserProfile | null;
  addresses: Address[];
  /** buyer info saved after each successful checkout, keyed by the
      (normalized) buyer phone so returning customers are asked once */
  buyerInfoByPhone: Record<string, BuyerInfo>;
  login: (user: UserProfile) => void;
  logout: () => void;
  updateUser: (patch: Partial<UserProfile>) => void;
  addAddress: (address: Address) => void;
  updateAddress: (address: Address) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  saveBuyerInfo: (phone: string, info: BuyerInfo) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      addresses: [],
      buyerInfoByPhone: {},
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
      updateUser: (patch) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...patch } : null,
        })),
      addAddress: (address) =>
        set((state) => ({
          addresses: [...state.addresses, address],
        })),
      updateAddress: (address) =>
        set((state) => ({
          addresses: state.addresses.map((a) => (a.id === address.id ? address : a)),
        })),
      removeAddress: (id) =>
        set((state) => ({ addresses: state.addresses.filter((a) => a.id !== id) })),
      setDefaultAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.map((a) => ({
            ...a,
            isDefault: a.id === id,
          })),
        })),
      saveBuyerInfo: (phone, info) =>
        set((state) => ({
          buyerInfoByPhone: { ...state.buyerInfoByPhone, [phone]: info },
        })),
    }),
    { name: "nf-auth" }
  )
);

/* ------------------------------------------------------------------ */
/* Cart store                                                          */
/* ------------------------------------------------------------------ */

interface CartData {
  lines: CartLine[];
  couponCode: string | null;
}

interface CartState extends CartData {
  cartsByPhone: Record<string, CartData>;
  ownerPhone: string;
  addLine: (line: CartLine) => void;
  /** add a full formulation batch — replaces any existing lines of the
      same formulation so quantities and requestedQty stay consistent */
  addFormulation: (lines: CartLine[]) => void;
  removeFormulation: (slug: string) => void;
  updateQty: (productId: string, packageId: string, qty: number) => void;
  removeLine: (productId: string, packageId: string) => void;
  clearCart: () => void;
  setCoupon: (code: string | null) => void;
  hasLine: (productId: string, packageId?: string) => boolean;
}

function cartOwner(user: UserProfile | null) {
  return user ? normalizePhone(user.phone) : "";
}

function savedCarts({ ownerPhone, cartsByPhone, lines, couponCode }: CartState) {
  return ownerPhone ? { ...cartsByPhone, [ownerPhone]: { lines, couponCode } } : cartsByPhone;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      couponCode: null,
      ownerPhone: cartOwner(useAuth.getState().user),
      cartsByPhone: {},
      addLine: (line) =>
        set((state) => {
          const idx = state.lines.findIndex(
            (l) => l.productId === line.productId && l.packageId === line.packageId
          );
          if (idx >= 0) {
            const lines = [...state.lines];
            lines[idx] = { ...lines[idx], qty: lines[idx].qty + line.qty };
            return { lines };
          }
          return { lines: [...state.lines, line] };
        }),
      addFormulation: (incoming) =>
        set((state) => {
          if (incoming.length === 0) return {};
          const slug = incoming[0].formulation?.slug;
          if (!slug) return { lines: [...state.lines, ...incoming] };
          const kept = state.lines.filter((l) => l.formulation?.slug !== slug);
          return { lines: [...kept, ...incoming] };
        }),
      removeFormulation: (slug) =>
        set((state) => ({ lines: state.lines.filter((line) => line.formulation?.slug !== slug) })),
      updateQty: (productId, packageId, qty) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.productId === productId && l.packageId === packageId
              ? {
                  ...l,
                  // weight (kg) lines accept decimals; package lines stay ≥ 1
                  qty:
                    l.unit === "kg"
                      ? Math.max(0.001, Math.round(qty * 1000) / 1000)
                      : Math.max(1, qty),
                }
              : l
          ),
        })),
      removeLine: (productId, packageId) =>
        set((state) => ({
          lines: state.lines.filter(
            (l) => !(l.productId === productId && l.packageId === packageId)
          ),
        })),
      clearCart: () => set({ lines: [], couponCode: null }),
      setCoupon: (code) => set({ couponCode: code }),
      hasLine: (productId, packageId) =>
        packageId
          ? get().lines.some((l) => l.productId === productId && l.packageId === packageId)
          : get().lines.some((l) => l.productId === productId),
    }),
    {
      name: "nf-cart",
      partialize: (state) => ({ cartsByPhone: savedCarts(state) }),
      merge: (stored, current) => {
        const previous = stored as Partial<CartState> | undefined;
        const { ownerPhone } = current;
        const cartsByPhone = previous?.cartsByPhone ?? {};
        // The old single cart can only be attributed to an already signed-in account.
        if (ownerPhone && !previous?.cartsByPhone && previous?.lines) {
          cartsByPhone[ownerPhone] = { lines: previous.lines, couponCode: previous.couponCode ?? null };
        }
        const active = ownerPhone ? cartsByPhone[ownerPhone] : undefined;
        return { ...current, cartsByPhone, ...active };
      },
    }
  )
);

useAuth.subscribe(({ user }) => {
  const ownerPhone = cartOwner(user);
  const current = useCart.getState();
  if (current.ownerPhone === ownerPhone) return;

  const cartsByPhone = savedCarts(current);
  const active = ownerPhone ? cartsByPhone[ownerPhone] : undefined;
  useCart.setState({
    ownerPhone,
    cartsByPhone,
    lines: active?.lines ?? [],
    couponCode: active?.couponCode ?? null,
  });
});

export function useCartCount(): number {
  const lines = useCart((s) => s.lines);
  // by-weight (formulation) lines count as one item each — their qty is kg,
  // not number of packages
  return lines.reduce((acc, l) => acc + (l.unit === "kg" ? 1 : l.qty), 0);
}

/* ------------------------------------------------------------------ */
/* Wishlist store                                                      */
/* ------------------------------------------------------------------ */

interface WishlistState {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  clear: () => void;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) =>
        set((state) => ({
          ids: state.ids.includes(id)
            ? state.ids.filter((i) => i !== id)
            : [...state.ids, id],
        })),
      has: (id) => get().ids.includes(id),
      clear: () => set({ ids: [] }),
    }),
    { name: "nf-wishlist" }
  )
);

/* ------------------------------------------------------------------ */
/* Recently viewed store                                               */
/* ------------------------------------------------------------------ */

interface RecentState {
  ids: string[];
  push: (id: string) => void;
}

export const useRecent = create<RecentState>()(
  persist(
    (set) => ({
      ids: [],
      push: (id) =>
        set((state) => ({
          ids: [id, ...state.ids.filter((i) => i !== id)].slice(0, 8),
        })),
    }),
    { name: "nf-recent" }
  )
);

/* ------------------------------------------------------------------ */
/* Hydration helper (avoid SSR/localStorage mismatch)                  */
/* ------------------------------------------------------------------ */

export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true, // client snapshot: hydrated
    () => false // server snapshot: not hydrated
  );
}

function subscribeNoop(callback: () => void) {
  // no external store; hydration is a one-time flip handled by React itself
  void callback;
  return () => {};
}
