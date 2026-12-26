"use client";

import { FlaskConical, Home, LayoutGrid, User } from "lucide-react";
import { CartIcon } from "@/components/shared/cart-icon";
import { Link, useHashRoute, isActivePath } from "@/lib/router";
import { useUI } from "@/lib/stores/ui";
import { useAuth, useHydrated } from "@/lib/stores";
import { cn } from "@/lib/utils";

/* Mobile bottom navigation — app-like tab bar */

export function BottomNav() {
  const route = useHashRoute();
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
      label: "فرمول‌سازی",
      icon: FlaskConical,
      active: isActivePath(route.path, "/formulations"),
    },
    {
      href: "/cart",
      label: "سبد خرید",
      icon: CartIcon,
      active: isActivePath(route.path, "/cart"),
      action: user ? undefined : () => openAuthModal("/cart"),
    },
    {
      href: "/account",
      label: user ? "حساب کاربری" : "ورود",
      icon: User,
      active: isActivePath(route.path, "/account"),
      action: user ? undefined : () => openAuthModal(),
    },
  ];

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-white/97 backdrop-blur-md border-t border-border shadow-[0_-8px_24px_-12px_rgba(16,42,67,0.15)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="ناوبری موبایل"
    >
      <ul className="grid grid-cols-5 h-[59px]">
        {items.map((item) => {
          const isActive = item.active;
          return (
            <li key={item.label} className="relative">
              {item.action ? (
                <button
                  onClick={item.action}
                  className={cn(
                    "w-full h-full flex flex-col items-center justify-center gap-1 transition-colors",
                    isActive ? "text-brand-700" : "text-navy-600 hover:text-navy-900"
                  )}
                  aria-label={item.label}
                >
                  <item.icon className={cn("size-[22px]", isActive && "stroke-[2.2]")} />
                  <span className={cn("text-[10px] font-bold min-[380px]:text-[11px]", isActive && "text-brand-700")}>
                    {item.label}
                  </span>
                </button>
              ) : (
                <Link
                  href={item.href}
                  className={cn(
                    "w-full h-full flex flex-col items-center justify-center gap-1 transition-colors",
                    isActive ? "text-brand-700" : "text-navy-600 hover:text-navy-900"
                  )}
                  ariaLabel={item.label}
                >
                  <item.icon className={cn("size-[22px]", isActive && "stroke-[2.2]")} />
                  <span className={cn("text-[10px] font-bold min-[380px]:text-[11px]", isActive && "text-brand-700")}>
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="absolute top-0 inset-x-6 h-0.5 rounded-b bg-brand-700" aria-hidden />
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
