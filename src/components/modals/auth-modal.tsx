"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ShieldCheck, FlaskConical, Factory } from "lucide-react";
import { useUI } from "@/lib/stores/ui";
import { useHashRoute } from "@/lib/router";
import { navigate } from "@/lib/router";
import { AuthForm } from "@/components/shared/auth-form";

/**
 * In-place login modal.
 *
 * Mobile  : bottom sheet (rounded top, drag-handle bar, full width).
 * Desktop : centered dialog card (max 420px), rounded corners.
 *
 * Opened by `requireLogin()` (add-to-cart gate) and by the header /
 * bottom-nav "ورود" entry points. After a successful login the modal
 * closes and — when a redirect target was recorded — the user lands on
 * the page they tried to act from.
 */
export function AuthModal() {
  const open = useUI((s) => s.authModalOpen);
  const redirect = useUI((s) => s.authModalRedirect);
  const close = useUI((s) => s.closeAuthModal);
  const route = useHashRoute();

  /* Escape to close + lock body scroll while the modal is open */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  const handleLoggedIn = () => {
    close();
    if (redirect && redirect !== route.path) navigate(redirect);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-navy-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label="ورود به حساب کاربری"
        >
          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="w-full sm:w-[min(420px,94vw)] bg-white rounded-t-3xl sm:rounded-3xl max-h-[92dvh] sm:max-h-[88dvh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-navy-50/60 shrink-0">
              <p className="text-sm font-bold text-navy-800">ورود / ثبت‌نام</p>
              <button
                onClick={close}
                className="size-9 rounded-full bg-white border border-border text-navy-500 hover:text-navy-900 flex items-center justify-center"
                aria-label="بستن"
              >
                <X className="size-4.5" />
              </button>
            </div>

            {/* Mobile drag handle */}
            <div className="sm:hidden pt-2.5 pb-1 shrink-0 bg-white">
              <span className="mx-auto block h-1.5 w-12 rounded-full bg-navy-200" aria-hidden />
            </div>

            {/* Content */}
            <div className="overflow-y-auto nice-scrollbar px-5 pb-6 pt-4 sm:px-6">
              {/* Compact brand strip */}
              <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-border bg-navy-50/60 px-3.5 py-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white">
                  <FlaskConical className="size-4.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold text-navy-900">پنل خرید صنعتی نوتروفام</p>
                  <p className="text-[11px] text-navy-400 flex items-center gap-1 mt-0.5">
                    <Factory className="size-3" />
                    ورود با شماره موبایل — بدون رمز عبور
                  </p>
                </div>
                <ShieldCheck className="size-4 text-brand-600 ms-auto shrink-0" aria-hidden />
              </div>

              <AuthForm onLoggedIn={handleLoggedIn} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
