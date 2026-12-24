"use client";

import { useAuth } from "@/lib/stores";
import { useUI } from "@/lib/stores/ui";

/* ------------------------------------------------------------------ */
/* Login gate for cart actions — opens the in-place login modal        */
/* ------------------------------------------------------------------ */

/**
 * Central guard for cart mutations.
 *
 * Returns `true` when the user is logged in (the caller may proceed).
 * When nobody is logged in it opens the responsive `AuthModal` in place —
 * so the user keeps their current context (product page, quick view,
 * cart…) instead of being navigated to the /login page — and returns
 * `false` so the caller stops.
 *
 * The current path is kept in the UI store; after a successful login the
 * modal closes and, only when the caller asked for a different page, the
 * user is sent there.
 *
 * @param returnTo Optional hash path to land on after login. When omitted
 *                 the page the user is currently on is used.
 */
export function requireLogin(returnTo?: string): boolean {
  if (useAuth.getState().user) return true;

  const current =
    typeof window !== "undefined" && window.location.hash.length > 1
      ? window.location.hash.slice(1)
      : "/";
  const target = returnTo ?? current;
  /* only same-app hash paths — never external or protocol-relative URLs */
  const safe = target.startsWith("/") && !target.startsWith("//") ? target : "/";

  useUI.getState().openAuthModal(safe);
  return false;
}
