"use client";

import { FlaskConical, Home, LayoutGrid, Search, User } from "lucide-react";
import { Link, useHashRoute, isActivePath } from "@/lib/router";
import { useUI } from "@/lib/stores/ui";
import { useAuth, useHydrated } from "@/lib/stores";
import { cn } from "@/lib/utils";

/* Mobile bottom navigation — app-like tab bar */

export function BottomNav() {
  const route = useHashRoute();
  const setSearchOpen = useUI((s) => s.setSearchOpen);
  const openAuthModal = useUI((s) => s.openAuthModal);
  const hydrated = useHydrated();
  const user = useAuth((s) => (hydrated ? s.user : null));

  const items = [
    {
      href: "/",
      label: "خانه",
      icon: Home,
      active: isActivePath(route.path, "/") && route.path === "/",
    },
    {
      href: "/categories",
      label: "دسته‌بندی‌ها",
      icon: LayoutGrid,
      active: isActivePath(route.path, "/categories") || isActivePath(route.path, "/products"),
    },
    {
      href: "/formulations",
      label: "فرمولاسازی",
      icon: FlaskConical,
      active: isActivePath(route.path, "/formulations"),
    },
    {
      href: "#search",
      label: "جستجو",
      icon: Search,
      active: false,
      action: () => setSearchOpen(true),
    },
    {
      href: "/account",
      /* logged-out users get the responsive login modal in place instead
         of being sent to the /login page */
      label: user ? "حساب کاربری" : "ورود",
      icon: User,
      active:
        isActivePath(route.path, "/account") ||
        isActivePath(route.path, "/login") ||
        isActivePath(route.path, "/register"),
      action: user ? undefined : () => openAuthModal(),
    },
  ];

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-white/97 backdrop-blur-md border-t border-border shadow-[0_-8px_24px_-12px_rgba(16,42,67,0.15)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="ناوبری موبایل"
    >
      <ul className="grid grid-cols-5 h-[60px]">
        {items.map((item) => {
          const isActive = item.active;
          return (
            <li key={item.label} className="relative">
              {item.action ? (
                <button
                  onClick={item.action}
                  className={cn(
                    "w-full h-full flex flex-col items-center justify-center gap-1 transition-colors",
                    isActive ? "text-brand-600" : "text-navy-400 hover:text-navy-600"
                  )}
                  aria-label={item.label}
                >
                  <item.icon className={cn("size-[22px]", isActive && "stroke-[2.2]")} />
                  <span className={cn("text-[10px] font-bold", isActive && "text-brand-700")}>
                    {item.label}
                  </span>
                </button>
              ) : (
                <Link
                  href={item.href}
                  className={cn(
                    "w-full h-full flex flex-col items-center justify-center gap-1 transition-colors",
                    isActive ? "text-brand-600" : "text-navy-400 hover:text-navy-600"
                  )}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                >
                  <item.icon className={cn("size-[22px]", isActive && "stroke-[2.2]")} />
                  <span className={cn("text-[10px] font-bold", isActive && "text-brand-700")}>
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="absolute top-0 inset-x-6 h-0.5 rounded-b bg-brand-600" aria-hidden />
                  )}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* Padding placeholder so fixed bottom nav never covers content */
export function BottomNavSpacer() {
  return <div className="h-[60px] md:hidden" style={{ marginBottom: "env(safe-area-inset-bottom)" }} aria-hidden />;
}
