"use client";

import { useEffect, useState, useCallback, type ReactNode, type MouseEvent } from "react";

/* Lightweight hash-based SPA router.
   All pages live under the single `/` route; views switch via location.hash. */

export interface RouteInfo {
  path: string;
  query: URLSearchParams;
}

function parseHash(): RouteInfo {
  const raw = typeof window !== "undefined" ? window.location.hash.slice(1) : "";
  const clean = raw && raw.length > 0 ? raw : "/";
  const [path, search] = clean.split("?");
  return {
    path: path.startsWith("/") ? path : `/${path}`,
    query: new URLSearchParams(search || ""),
  };
}

export function useHashRoute(): RouteInfo {
  // Always start with "/" so server HTML and first client render match.
  // The real hash is synced after mount (client-only).
  const [route, setRoute] = useState<RouteInfo>(() => ({
    path: "/",
    query: new URLSearchParams(),
  }));

  useEffect(() => {
    const sync = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    const t = setTimeout(sync, 0);
    window.addEventListener("hashchange", sync);
    if (!window.location.hash) {
      window.location.hash = "/";
    }
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  return route;
}

export function navigate(to: string, opts?: { replace?: boolean }) {
  if (typeof window === "undefined") return;
  const target = to.startsWith("/") ? to : `/${to}`;
  if (opts?.replace) {
    window.history.replaceState(null, "", `#${target}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = target;
  }
}

export function goBack() {
  if (typeof window !== "undefined") window.history.back();
}

interface LinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  ariaLabel?: string;
  title?: string;
  dir?: "ltr" | "rtl" | "auto";
}

export function Link({ href, children, className, onClick, ariaLabel, title, dir }: LinkProps) {
  const handle = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e);
    },
    [onClick]
  );
  return (
    <a href={`#${href}`} className={className} onClick={handle} aria-label={ariaLabel} title={title} dir={dir}>
      {children}
    </a>
  );
}

/* Active-route helper: returns true when the current path matches prefix */
export function isActivePath(current: string, target: string): boolean {
  if (target === "/") return current === "/";
  return current === target || current.startsWith(`${target}/`);
}
