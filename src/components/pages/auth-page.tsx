"use client";

import { useEffect } from "react";
import { LogOut, FlaskConical, Factory, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/shared/brand";
import { navigate, useHashRoute } from "@/lib/router";
import { useAuth, useHydrated } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { AuthForm } from "@/components/shared/auth-form";

export function AuthPage() {
  const route = useHashRoute();
  const hydrated = useHydrated();
  const user = useAuth((s) => (hydrated ? s.user : null));

  /* Where to send the user after a successful login. The add-to-cart login
     gate passes the originating page as ?redirect=...; only same-app hash
     paths are accepted, anything else falls back to the account page. */
  const redirectParam = route.query.get("redirect");
  const redirectTo =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : "/account";

  // Legacy /register → /login (keeps the ?redirect= parameter)
  useEffect(() => {
    if (route.path === "/register") {
      const query = route.query.toString();
      navigate(query ? `/login?${query}` : "/login", { replace: true });
    }
  }, [route.path]);

  // Already logged in? Leave the login page immediately.
  useEffect(() => {
    if (hydrated && user) navigate(redirectTo, { replace: true });
  }, [hydrated, user, redirectTo]);

  return (
    <div
      className={cn(
        "flex w-full flex-col",
        /* Fill the first viewport under the sticky header so the site footer sits below the fold.
           Uses min-height (not fixed height) so taller OTP content can grow without clipping. */
        "min-h-[calc(100dvh-4rem)]",
        "md:min-h-[calc(100dvh-6.75rem)]",
        "lg:min-h-[calc(100dvh-9.75rem)]"
      )}
    >
      <div
        className={cn(
          "flex flex-1 flex-col justify-center",
          "mx-auto w-full max-w-5xl",
          "px-4 sm:px-5 lg:px-6",
          "py-6 sm:py-8 md:py-10",
          /* Keep form clear of the fixed mobile bottom nav */
          "pb-[calc(1.5rem+60px+env(safe-area-inset-bottom,0px))] md:pb-10"
        )}
      >
        {/* Compact brand for viewports without the side panel */}
        <div className="mb-5 flex justify-center lg:hidden">
          <Logo variant="light" size="md" showTagline />
        </div>

        <div className="grid w-full items-stretch gap-5 sm:gap-6 lg:grid-cols-2">
          <div className="relative hidden flex-col justify-between overflow-hidden rounded-3xl bg-brand-gradient p-8 lg:flex">
            <div className="absolute inset-0 bg-molecular-dots-light opacity-50" aria-hidden />
            <div className="relative">
              <Logo variant="dark" size="lg" showTagline />
            </div>
            <div className="relative text-white">
              <h2 className="text-2xl font-extrabold leading-relaxed">پنل اختصاصی خرید صنعتی</h2>
              <ul className="mt-6 space-y-4">
                {[
                  { icon: Factory, text: "پیگیری لحظه‌ای سفارش‌های کارخانه" },
                  { icon: FlaskConical, text: "دسترسی به مشخصات فنی و مدارک محصول" },
                  { icon: ShieldCheck, text: "ذخیره آدرس‌های ارسال و فاکتور رسمی" },
                ].map((f) => (
                  <li key={f.text} className="flex items-center gap-3 text-sm text-navy-100">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-brand-300">
                      <f.icon className="size-4.5" />
                    </span>
                    {f.text}
                  </li>
                ))}
              </ul>
            </div>
            <p className="relative text-[11px] text-navy-300">
              حساب کاربری شما در نسخه نمایشی به‌صورت محلی ذخیره می‌شود.
            </p>
          </div>

          {/* Shared OTP login form — identical to the AuthModal body */}
          <div className="w-full min-w-0 rounded-2xl border border-border bg-white p-5 card-shadow sm:rounded-3xl sm:p-6 md:p-8">
            <AuthForm redirectTo={redirectTo} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function LogoutButton({ className }: { className?: string }) {
  const logout = useAuth((s) => s.logout);
  return (
    <button
      onClick={() => {
        logout();
        navigate("/");
      }}
      className={cn(
        "flex h-11 items-center gap-2 rounded-xl border border-rose-200 px-5 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-50",
        className
      )}
    >
      <LogOut className="size-4.5" />
      خروج از حساب
    </button>
  );
}
