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
 * When nobody is logged in it opens the responsive login modal in place —
 * no navigation, no lost page state — and returns `false` so the caller
 * stops. After a successful login inside the modal the user is sent back
 * to the page they were on (`authModalRedirect`), so the flow continues
 * where it left off.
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
