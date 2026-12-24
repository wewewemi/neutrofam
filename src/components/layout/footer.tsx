"use client";

import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Truck,
  FileBadge,
  Headset,
  ArrowUp,
  ArrowLeft,
} from "lucide-react";
import { Logo } from "@/components/shared/brand";
import { Link } from "@/lib/router";
import { categories } from "@/lib/data/reference";

const TRUST_ITEMS = [
  { icon: ShieldCheck, title: "اصالت کالا", desc: "گواهی آنالیز (COA) برای تمام محموله‌ها" },
  { icon: Truck, title: "ارسال سراسری", desc: "تیپاکس، پست و باربری تریلی" },
  { icon: FileBadge, title: "مدارک فنی کامل", desc: "SDS و TDS قابل دانلود برای هر محصول" },
  { icon: Headset, title: "مشاوره فنی رایگان", desc: "پاسخ کارشناسان در کمتر از یک روز کاری" },
];

const QUICK_LINKS = [
  { href: "/products", label: "فروشگاه" },
  { href: "/products?offer=1", label: "پیشنهادهای ویژه" },
  { href: "/formulations", label: "فرمولاسازی" },
  { href: "/contact", label: "تماس با ما" },
  { href: "/track-order", label: "پیگیری سفارش" },
  { href: "/blog", label: "مجله دانش فنی" },
  { href: "/faq", label: "سوالات متداول" },
  { href: "/about", label: "درباره نوتروفام" },
];

const POLICY_LINKS = [
  { href: "/privacy", label: "حریم خصوصی" },
  { href: "/terms", label: "قوانین و مقررات" },
  { href: "/shipping-policy", label: "ارسال و مرجوعی" },
];

export function Footer() {
  const menus = [
    {
      title: "دسته‌بندی محصولات",
      links: [
        ...categories.slice(0, 5).map((category) => ({
          href: `/products?category=${category.id}`,
          label: category.name,
        })),
        { href: "/categories", label: "همه دسته‌ها" },
      ],
    },
    { title: "دسترسی سریع", links: QUICK_LINKS },
  ];

  return (
    <footer className="mt-auto bg-navy-900 text-navy-100" aria-label="پاورقی سایت">
      <div className="border-t border-border bg-white">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-3 gap-y-5 px-4 py-5 sm:gap-6 lg:grid-cols-4 lg:px-6 lg:py-7">
          {TRUST_ITEMS.map(({ icon: Icon, title, desc }) => (
            <li key={title} className="flex items-center gap-2 sm:gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 sm:size-11">
                <Icon aria-hidden className="size-4 sm:size-5" />
              </span>
              <div>
                <p className="text-xs font-bold leading-5 text-navy-900 sm:text-sm">{title}</p>
                <p className="mt-1 hidden text-xs leading-5 text-navy-500 sm:block">{desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto max-w-7xl px-4 lg:px-6">
        <div className="flex items-center justify-between gap-3 border-b border-white/15 py-5 sm:py-7">
          <div className="flex items-center gap-8">
            <Logo variant="dark" size="md" />
            <p className="hidden border-s border-white/20 ps-8 text-sm leading-7 text-navy-200 lg:block">
              تأمین مواد اولیه شیمیایی، صنعتی و بهداشتی برای تولیدکنندگان سراسر ایران
            </p>
          </div>
          <button
            type="button"
            aria-label="بازگشت به بالای صفحه"
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}
            className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-white/25 px-3 text-xs font-bold text-white transition-colors hover:bg-white/10"
          >
            <span className="hidden min-[360px]:inline">بازگشت به بالا</span>
            <ArrowUp aria-hidden className="size-4 text-brand-300" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-5 py-6 sm:gap-8 lg:grid-cols-[1.25fr_1fr_0.9fr] lg:py-10">
          <section className="col-span-2 border-b border-white/15 pb-5 sm:col-span-1 sm:border-0 sm:pb-0">
            <h2 className="mb-2 text-sm font-bold text-white lg:mb-4">ارتباط با نوتروفام</h2>
            <address className="text-[13px] not-italic leading-6 text-navy-100">
              <div className="flex flex-wrap gap-x-5 sm:flex-col sm:items-start">
                <a href="tel:+982191008877" className="flex min-h-11 items-center gap-2 hover:text-brand-300">
                  <Phone aria-hidden className="size-4 text-brand-300" />
                  <span dir="ltr">۰۲۱ - ۹۱۰۰۸۸۷۷</span>
                </a>
                <a href="mailto:sales@neutrofam.com" className="flex min-h-11 items-center gap-2 hover:text-brand-300">
                  <Mail aria-hidden className="size-4 text-brand-300" />
                  <span dir="ltr">sales@neutrofam.com</span>
                </a>
              </div>
              <p className="mt-2 flex gap-2">
                <Clock aria-hidden className="mt-1 size-4 shrink-0 text-brand-300" />
                شنبه تا پنجشنبه، ۸:۳۰ تا ۱۷:۳۰
              </p>
              <p className="mt-3 flex gap-2">
                <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-brand-300" />
                تهران، شهرک صنعتی چرمشهر، بلوار صنعت، پلاک ۴۲
              </p>
            </address>
          </section>

          {menus.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-2 text-sm font-bold text-white lg:mb-4">{title}</h2>
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex min-h-10 items-center gap-1 py-1 text-[13px] leading-6 text-navy-200 transition-colors hover:text-brand-300 lg:min-h-9"
                    >
                      {label}
                      {href === "/categories" && <ArrowLeft aria-hidden className="size-4 text-brand-300" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="bg-navy-950/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-navy-200 md:flex-row lg:px-6">
          <nav aria-label="قوانین و سیاست‌ها" className="flex flex-wrap justify-center gap-x-4">
            {POLICY_LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className="inline-flex min-h-10 items-center hover:text-brand-300">
                {label}
              </Link>
            ))}
          </nav>
          <div className="text-center text-[11px] leading-5 text-navy-300 md:text-end">
            <p>© {new Date().toLocaleDateString("fa-IR", { year: "numeric", timeZone: "Asia/Tehran" })} نوتروفام، تمامی حقوق محفوظ است.</p>
            <p>این نسخه نمایشی است و محصولات و قیمت‌ها نمونه هستند.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
