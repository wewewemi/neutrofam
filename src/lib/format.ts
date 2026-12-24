/* Persian (Farsi) formatting utilities for NEUTROFAM */

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Convert western digits inside a string to Persian digits */
export function toFa(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** Convert Persian/Arabic digits inside a string to western digits */
export function toEn(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

/** Format a number with thousand separators and Persian digits */
export function formatNumberFa(n: number): string {
  return toFa(n.toLocaleString("en-US"));
}

/** Format price in Toman with Persian digits */
export function formatPriceFa(n: number): string {
  return `${formatNumberFa(n)} تومان`;
}

/** Short price format: ۱۲٫۵ میلیون / ۴۵۰ هزار */
export function formatPriceShort(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    const v = Number.isInteger(m) ? String(m) : m.toFixed(1);
    return `${toFa(v.replace(".", "٫"))} میلیون تومان`;
  }
  if (n >= 1000) {
    return `${formatNumberFa(Math.round(n / 1000))} هزار تومان`;
  }
  return formatPriceFa(n);
}

/** Format a date ISO string to Persian (Jalali) date */
export function formatDateFa(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/** Format a datetime to Persian date + time */
export function formatDateTimeFa(date: Date | string): string {
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return String(date);
  }
}

/** Relative Persian date (n روز پیش) */
export function formatRelativeFa(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const days = Math.floor((now - then) / 86400000);
  if (days === 0) return "امروز";
  if (days === 1) return "دیروز";
  if (days < 7) return `${toFa(days)} روز پیش`;
  if (days < 30) return `${toFa(Math.floor(days / 7))} هفته پیش`;
  if (days < 365) return `${toFa(Math.floor(days / 30))} ماه پیش`;
  return formatDateFa(iso);
}

/** Validate Iranian mobile number: 09xxxxxxxxx (accepts Persian digits) */
export function isValidIranPhone(input: string): boolean {
  const en = toEn(input).replace(/[\s-]/g, "");
  return /^09\d{9}$/.test(en);
}

/** Normalize phone to plain english digits */
export function normalizePhone(input: string): string {
  return toEn(input).replace(/[\s-]/g, "");
}

/** Validate Iranian postal code: 10 digits, not starting with 0 */
export function isValidPostalCode(input: string): boolean {
  const en = toEn(input).replace(/\s/g, "");
  return /^(?![0])[1-9]\d{9}$/.test(en);
}

/** Persian ordinal not needed; simple percent format */
export function formatPercentFa(p: number): string {
  return `${toFa(p)}٪`;
}

export const stockStatusLabels: Record<
  string,
  { label: string; color: string }
> = {
  in_stock: { label: "موجود در انبار", color: "text-emerald-700 bg-emerald-50" },
  low_stock: { label: "موجودی محدود", color: "text-amber-700 bg-amber-50" },
  out_of_stock: { label: "ناموجود", color: "text-rose-700 bg-rose-50" },
  pre_order: { label: "پیش‌سفارش", color: "text-navy-700 bg-navy-50" },
};

export const badgeLabels: Record<string, string> = {
  bestseller: "پرفروش",
  new: "جدید",
  offer: "پیشنهاد ویژه",
};

/** Order status labels & flow */
export const orderStatusFlow = ["pending", "processing", "shipped", "delivered"] as const;

export const orderStatusLabels: Record<string, string> = {
  pending: "در انتظار بررسی",
  processing: "در حال آماده‌سازی",
  shipped: "ارسال شده",
  delivered: "تحویل داده شده",
  cancelled: "لغو شده",
};

/** Generate a display order code */
export function generateOrderCode(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `NF-${n}`;
}

export function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
