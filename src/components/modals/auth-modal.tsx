"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Logo } from "@/components/shared/brand";
import { useUI } from "@/lib/stores/ui";
import { navigate, useHashRoute } from "@/lib/router";
import { AuthForm } from "@/components/shared/auth-form";

/**
 * Responsive login / signup modal.
 *
 * Mobile  (<640px): bottom sheet — full width, rounded top corners,
 *                   scrollable body, sits above the fixed bottom nav.
 * Desktop (≥640px): centered dialog card, max 420px wide.
 *
 * Opened with `openAuthModal()` — from the header account button, the
 * mobile bottom bar or the `requireLogin()` guards — and closed by the X
 * button, a tap on the overlay or the Escape key. After a successful
 * login the modal simply closes so the user continues what they were
 * doing; only when the caller asked for a different page does it
 * navigate there.
 */
export function AuthModal() {
  const open = useUI((s) => s.authModalOpen);
  const redirect = useUI((s) => s.authModalRedirect);
  const close = useUI((s) => s.closeAuthModal);
  const route = useHashRoute();

  /* Escape closes the modal; background scroll is locked while open. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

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
            className="w-full sm:w-[min(420px,94vw)] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92dvh] sm:max-h-[88dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle — mobile bottom-sheet affordance */}
            <div className="flex justify-center bg-white pt-2.5 sm:hidden" aria-hidden>
              <span className="h-1.5 w-10 rounded-full bg-navy-200" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-navy-50/60">
              <p className="text-sm font-bold text-navy-800">ورود به حساب کاربری</p>
              <button
                onClick={close}
                className="size-9 rounded-full bg-white border border-border text-navy-500 hover:text-navy-900 flex items-center justify-center"
                aria-label="بستن"
              >
                <X className="size-4.5" />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto nice-scrollbar px-5 py-5 sm:px-6 sm:py-6">
              <div className="mb-5 flex justify-center">
                <Logo variant="light" size="sm" showTagline />
              </div>

              <AuthForm
                onLoggedIn={() => {
                  close();
                  /* Only navigate when the caller asked for a page other
                     than the one the user is already on — otherwise they
                     simply continue what they were doing. */
                  if (redirect && redirect !== route.path) navigate(redirect);
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
