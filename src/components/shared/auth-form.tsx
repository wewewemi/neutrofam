"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, ArrowRight, ShieldCheck, KeyRound, RotateCcw } from "lucide-react";
import { navigate } from "@/lib/router";
import { useAuth } from "@/lib/stores";
import { isValidIranPhone, normalizePhone, toFa, toEn } from "@/lib/format";
import { cn } from "@/lib/utils";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import type { UserProfile } from "@/lib/types";

const DEMO_LOGIN_CODE = "123456";

type Step = "form" | "otp";

interface AuthFormProps {
  /** Page mode: hash path the user lands on after a successful login. */
  redirectTo?: string;
  /** Modal mode: instead of navigating away, notify the host (the modal
      closes and the user continues where they were). */
  onLoggedIn?: (profile: UserProfile) => void;
}

/**
 * The OTP login flow (phone number → 6-digit code), shared by the /login
 * page and the responsive AuthModal so both entry points behave and look
 * identically.
 */
export function AuthForm({ redirectTo = "/account", onLoggedIn }: AuthFormProps) {
  const login = useAuth((s) => s.login);

  const [step, setStep] = useState<Step>("form");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [otpError, setOtpError] = useState("");
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const sendOtp = async () => {
    const errs: Record<string, string> = {};
    if (!isValidIranPhone(phone)) errs.phone = "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSending(true);
    await new Promise((r) => setTimeout(r, 700));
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
    if (otp !== DEMO_LOGIN_CODE) {
      setSending(false);
      setOtpError("کد تأیید اشتباه است. دوباره تلاش کنید.");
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
    if (onLoggedIn) onLoggedIn(profile);
    else navigate(redirectTo);
  };

  return (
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
            برای ورود، شماره موبایل خود را وارد کنید.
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
            {sending ? "در حال بررسی شماره…" : "ورود به نوتروفام"}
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
              کد ۶ رقمی ورود برای شماره{" "}
              <span className="font-bold" dir="ltr">
                {toFa(normalizePhone(phone))}
              </span>
            </p>
          </div>

          <div className="flex justify-center overflow-x-auto" dir="ltr">
            <InputOTP
              autoFocus
              aria-label="کد تأیید"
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
            {sending ? "در حال بررسی…" : "تایید"}
          </button>

          <button
            onClick={sendOtp}
            disabled={countdown > 0 || sending}
            className="flex w-full items-center justify-center gap-1.5 text-[13px] font-bold text-navy-400 transition-colors hover:text-brand-700 disabled:opacity-50"
          >
            <RotateCcw className="size-3.5" />
            {countdown > 0
              ? `درخواست مجدد کد تا ${toFa(countdown)} ثانیه`
              : "درخواست مجدد کد"}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
