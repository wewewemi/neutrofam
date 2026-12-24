"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FlaskConical,
  Beaker,
  Package,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  ArrowLeft,
  Scale,
  Info,
} from "lucide-react";
import { Link, navigate } from "@/lib/router";
import { useCart, useHydrated, makeFormulationLine } from "@/lib/stores";
import { requireLogin } from "@/lib/auth-guard";
import { MobileCartBar } from "@/components/shared/mobile-cart-bar";
import { products, getProductById } from "@/lib/data/products";
import {
  isWeightProduct,
  formatKgFa,
  formatWeightFa,
  parseDecimalInput,
  toFaDigits,
} from "@/lib/pricing";
import {
  calculateFormulation,
  validateRequestedKg,
  GRAMS_PER_KG,
} from "@/lib/formulation-calc";
import {
  formatNumberFa,
  stockStatusLabels,
} from "@/lib/format";
import { Breadcrumbs, EmptyState } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";
import type { FormulationView } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Data fetching                                                       */
/* ------------------------------------------------------------------ */

async function fetchFormulation(slug: string): Promise<FormulationView | null> {
  try {
    const res = await fetch(`/api/formulations/${encodeURIComponent(slug)}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.ok ? (data.formulation as FormulationView) : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Formulations list page — #/formulations                             */
/* ------------------------------------------------------------------ */

export function FormulationsPage() {
  const [items, setItems] = useState<FormulationView[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/formulations")
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        if (d.ok) setItems(d.formulations);
        else setError(true);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "فرمولاسازی سفارشی" }]} />

      {/* Header */}
      <div className="rounded-3xl border border-border bg-gradient-to-l from-brand-50 via-white to-white card-shadow p-6 md:p-8 mb-8">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="size-14 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-lg shadow-brand-600/25 shrink-0">
            <FlaskConical className="size-7" />
          </div>
          <div className="flex-1 min-w-[240px]">
            <h1 className="text-2xl md:text-3xl font-extrabold text-navy-900">
              فرمولاسازی سفارشی
            </h1>
            <p className="text-navy-500 leading-7 mt-2 max-w-2xl text-[15px]">
              فرمول آماده را انتخاب کنید، مقدار تولید خود را وارد کنید (حتی اعشاری) و بلافاصله
              مقدار دقیق هر ماده اولیه، درصد ترکیب، قیمت و موجودی انبار را ببینید؛ سپس کل
              فرمولاسیون را به‌صورت اقلام مجزا به سبد خرید اضافه کنید.
            </p>
          </div>
        </div>
      </div>

      {/* Body states */}
      {error ? (
        <EmptyState
          icon={<AlertTriangle className="size-8 text-rose-500" />}
          title="خطا در دریافت فرمولاسیون‌ها"
          description="اتصال سرور را بررسی کنید و صفحه را دوباره باز کنید."
        />
      ) : items === null ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton-shimmer h-64 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<FlaskConical className="size-8 text-navy-300" />}
          title="هنوز فرمولاسیونی ثبت نشده است"
          description="برای مشاهده فرمول‌های آماده، بعداً دوباره سر بزنید."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((f, idx) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05, ease: "easeOut" }}
              className="group flex flex-col rounded-2xl border border-border bg-white card-shadow hover:card-shadow-hover transition-shadow overflow-hidden"
            >
              <div className="p-5 pb-4 border-b border-dashed border-border">
                <div className="flex items-center justify-between gap-2">
                  <div className="size-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                    <Beaker className="size-5" />
                  </div>
                  <span className="text-[11px] font-bold text-navy-400 bg-navy-50 rounded-full px-2.5 py-1">
                    {toFaDigits(f.ingredients.length)} ماده اولیه
                  </span>
                </div>
                <h2 className="font-extrabold text-navy-900 mt-3 leading-7 group-hover:text-brand-700 transition-colors">
                  {f.name}
                </h2>
                <p className="text-[13px] text-navy-500 leading-6 mt-1.5 line-clamp-2">
                  {f.description || "بدون توضیحات"}
                </p>
              </div>

              <div className="p-5 py-4 space-y-2 flex-1">
                {/* top 3 ingredients with percent bars */}
                {f.ingredients.slice(0, 3).map((ing) => (
                  <div key={ing.productId} className="flex items-center gap-2">
                    <span className="text-[12px] font-bold text-navy-700 truncate flex-1">
                      {ing.productName}
                    </span>
                    <div className="w-16 h-1.5 rounded-full bg-navy-100 overflow-hidden shrink-0">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${Math.min(100, ing.percent)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-extrabold text-brand-700 w-12 text-left" dir="ltr">
                      {toFaDigits(String(ing.percent).replace(".", "٫"))}٪
                    </span>
                  </div>
                ))}
                {f.ingredients.length > 3 && (
                  <p className="text-[11px] text-navy-300 pt-1">
                    و {toFaDigits(f.ingredients.length - 3)} ماده دیگر…
                  </p>
                )}
              </div>

              <div className="px-5 pb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10.5px] text-navy-400">پایه فرمول</p>
                  <p className="text-[13px] font-extrabold text-navy-800">
                    {formatWeightFa(f.baseTotalKg)}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] text-navy-400">برآورد هزینه پایه</p>
                  <p className="text-[13px] font-extrabold text-brand-700">
                    {f.baseBatchPrice !== null ? `${formatNumberFa(f.baseBatchPrice)} تومان` : "—"}
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/formulations/${f.slug}`)}
                  className="h-10 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-[13px] flex items-center gap-1.5 transition-colors active:scale-[0.97] shrink-0"
                >
                  محاسبه
                  <ArrowLeft className="size-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Decimal quantity input (kg / g)                                     */
/* ------------------------------------------------------------------ */

export function KgQtyInput({
  value,
  onChange,
  unit,
  onUnitChange,
  error,
  size = "md",
}: {
  value: string;
  onChange: (v: string) => void;
  unit: "kg" | "g";
  onUnitChange?: (u: "kg" | "g") => void;
  error?: boolean;
  size?: "md" | "sm";
}) {
  return (
    <div
      className={cn(
        "inline-flex items-stretch rounded-xl border overflow-hidden bg-white",
        error ? "border-rose-400 ring-2 ring-rose-100" : "border-input focus-within:ring-2 focus-within:ring-brand-500/40"
      )}
      dir="ltr"
    >
      <button
        type="button"
        aria-label="کاهش"
        className={cn(
          "flex items-center justify-center text-navy-600 hover:bg-navy-50 transition-colors",
          size === "sm" ? "w-8" : "w-10"
        )}
        onClick={() => {
          const n = parseDecimalInput(value) ?? 0;
          const step = unit === "g" ? 100 : 0.1;
          const next = Math.max(unit === "g" ? 1 : 0.001, Number((n - step).toFixed(3)));
          onChange(String(next));
        }}
      >
        <Minus className="size-4" />
      </button>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="decimal"
        aria-label="مقدار موردنظر"
        className={cn(
          "text-center font-extrabold text-navy-900 tabular-nums outline-none bg-white",
          size === "sm" ? "w-20 text-sm py-1.5" : "w-28 text-base py-2"
        )}
      />
      <button
        type="button"
        aria-label="افزایش"
        className={cn(
          "flex items-center justify-center text-navy-600 hover:bg-navy-50 transition-colors",
          size === "sm" ? "w-8" : "w-10"
        )}
        onClick={() => {
          const n = parseDecimalInput(value) ?? 0;
          const step = unit === "g" ? 100 : 0.1;
          onChange(String(Number((n + step).toFixed(3))));
        }}
      >
        <Plus className="size-4" />
      </button>
      <div className="flex items-stretch border-s border-input">
        {onUnitChange ? (["kg", "g"] as const).map((u) => (
          <button
            key={u}
            type="button"
            onClick={() => onUnitChange(u)}
            className={cn(
              "px-2.5 text-[11px] font-extrabold transition-colors",
              unit === u ? "bg-brand-600 text-white" : "text-navy-400 hover:text-navy-600 bg-white"
            )}
          >
            {u === "kg" ? "kg" : "g"}
          </button>
        )) : <span className="px-2 self-center text-xs font-bold">{unit}</span>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Calculator page — #/formulations/[slug]                             */
/* ------------------------------------------------------------------ */

export function FormulationCalculatorPage() {
  const hydrated = useHydrated();
  const addFormulationLines = useCart((s) => s.addFormulation);
  const removeFormulation = useCart((s) => s.removeFormulation);
  const lines = useCart((s) => s.lines);

  const [data, setData] = useState<FormulationView | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [qtyInput, setQtyInput] = useState("");
  const [unit, setUnit] = useState<"kg" | "g">("kg");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const slug = hash.split("?")[0].replace(/^#\/formulations\//, "").replace(/\/$/, "");
    let alive = true;
    fetchFormulation(decodeURIComponent(slug)).then((f) => {
      if (!alive) return;
      if (f) {
        setData(f);
        const saved = useCart.getState().lines.find((line) => line.formulation?.slug === f.slug);
        setQtyInput(String(saved?.formulation?.requestedQty ?? f.baseTotalKg));
      } else {
        setNotFound(true);
      }
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const weightProducts = useMemo(() => products.filter(isWeightProduct), []);

  /* requested amount in kg — parsed live from the input */
  const requested = useMemo(() => {
    const n = parseDecimalInput(qtyInput);
    if (n === null || n <= 0) return null;
    return unit === "g" ? n / GRAMS_PER_KG : n;
  }, [qtyInput, unit]);

  const requestError = useMemo(() => {
    if (!touched) return null;
    if (requested === null) return "مقدار موردنظر را وارد کنید (عدد بزرگ‌تر از صفر).";
    return validateRequestedKg(requested);
  }, [requested, touched]);

  /* live calculation — no page reload, re-runs on every keystroke */
  const calc = useMemo(() => {
    if (!data || requested === null || requested <= 0) return null;
    return calculateFormulation(
      data.ingredients.map((i) => ({ productId: i.productId, qtyKg: i.qtyKg })),
      requested,
      { getProductById }
    );
  }, [data, requested]);

  const shortages = calc ? calc.stock.filter((s) => !s.ok) : [];

  const batch = data ? lines.filter((line) => line.formulation?.slug === data.slug) : [];
  const inCart = !!calc && batch.length === calc.rows.length && batch.length > 0 &&
    batch[0].formulation?.requestedQty === calc.totalKg &&
    calc.rows.every((row) => batch.some((line) => line.productId === row.productId && line.qty === row.requiredKg));

  const saveBatch = (kg: number) => {
    if (!data || validateRequestedKg(kg)) return;
    const next = calculateFormulation(data.ingredients, kg, { getProductById });
    if (next.stock.some((item) => !item.ok)) return;
    addFormulationLines(next.rows.map((row) =>
      makeFormulationLine(row.productId, data.slug, data.name, next.totalKg, row.requiredKg)
    ));
    setQtyInput(String(unit === "g" ? Math.round(next.totalKg * GRAMS_PER_KG) : next.totalKg));
  };

  if (!hydrated || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="skeleton-shimmer h-64 rounded-2xl" />
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<FlaskConical className="size-8 text-navy-300" />}
          title="فرمولاسیون پیدا نشد"
          description="ممکن است این فرمول حذف شده یا غیرفعال شده باشد."
          action={
            <Link
              href="/formulations"
              className="h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              فهرست فرمولاسیون‌ها
              <ArrowLeft className="size-4" />
            </Link>
          }
        />
      </div>
    );
  }
  const purchaseAction = inCart && calc ? (
    <div dir="ltr" className="flex shrink-0 items-center rounded-xl border border-brand-200 bg-white text-navy-700">
      <button type="button" aria-label="حذف فرمولاسیون از سبد" className="grid size-10 place-items-center text-rose-600" onClick={() => removeFormulation(data.slug)}>
        <Trash2 className="size-4" />
      </button>
      <button type="button" aria-label="کاهش مقدار فرمولاسیون" className="grid size-10 place-items-center disabled:opacity-40" disabled={calc.totalKg <= 0.001}
        onClick={() => saveBatch(Math.max(1, Math.round(calc.totalKg * 1000) - 100) / 1000)}>
        <Minus className="size-4" />
      </button>
      <span className="text-sm font-bold tabular-nums">{formatKgFa(calc.totalKg)} kg</span>
      <button type="button" aria-label="افزایش مقدار فرمولاسیون" className="grid size-10 place-items-center"
        onClick={() => saveBatch((Math.round(calc.totalKg * 1000) + 100) / 1000)}>
        <Plus className="size-4" />
      </button>
    </div>
  ) : (
    <button
      onClick={() => {
        /* adding a formulation batch to the cart requires a logged-in user */
        if (!requireLogin()) return;
        if (requested) saveBatch(requested);
      }}
      disabled={!calc || !!requestError || shortages.length > 0}
      className="h-12 px-4 lg:w-full shrink-0 rounded-xl font-bold text-sm flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white disabled:bg-navy-100 disabled:text-navy-400"
    >
      <ShoppingBag className="size-4.5" />
      {batch.length ? "به‌روزرسانی سبد" : "افزودن به سبد"}
    </button>
  );


  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <MobileCartBar amount={calc?.totalPrice ?? null} caption={calc ? formatWeightFa(calc.totalKg) : "مبلغ قابل پرداخت"}>
        {purchaseAction}
      </MobileCartBar>
      <Breadcrumbs
        items={[
          { label: "خانه", href: "/" },
          { label: "فرمولاسازی سفارشی", href: "/formulations" },
          { label: data.name },
        ]}
      />

      <div className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
        {/* Composition table */}
        <div className="rounded-2xl border border-border bg-white card-shadow overflow-hidden">
          <div className="flex items-center justify-between gap-3 p-5 pb-4 border-b border-border bg-gradient-to-l from-brand-50/70 to-transparent">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-600/25">
                <Beaker className="size-5.5" />
              </div>
              <div>
                <h1 className="text-lg md:text-xl font-extrabold text-navy-900">{data.name}</h1>
                <p className="text-[12px] text-navy-400 mt-0.5">
                  پایه فرمول: {formatWeightFa(data.baseTotalKg)} • {toFaDigits(data.ingredients.length)} ماده اولیه
                </p>
              </div>
            </div>
          </div>

          {data.description && (
            <p className="text-[13px] text-navy-500 leading-7 px-5 py-4 border-b border-dashed border-border">
              {data.description}
            </p>
          )}

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[11px] text-navy-400 bg-navy-50/60">
                  <th className="font-bold text-right px-4 py-3">ماده اولیه</th>
                  <th className="font-bold text-center px-2 py-3">درصد ترکیب</th>
                  <th className="font-bold text-center px-2 py-3">مقدار پایه</th>
                  <th className="font-bold text-center px-2 py-3">مقدار لازم برای سفارش شما</th>
                  <th className="font-bold text-center px-2 py-3">قیمت هر کیلو</th>
                  <th className="font-bold text-center px-2 py-3">مبلغ</th>
                  <th className="font-bold text-center px-4 py-3">موجودی انبار</th>
                </tr>
              </thead>
              <tbody>
                {calc?.rows.map((row, i) => {
                  const st = calc.stock[i];
                  const ing = data.ingredients[i];
                  const stock = stockStatusLabels[ing.stockStatus];
                  return (
                    <tr
                      key={row.productId}
                      className={cn(
                        "border-t border-border/70 transition-colors",
                        !st.ok ? "bg-rose-50/70" : "hover:bg-navy-50/40"
                      )}
                    >
                      <td className="px-4 py-3">
                        <Link href={`/product/${ing.slug}`} className="flex items-center gap-2.5 group/min-w-0">
                          <img
                            src={ing.image}
                            alt=""
                            className="size-10 rounded-lg object-cover border border-border shrink-0"
                            loading="lazy"
                          />
                          <span className="min-w-0">
                            <span className="block font-bold text-navy-900 text-[13px] line-clamp-1 group-hover/min:text-brand-700 transition-colors">
                              {ing.productName}
                            </span>
                            <span className="block text-[10.5px] text-navy-400 mt-0.5" dir="ltr">
                              {ing.englishName}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-2 py-3 text-center">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="text-[13px] font-extrabold text-brand-700" dir="ltr">
                            {toFaDigits(String(row.percent).replace(".", "٫"))}٪
                          </span>
                          <span className="w-10 h-1.5 rounded-full bg-navy-100 overflow-hidden hidden xl:block">
                            <span
                              className="block h-full rounded-full bg-brand-500"
                              style={{ width: `${Math.min(100, row.percent)}%` }}
                            />
                          </span>
                        </span>
                      </td>
                      <td className="px-2 py-3 text-center text-[13px] font-bold text-navy-600">
                        {formatKgFa(row.qtyKg)} kg
                      </td>
                      <td className="px-2 py-3 text-center">
                        <span className="text-[14px] font-extrabold text-navy-900" dir="ltr">
                          {formatKgFa(row.requiredKg)} kg
                        </span>
                        <span className="block text-[10.5px] text-navy-400 mt-0.5">
                          ≈ {toFaDigits(formatDecimalGrams(row.requiredGrams))} گرم
                        </span>
                      </td>
                      <td className="px-2 py-3 text-center text-[12.5px] font-bold text-navy-600" dir="ltr">
                        {row.kgPrice !== null ? formatNumberFa(row.kgPrice) : "—"}
                      </td>
                      <td className="px-2 py-3 text-center text-[13px] font-extrabold text-navy-900" dir="ltr">
                        {row.lineTotal !== null ? formatNumberFa(row.lineTotal) : "—"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {st.ok ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 rounded-full px-2.5 py-1">
                            <CheckCircle2 className="size-3.5" />
                            موجود ({formatKgFa(st.availableKg ?? 0)} kg)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 rounded-full px-2.5 py-1">
                            <AlertTriangle className="size-3.5" />
                            {st.availableKg === 0 ? "ناموجود" : `تنها ${formatKgFa(st.availableKg ?? 0)} kg`}
                          </span>
                        )}
                        <span className={cn("block text-[10px] mt-1 font-medium", stock.color, "rounded")}>
                          {stock.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-border">
            {calc?.rows.map((row, i) => {
              const st = calc.stock[i];
              const ing = data.ingredients[i];
              return (
                <div key={row.productId} className={cn("p-4", !st.ok && "bg-rose-50/60")}>
                  <div className="flex items-start gap-3">
                    <img
                      src={ing.image}
                      alt=""
                      className="size-12 rounded-lg object-cover border border-border shrink-0"
                      loading="lazy"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-navy-900 text-[13px] leading-5">{ing.productName}</p>
                      <p className="text-[10.5px] text-navy-400 mt-0.5" dir="ltr">{ing.englishName}</p>
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        <span className="text-[11px] font-extrabold text-brand-700 bg-brand-50 rounded-full px-2 py-0.5" dir="ltr">
                          {toFaDigits(String(row.percent).replace(".", "٫"))}٪
                        </span>
                        <span className="text-[12px] font-bold text-navy-700">
                          لازم: {formatWeightFa(row.requiredKg)}
                        </span>
                        <span className="text-[11px] text-navy-400">پایه: {formatKgFa(row.qtyKg)} kg</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <span className="text-[12.5px] font-extrabold text-navy-900">
                          {row.lineTotal !== null ? `${formatNumberFa(row.lineTotal)} تومان` : "—"}
                        </span>
                        {st.ok ? (
                          <span className="text-[11px] font-bold text-emerald-700">موجود در انبار</span>
                        ) : (
                          <span className="text-[11px] font-bold text-rose-700">
                            موجودی ناکافی ({formatKgFa(st.availableKg ?? 0)} kg)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {calc && (
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-border bg-navy-50/60 text-[13px]">
              <span className="font-bold text-navy-600 flex items-center gap-1.5">
                <Scale className="size-4 text-brand-600" />
                مجموع مواد:
              </span>
              <span className="font-extrabold text-navy-900" dir="ltr">
                {formatKgFa(calc.totalKg)} kg = {toFaDigits(formatDecimalGrams(calc.totalKg * GRAMS_PER_KG))} g
              </span>
            </div>
          )}
        </div>

        {/* Calculator sidebar */}
        <aside className="lg:sticky lg:top-36 space-y-4">
          <div className="rounded-2xl border border-border bg-white card-shadow p-5">
            <h2 className="font-extrabold text-navy-900 flex items-center gap-2">
              <FlaskConical className="size-5 text-brand-600" />
              محاسبه‌گر فرمولاسیون
            </h2>
            <p className="text-[12px] text-navy-400 leading-6 mt-1.5">
              مقدار تولید خود را وارد کنید؛ مقادیر هر ماده، قیمت و موجودی بلافاصله به‌روزرسانی می‌شود.
            </p>

            <div className="mt-4 space-y-2">
              <label className="text-[12px] font-bold text-navy-600">مقدار موردنظر تولید</label>
              <KgQtyInput
                value={qtyInput}
                onChange={(v) => {
                  setTouched(true);
                  setQtyInput(v);
                }}
                unit={unit}
                onUnitChange={(u) => {
                  // keep the physical amount when switching units
                  const n = parseDecimalInput(qtyInput);
                  if (n !== null && n > 0) {
                    setQtyInput(String(u === "g" ? Math.round(n * GRAMS_PER_KG) : n / GRAMS_PER_KG));
                  }
                  setUnit(u);
                }}
                error={!!requestError}
              />
              {requestError && (
                <p className="text-[11.5px] font-bold text-rose-600 flex items-center gap-1">
                  <AlertTriangle className="size-3.5" />
                  {requestError}
                </p>
              )}
            </div>

            {/* result summary */}
            {calc && requested !== null && !requestError ? (
              <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50/60 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-navy-600 font-bold">مقدار نهایی</span>
                  <span className="font-extrabold text-navy-900">{formatWeightFa(requested)}</span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-navy-600 font-bold">مجموع مواد لازم</span>
                  <span className="font-extrabold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="size-4" />
                    {formatWeightFa(calc.totalKg)} (دقیقاً برابر)
                  </span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-navy-600 font-bold">هزینه کل مواد</span>
                  <span className="font-extrabold text-brand-700 text-[15px]">
                    {formatNumberFa(calc.totalPrice)} تومان
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-border p-4 text-[12px] text-navy-400 leading-6 flex items-start gap-2">
                <Info className="size-4 shrink-0 mt-0.5" />
                برای دیدن مقادیر و قیمت، مقدار تولید را وارد کنید.
              </div>
            )}

            {/* stock summary */}
            {calc && shortages.length > 0 && (
              <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                <p className="text-[12.5px] font-extrabold text-rose-700 flex items-center gap-1.5">
                  <AlertTriangle className="size-4" />
                  موجودی انبار کافی نیست
                </p>
                <ul className="mt-2 space-y-1.5 text-[12px] text-rose-700 leading-6 list-disc list-inside">
                  {shortages.map((s) => (
                    <li key={s.productId}>
                      {s.product?.name ?? s.productId} — نیاز {formatKgFa(s.requiredKg)} kg از {formatKgFa(s.availableKg ?? 0)} kg
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="hidden lg:flex mt-4 justify-center">{purchaseAction}</div>
            {calc && shortages.length > 0 && (
              <p className="text-[11px] text-rose-500 mt-2 leading-5 text-center">
                تا زمان رفع کمبود موجودی، افزودن به سبد امکان‌پذیر نیست.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-white card-shadow p-5 space-y-3">
            <p className="flex items-start gap-2.5 text-[12px] text-navy-500 leading-6">
              <Package className="size-4 text-brand-600 shrink-0 mt-0.5" />
              هر ماده اولیه با انتخاب بسته‌بندی به‌صورت وزنی (کیلوگرم) و بر اساس قیمت روز فروشگاه قیمت‌گذاری می‌شود.
            </p>
            <p className="flex items-start gap-2.5 text-[12px] text-navy-500 leading-6">
              <CheckCircle2 className="size-4 text-brand-600 shrink-0 mt-0.5" />
              درصدها همیشه ثابت‌اند و مستقل از مقدار تولید محاسبه می‌شوند؛ مجموع مواد دقیقاً برابر مقدار سفارش شماست.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/** integer grams with Persian digits */
function formatDecimalGrams(g: number): string {
  return toFaDigits(Math.round(g).toLocaleString("en-US"));
}
