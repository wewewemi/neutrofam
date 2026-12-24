"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarClock,
  ClipboardCheck,
  FlaskConical,
  Layers,
  Phone,
  ShieldPlus,
  Sparkles,
  ThumbsUp,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "@/lib/router";
import { Breadcrumbs } from "@/components/shared/ui-bits";
import { brands } from "@/lib/data/reference";
import { toFa } from "@/lib/format";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const stats = [
  { icon: CalendarClock, value: `${toFa(10)}+`, label: "سال تجربه" },
  { icon: Users, value: `${toFa(450)}+`, label: "مشتری فعال" },
  { icon: Layers, value: toFa(12), label: "گروه کاری" },
  { icon: ThumbsUp, value: `${toFa(98)}٪`, label: "رضایت مشتری" },
];

const values = [
  {
    icon: ClipboardCheck,
    title: "شفافیت فنی",
    description:
      "برای هر محصول مدارک کامل فنی شامل COA، SDS و TDS ارائه می‌شود؛ چیزی که در مدارک می‌بینید دقیقاً همان چیزی است که دریافت می‌کنید.",
  },
  {
    icon: BadgeCheck,
    title: "تضمین اصالت",
    description:
      "تمام مواد مستقیماً از تولیدکنندگان معتبر داخلی و خارجی تأمین و پیش از تحویل با گواهی آنالیز مطابقت داده می‌شوند.",
  },
  {
    icon: Zap,
    title: "پاسخ‌گویی سریع",
    description:
      "تیم فروش و کارشناسان فنی ما حداکثر طی یک روز کاری به استعلام‌ها و درخواست‌های مشاوره فنی پاسخ می‌دهند.",
  },
  {
    icon: ShieldPlus,
    title: "مسئولیت ایمنی",
    description:
      "انبارش و حمل مواد بر اساس آیین‌نامه‌های ایمنی مواد شیمیایی و با بسته‌بندی استاندارد انجام می‌شود.",
  },
];

const milestones = [
  {
    year: toFa(1395),
    title: "تأسیس",
    description: "آغاز فعالیت با تمرکز بر تأمین مواد اولیه شوینده برای تولیدکنندگان تهران.",
  },
  {
    year: toFa(1398),
    title: "انبار اختصاصی",
    description: "راه‌اندازی انبار استاندارد با مدیریت موجودی و ناحیه تفکیک‌شده مواد شیمیایی.",
  },
  {
    year: toFa(1401),
    title: "تیم فنی و آزمایشگاه",
    description: "تشکیل تیم مشاوره فرمولاسیون و راه‌اندازی آزمایشگاه کنترل کیفیت.",
  },
  {
    year: toFa(1403),
    title: "فروشگاه آنلاین",
    description: "راه‌اندازی فروشگاه آنلاین نوتروفام برای خرید مواد اولیه.",
  },
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "درباره نوتروفام" }]} />

      <div className="space-y-6">
        {/* Hero band */}
        <section className="relative overflow-hidden rounded-3xl bg-navy-900 text-white">
          <div className="absolute inset-0 bg-molecular-dots-light" aria-hidden />
          <div className="relative grid lg:grid-cols-2 gap-8 lg:gap-10 items-center p-6 md:p-10">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[12px] font-bold text-brand-300">
                <Sparkles className="size-3.5" aria-hidden />
                شیمی در پسِ نوآوری
              </span>
              <h1 className="mt-4 text-2xl md:text-4xl font-extrabold leading-snug">
                ما شیمی را به اعتماد تبدیل می‌کنیم
              </h1>
              <p className="mt-4 text-[14px] leading-8 text-navy-200">
                نوتروفام با مأموریت تأمین مواد اولیه شیمیایی برای صنایع شوینده، آرایشی، بهداشتی و
                صنعتی در ایران فعالیت می‌کند. ما هر محموله را با مدارک فنی کامل، گواهی آنالیز و
                پشتوانه تیمی از شیمیست‌ها به دست شما می‌رسانیم تا خط تولیدتان با خیالی آسوده کار
                کند.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-[12px] font-semibold text-navy-200">
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1.5">
                  بیش از {toFa(12)} گروه کاری
                </span>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1.5">
                  تأمین از برندهای معتبر جهانی
                </span>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1.5">
                  مشاوره فرمولاسیون رایگان
                </span>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="relative"
            >
              <img
                src="/images/content/about-facility.png"
                alt="نمای تأسیسات و انبار مواد اولیه نوتروفام"
                className="w-full aspect-[4/3] object-cover rounded-2xl border border-white/15"
              />
            </motion.div>
          </div>
          <p className="relative px-6 md:px-10 pb-5 text-[11px] text-navy-400">
            این صفحه بخشی از نمونه نمایشی نوتروفام است؛ برخی تصاویر و آمار به‌صورت نمونه ارائه
            شده‌اند.
          </p>
        </section>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-border bg-white card-shadow p-5 text-center"
            >
              <span className="mx-auto size-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <s.icon className="size-5" aria-hidden />
              </span>
              <p className="mt-3 text-2xl font-extrabold text-navy-900">{s.value}</p>
              <p className="mt-1 text-[13px] text-navy-500 font-medium">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Story */}
        <section className="grid lg:grid-cols-2 gap-6 lg:gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
          >
            <span className="inline-flex items-center gap-2 text-brand-600 text-sm font-bold mb-2">
              <span className="h-px w-6 bg-brand-500 rounded-full inline-block" aria-hidden />
              داستان ما
            </span>
            <h2 className="text-2xl md:text-[1.75rem] font-extrabold text-navy-900 leading-snug">
              داستان نوتروفام
            </h2>
            <p className="mt-4 text-navy-500 text-[13px] leading-8">
              نوتروفام در سال {toFa(1395)} با هدفی ساده اما بلندپروازانه شروع به کار کرد: تأمین
              مواد اولیه شیمیایی با کیفیت مطابق استانداردهای جهانی برای تولیدکنندگان ایرانی. امروز
              پس از بیش از یک دهه فعالیت، به یکی از منابع مطمئن صنایع شوینده، آرایشی، بهداشتی و
              صنعتی کشور تبدیل شده‌ایم.
            </p>
            <h3 className="mt-6 text-lg font-extrabold text-navy-900">از تأمین تا مشاوره فنی</h3>
            <p className="mt-3 text-navy-500 text-[13px] leading-8">
              باور ما ساده است: تأمین ماده اولیه تنها نیمی از مسیر است. تیمی از شیمیست‌ها و
              کارشناسان فرمولاسیون نوتروفام در کنار هر مشتری می‌ایستند تا مواد نه فقط بر اساس
              قیمت، بلکه بر اساس سازگاری با فرمول، پایداری محصول و بازدهی خط تولید انتخاب شوند.
            </p>
            <p className="mt-3 text-navy-500 text-[13px] leading-8">
              هر محموله پیش از بارگیری با گواهی آنالیز (COA)، برگه اطلاعات ایمنی (SDS) و برگه داده
              فنی (TDS) همراه می‌شود و در آزمایشگاه کنترل کیفیت ما پارامترهای کلیدی مانند خلوص، pH
              و درصد ماده فعال بررسی می‌گردد؛ تا آنچه به خط تولید شما می‌رسد، دقیقاً همان چیزی
              باشد که در مدارک فنی وعده داده شده است.
            </p>
          </motion.div>
          <div className="relative">
            <img
              src="/images/content/quality-lab.png"
              alt="آزمایشگاه کنترل کیفیت نوتروفام"
              className="w-full aspect-[4/3] object-cover rounded-2xl border border-border card-shadow"
            />
          </div>
        </section>

        {/* Values */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-extrabold text-navy-900">
              ارزش‌های ما
            </h2>
            <p className="mt-2 text-navy-500 text-[13px] leading-7 max-w-2xl">
              چهار اصل، معیار همه تصمیم‌های ما در تأمین، فروش و پشتیبانی است.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {values.map((v) => (
              <div
                key={v.title}
                className="rounded-2xl border border-border bg-white card-shadow p-5 md:p-6"
              >
                <span className="size-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <v.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-[15px] font-extrabold text-navy-900">{v.title}</h3>
                <p className="mt-2 text-navy-500 text-[13px] leading-7">{v.description}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Timeline */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-8">
            <h2 className="text-xl md:text-2xl font-extrabold text-navy-900">مسیر رشد نوتروفام</h2>
            <p className="mt-2 text-navy-500 text-[13px] leading-7 max-w-2xl">
              از یک دفتر کوچک تأمین تا فروشگاه آنلاین تخصصی مواد اولیه شیمیایی.
            </p>
          </div>
          <div className="relative">
            {/* horizontal connector — md and up */}
            <span
              className="hidden md:block absolute top-[7px] right-0 left-0 h-px bg-navy-200"
              aria-hidden
            />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-5">
              {milestones.map((m, i) => (
                <div key={m.year} className="relative pr-8 md:pr-0 md:pt-9 last:pb-0">
                  {/* vertical connector — mobile only */}
                  {i < milestones.length - 1 && (
                    <span
                      className="md:hidden absolute top-[15px] right-[7px] -bottom-6 w-px bg-navy-200"
                      aria-hidden
                    />
                  )}
                  <span
                    className="absolute top-0 right-0 size-[15px] rounded-full bg-white border-[3px] border-brand-600"
                    aria-hidden
                  />
                  <span className="inline-flex rounded-full bg-navy-900 text-white text-xs font-bold px-3 py-1">
                    {m.year}
                  </span>
                  <h3 className="mt-3 text-[15px] font-extrabold text-navy-900">{m.title}</h3>
                  <p className="mt-1.5 text-navy-500 text-[13px] leading-7">{m.description}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Brands strip */}
        <section>
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-extrabold text-navy-900">
              تأمین از منابع معتبر جهانی
            </h2>
            <p className="mt-2 text-navy-500 text-[13px] leading-7 max-w-2xl">
              مواد اولیه نوتروفام از تولیدکنندگان شناخته‌شده دنیا و برندهای معتبر داخل کشور تأمین
              می‌شود.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {brands.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-border bg-white card-shadow p-4 flex items-center gap-3"
              >
                <span className="size-10 rounded-xl bg-navy-50 text-navy-700 flex items-center justify-center shrink-0">
                  <FlaskConical className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold text-navy-900 truncate" dir="auto">
                    {b.name}
                  </p>
                  <p className="text-[11px] text-navy-500 mt-0.5">{b.country}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA band */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="relative overflow-hidden rounded-3xl bg-brand-50 border border-brand-200 p-6 md:p-10 text-center"
        >
          <div className="absolute inset-0 bg-molecular-dots opacity-60" aria-hidden />
          <div className="relative">
            <h2 className="text-xl md:text-2xl font-extrabold text-navy-900">
              با کارشناسان ما صحبت کنید
            </h2>
            <p className="mt-3 text-navy-500 text-[13px] md:text-sm leading-8 max-w-xl mx-auto">
              برای انتخاب ماده اولیه مناسب یا دریافت مدارک فنی، تیم فروش و کارشناسان فنی نوتروفام
              آماده پاسخ‌گویی به شما هستند.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/contact"
                className="h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="size-4" aria-hidden />
                تماس با ما
              </Link>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
