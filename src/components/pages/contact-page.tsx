"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircleQuestion,
  PackageSearch,
  Phone,
  Send,
} from "lucide-react";
import { Link } from "@/lib/router";
import { Breadcrumbs } from "@/components/shared/ui-bits";
import { isValidIranPhone, normalizePhone, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const SUBJECT_OPTIONS = [
  "استعلام قیمت",
  "مشاوره فنی فرمولاسیون",
  "پیگیری سفارش",
  "شکایت و انتقاد",
  "همکاری و نمایندگی",
  "سایر",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INPUT_CLASS =
  "w-full h-11 rounded-xl border border-input bg-white px-3.5 text-sm text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-colors";

const SALES_TEAM = [
  { unit: "فروش شوینده و سورفکتانت", name: "سعید رحیمی", ext: `داخلی ${toFa(101)}` },
  { unit: "فروش آرایشی و بهداشتی", name: "نگار موسوی", ext: `داخلی ${toFa(102)}` },
  { unit: "فروش صنعتی و آزمایشگاهی", name: "امیر کاظمی", ext: `داخلی ${toFa(103)}` },
];

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface ContactFormState {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

interface FieldErrors {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
}

const EMPTY_FORM: ContactFormState = {
  name: "",
  phone: "",
  email: "",
  subject: SUBJECT_OPTIONS[0],
  message: "",
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function ContactPage() {
  const [form, setForm] = useState<ContactFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const update = (field: keyof ContactFormState) => (value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (field in errors) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!form.name.trim()) next.name = "نام و نام خانوادگی الزامی است.";
    if (!form.phone.trim()) {
      next.phone = "شماره موبایل الزامی است.";
    } else if (!isValidIranPhone(form.phone)) {
      next.phone = "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)";
    }
    if (form.email.trim() && !EMAIL_REGEX.test(form.email.trim())) {
      next.email = "ایمیل معتبر نیست.";
    }
    if (!form.message.trim()) next.message = "متن پیام الزامی است.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending || !validate()) return;
    setSending(true);
    setStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: normalizePhone(form.phone),
          email: form.email.trim() || undefined,
          subject: form.subject,
          message: form.message.trim(),
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setStatus({
          type: "success",
          text: data.message ?? "پیام شما با موفقیت ارسال شد؛ کارشناسان ما در اولین فرصت با شما تماس می‌گیرند.",
        });
        setForm(EMPTY_FORM);
        setErrors({});
      } else {
        setStatus({ type: "error", text: data.error ?? "ارسال پیام ناموفق بود؛ لطفاً مجدداً تلاش کنید." });
      }
    } catch {
      setStatus({ type: "error", text: "خطای شبکه — در برقراری ارتباط با سرور مشکلی پیش آمد. لطفاً دوباره تلاش کنید." });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "تماس با ما" }]} />

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-navy-900">تماس با نوتروفام</h1>
          <p className="mt-2 text-navy-500 text-[13px] md:text-sm leading-8 max-w-2xl">
            برای استعلام قیمت، مشاوره فنی فرمولاسیون یا پیگیری سفارش‌ها با ما در ارتباط باشید؛ تیم
            فروش و پشتیبانی نوتروفام در روزهای کاری پاسخ‌گوی شماست.
          </p>
        </div>

        {/* Two columns: form + sidebar */}
        <div className="grid gap-6 lg:grid-cols-[1fr_380px] items-start">
          {/* Contact form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-border bg-white card-shadow p-5 md:p-6"
          >
            <h2 className="text-lg font-extrabold text-navy-900">فرم تماس</h2>
            <p className="mt-1.5 text-[12px] text-navy-500 leading-7">
              پیام خود را ثبت کنید؛ کارشناسان ما حداکثر طی یک روز کاری پاسخ می‌دهند.
            </p>

            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              {/* Name */}
              <div>
                <label htmlFor="contact-name" className="block text-[13px] font-bold text-navy-900 mb-1.5">
                  نام و نام خانوادگی <span className="text-rose-500" aria-hidden>*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => update("name")(e.target.value)}
                  placeholder="مثال: رضا محمدی"
                  className={cn(INPUT_CLASS, errors.name && "border-rose-400")}
                  aria-invalid={!!errors.name}
                />
                {errors.name && <p className="text-[11px] text-rose-600 mt-1">{errors.name}</p>}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="contact-phone" className="block text-[13px] font-bold text-navy-900 mb-1.5">
                  شماره موبایل <span className="text-rose-500" aria-hidden>*</span>
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  dir="ltr"
                  value={form.phone}
                  onChange={(e) => update("phone")(e.target.value)}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  className={cn(INPUT_CLASS, "text-right", errors.phone && "border-rose-400")}
                  aria-invalid={!!errors.phone}
                />
                {errors.phone && <p className="text-[11px] text-rose-600 mt-1">{errors.phone}</p>}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="contact-email" className="block text-[13px] font-bold text-navy-900 mb-1.5">
                  ایمیل <span className="text-navy-400 text-[11px] font-medium">(اختیاری)</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  dir="ltr"
                  value={form.email}
                  onChange={(e) => update("email")(e.target.value)}
                  placeholder="name@company.com"
                  className={cn(INPUT_CLASS, "text-right", errors.email && "border-rose-400")}
                  aria-invalid={!!errors.email}
                />
                {errors.email && <p className="text-[11px] text-rose-600 mt-1">{errors.email}</p>}
              </div>

              {/* Subject */}
              <div>
                <label htmlFor="contact-subject" className="block text-[13px] font-bold text-navy-900 mb-1.5">
                  موضوع
                </label>
                <select
                  id="contact-subject"
                  value={form.subject}
                  onChange={(e) => update("subject")(e.target.value)}
                  className={cn(INPUT_CLASS, "cursor-pointer")}
                >
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* Message */}
              <div className="sm:col-span-2">
                <label htmlFor="contact-message" className="block text-[13px] font-bold text-navy-900 mb-1.5">
                  متن پیام <span className="text-rose-500" aria-hidden>*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => update("message")(e.target.value)}
                  placeholder="درخواست یا سوال خود را با ذکر جزئیات بنویسید؛ مثلاً نام ماده، مقدار موردنیاز و کاربرد آن."
                  className={cn(
                    "w-full rounded-xl border border-input bg-white px-3.5 py-3 text-sm text-navy-900 leading-7 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-colors resize-y",
                    errors.message && "border-rose-400"
                  )}
                  aria-invalid={!!errors.message}
                />
                {errors.message && <p className="text-[11px] text-rose-600 mt-1">{errors.message}</p>}
              </div>
            </div>

            {status && (
              <p
                className={cn(
                  "mt-4 rounded-xl border px-3.5 py-2.5 text-[12.5px] font-bold leading-6",
                  status.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                )}
                role="status"
              >
                {status.text}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="mt-5 h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:pointer-events-none"
            >
              {sending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  در حال ارسال...
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden />
                  ارسال پیام
                </>
              )}
            </button>
          </form>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Info card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl border border-border bg-white card-shadow p-5 space-y-4"
            >
              <div className="flex items-start gap-3">
                <span className="size-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  <MapPin className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-[13px] font-bold text-navy-900">نشانی دفتر مرکزی</p>
                  <p className="mt-1 text-[13px] text-navy-500 leading-7">
                    تهران، شهرک صنعتی چرمشهر، بلوار صنعت، پلاک {toFa(42)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="size-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  <Phone className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-[13px] font-bold text-navy-900">شماره تماس</p>
                  <p className="mt-1 text-[13px] text-navy-500">
                    <span dir="ltr">۰۲۱-۹۱۰۰۸۸۷۷</span>
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="size-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  <Mail className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-[13px] font-bold text-navy-900">ایمیل فروش</p>
                  <p className="mt-1 text-[13px] text-navy-500">
                    <span dir="ltr">sales@neutrofam.com</span>
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="size-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  <Clock className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-[13px] font-bold text-navy-900">ساعات کاری</p>
                  <p className="mt-1 text-[13px] text-navy-500 leading-7">
                    شنبه تا پنجشنبه، {toFa("8:30")} تا {toFa("17:30")}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Quick links */}
            <div className="rounded-2xl border border-border bg-white card-shadow p-5">
              <h3 className="text-[15px] font-extrabold text-navy-900 mb-3">دسترسی سریع</h3>
              <div className="space-y-2.5">
                <QuickLink href="/track-order" icon={PackageSearch} label="پیگیری سفارش" />
                <QuickLink href="/faq" icon={MessageCircleQuestion} label="سوالات متداول" />
              </div>
            </div>

            {/* Sales team */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl border border-border bg-white card-shadow p-5"
            >
              <h3 className="text-[15px] font-extrabold text-navy-900 mb-1">تیم فروش</h3>
              <p className="text-[12px] text-navy-500 leading-7 mb-3">
                برای موضوعات تخصصی می‌توانید مستقیماً با کارشناس مربوطه تماس بگیرید.
              </p>
              <div className="space-y-2.5">
                {SALES_TEAM.map((m) => (
                  <div
                    key={m.ext}
                    className="flex items-center justify-between gap-3 rounded-xl bg-navy-50/70 px-3 py-2.5"
                  >
                    <div>
                      <p className="text-[13px] font-bold text-navy-900">{m.unit}</p>
                      <p className="text-[11px] text-navy-500 mt-0.5">{m.name}</p>
                    </div>
                    <span className="text-[11px] font-bold text-brand-700 bg-brand-50 border border-brand-200 rounded-full px-2.5 py-1 shrink-0">
                      {m.ext}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Map placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="relative overflow-hidden rounded-2xl border border-border bg-navy-50 h-56 flex items-center justify-center"
        >
          <div className="absolute inset-0 bg-molecular-dots" aria-hidden />
          <div className="relative flex flex-col items-center justify-center gap-2 text-center px-6">
            <span className="size-12 rounded-2xl bg-white text-brand-600 card-shadow flex items-center justify-center">
              <MapPin className="size-6" aria-hidden />
            </span>
            <p className="text-sm font-bold text-navy-900">
              نمایش نقشه در نسخه نهایی فعال می‌شود
            </p>
            <p className="text-[12px] text-navy-500">
              تهران، شهرک صنعتی چرمشهر، بلوار صنعت، پلاک {toFa(42)}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-white px-3.5 h-11 text-[13px] font-semibold text-navy-700 hover:border-brand-400 hover:text-brand-700 transition-colors"
    >
      <span className="flex items-center gap-2">
        <Icon className="size-4 text-brand-600" aria-hidden />
        {label}
      </span>
      <ChevronLeft className="size-4 text-navy-400" aria-hidden />
    </Link>
  );
}
