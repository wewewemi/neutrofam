"use client";

import { navigate } from "@/lib/router";
import { useAuth } from "@/lib/stores";

/* ------------------------------------------------------------------ */
/* Login gate for add-to-cart actions                                  */
/* ------------------------------------------------------------------ */

/**
 * Central guard for cart mutations.
 *
 * Returns `true` when the user is logged in (the caller may proceed).
 * When nobody is logged in it opens the login page — keeping the current
 * path in `?redirect=` so `AuthPage` can send the user back to where they
 * were after a successful login — and returns `false` so the caller stops.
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
  const loginPath =
    safe === "/login" || safe.startsWith("/login?")
      ? "/login"
      : `/login?redirect=${encodeURIComponent(safe)}`;
  navigate(loginPath);
  return false;
}
