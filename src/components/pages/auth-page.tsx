"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  ArrowRight,
  ShieldCheck,
  KeyRound,
  RotateCcw,
  LogOut,
  FlaskConical,
  Factory,
} from "lucide-react";
import { Logo } from "@/components/shared/brand";
import { navigate, useHashRoute } from "@/lib/router";
import { useAuth, useHydrated } from "@/lib/stores";
import { isValidIranPhone, normalizePhone, toFa, toEn } from "@/lib/format";
import { cn } from "@/lib/utils";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import type { UserProfile } from "@/lib/types";

type Step = "form" | "otp";

export function AuthPage() {
  const route = useHashRoute();
  const hydrated = useHydrated();
  const user = useAuth((s) => (hydrated ? s.user : null));
  const login = useAuth((s) => s.login);

  const [step, setStep] = useState<Step>("form");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [otpError, setOtpError] = useState("");
  const [countdown, setCountdown] = useState(0);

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

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  useEffect(() => {
    if (hydrated && user) navigate(redirectTo, { replace: true });
  }, [hydrated, user, redirectTo]);

  const sendOtp = async () => {
    const errs: Record<string, string> = {};
    if (!isValidIranPhone(phone)) errs.phone = "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSending(true);
    await new Promise((r) => setTimeout(r, 700));
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setDemoCode(code);
    setOtp("");
    setOtpError("");
    setStep("otp");
    setCountdown(90);
    setSending(false);
  };

  const verifyOtp = async () => {
    if (otp.length < 6) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 500));
    if (otp !== demoCode) {
      setSending(false);
      setOtpError("کد تأیید اشتباه است؛ کد ارسال‌شده را بررسی کنید.");
      return;
    }
    const profile: UserProfile = {
      id: `u-${Date.now()}`,
      name: "مشتری نوتروفام",
      phone: normalizePhone(phone),
      customerType: "wholesale",
      createdAt: new Date().toISOString(),
    };
    login(profile);
    setSending(false);
    navigate(redirectTo);
  };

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

          <div className="w-full min-w-0 rounded-2xl border border-border bg-white p-5 card-shadow sm:rounded-3xl sm:p-6 md:p-8">
            <AnimatePresence mode="wait">
              {step === "form" ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  className="space-y-4"
                >
                  <h1 className="text-base font-extrabold text-navy-900 sm:text-lg">
                    ورود به حساب کاربری
                  </h1>
                  <p className="text-[13px] text-navy-500 -mt-2 leading-relaxed">
                    شماره موبایل خود را وارد کنید تا کد تأیید ارسال شود.
                  </p>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-navy-600">
                      شماره موبایل <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-navy-300" />
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        inputMode="tel"
                        dir="ltr"
                        autoComplete="tel"
                        className={cn(
                          "h-11 w-full rounded-xl border pr-9 px-3.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-brand-500/40",
                          errors.phone ? "border-rose-400" : "border-input"
                        )}
                        placeholder="09xxxxxxxxx"
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1 text-[11px] text-rose-600">{errors.phone}</p>
                    )}
                  </div>

                  <button
                    onClick={sendOtp}
                    disabled={sending}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
                  >
                    <KeyRound className="size-4.5" />
                    {sending ? "در حال ارسال کد…" : "دریافت کد تأیید"}
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  className="space-y-5"
                >
                  <button
                    onClick={() => setStep("form")}
                    className="flex items-center gap-1.5 text-[13px] font-bold text-navy-400 transition-colors hover:text-navy-700"
                  >
                    <ArrowRight className="size-4" />
                    اصلاح شماره
                  </button>
                  <div className="text-center">
                    <h1 className="text-base font-extrabold text-navy-900 sm:text-lg">
                      کد تأیید را وارد کنید
                    </h1>
                    <p className="mt-2 text-[13px] leading-relaxed text-navy-500">
                      کد ۶ رقمی به شماره{" "}
                      <span className="font-bold" dir="ltr">
                        {toFa(normalizePhone(phone))}
                      </span>{" "}
                      ارسال شد
                    </p>
                    <p className="mt-3 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-[12px] font-bold text-amber-800">
                      <ShieldCheck className="size-4 shrink-0" />
                      <span>
                        کد نمایشی (بدون ارسال واقعی پیامک):{" "}
                        <span dir="ltr">{toFa(demoCode)}</span>
                      </span>
                    </p>
                  </div>

                  <div className="flex justify-center overflow-x-auto" dir="ltr">
                    <InputOTP
                      maxLength={6}
                      value={otp}
                      onChange={(v) => {
                        setOtp(toEn(v));
                        setOtpError("");
                      }}
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                      </InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup>
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  {otpError && (
                    <p className="text-center text-[12px] font-bold text-rose-600" role="alert">
                      {otpError}
                    </p>
                  )}

                  <button
                    onClick={verifyOtp}
                    disabled={sending || otp.length < 6}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
                  >
                    <ShieldCheck className="size-4.5" />
                    {sending ? "در حال بررسی…" : "تأیید و ورود"}
                  </button>

                  <button
                    onClick={sendOtp}
                    disabled={countdown > 0 || sending}
                    className="flex w-full items-center justify-center gap-1.5 text-[13px] font-bold text-navy-400 transition-colors hover:text-brand-700 disabled:opacity-50"
                  >
                    <RotateCcw className="size-3.5" />
                    {countdown > 0
                      ? `ارسال مجدد کد تا ${toFa(countdown)} ثانیه`
                      : "ارسال مجدد کد"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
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
