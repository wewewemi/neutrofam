"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  BookOpen,
  Info,
  Phone,
  HelpCircle,
  PackageSearch,
  ShieldCheck,
  ScrollText,
  Truck,
  Store,
  LayoutGrid,
  FlaskConical,
} from "lucide-react";
import { Logo } from "@/components/shared/brand";
import { Link } from "@/lib/router";
import { useUI } from "@/lib/stores/ui";

/* Mobile side menu. Entries that the bottom navigation bar already covers
   (خانه، دسته‌بندی‌ها، فرمولاسازی، حساب کاربری/ورود، جستجو) are intentionally
   NOT repeated here — the drawer only lists destinations the tab bar does
   not have, so nothing is duplicated between the two. */

export function MobileDrawer() {
  const open = useUI((s) => s.mobileMenuOpen);
  const setOpen = useUI((s) => s.setMobileMenuOpen);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-navy-950/50 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed top-0 bottom-0 right-0 z-[71] w-[86vw] max-w-[360px] bg-white lg:hidden flex flex-col shadow-2xl"
            aria-label="منوی موبایل"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-navy-900">
              <Logo variant="dark" size="sm" />
              <button
                onClick={() => setOpen(false)}
                className="size-9 flex items-center justify-center rounded-lg text-white/80 hover:bg-white/10"
                aria-label="بستن منو"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto nice-scrollbar">
              {/* Main links — everything already reachable from the bottom
                  tab bar (خانه، دسته‌بندی‌ها، فرمولاسازی، حساب) is omitted */}
              <nav className="py-2" aria-label="پیوندهای منو">
                {[
                  { href: "/products", label: "فروشگاه محصولات", icon: Store },
                  { href: "/categories", label: "دسته‌بندی‌ها", icon: LayoutGrid, tablet: true },
                  { href: "/formulations", label: "فرمول‌سازی", icon: FlaskConical, tablet: true },
                  { href: "/blog", label: "مجله نوتروفام", icon: BookOpen },
                  { href: "/about", label: "درباره نوتروفام", icon: Info },
                  { href: "/contact", label: "تماس با ما", icon: Phone },
                  { href: "/faq", label: "سوالات متداول", icon: HelpCircle },
                  { href: "/track-order", label: "پیگیری سفارش", icon: PackageSearch },
                ].map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={`items-center gap-3 px-4 py-3 text-sm font-semibold text-navy-700 hover:bg-brand-50 transition-colors ${l.tablet ? "hidden md:flex" : "flex"}`}
                  >
                    <l.icon className="size-4.5 text-brand-700" />
                    {l.label}
                  </Link>
                ))}
              </nav>

              {/* Policies */}
              <div className="border-t border-border py-2">
                <p className="px-4 py-2 text-[11px] font-bold text-navy-400">اطلاعات و قوانین</p>
                {[
                  { href: "/shipping-policy", label: "شرایط ارسال و مرجوعی", icon: Truck },
                  { href: "/privacy", label: "سیاست حفظ حریم خصوصی", icon: ShieldCheck },
                  { href: "/terms", label: "قوانین و مقررات", icon: ScrollText },
                ].map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-navy-600 hover:bg-navy-50 transition-colors"
                  >
                    <l.icon className="size-4 text-navy-300" />
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-border bg-navy-50">
              <p className="text-center text-[11px] text-navy-400">شیمی در پسِ نوآوری</p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
