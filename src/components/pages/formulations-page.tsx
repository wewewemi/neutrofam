"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FlaskConical,
  Beaker,
  Package,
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
import { maxFormulationKg } from "@/lib/cart-inventory";
import { IngredientPackages, KgQtyInput, useFormulations } from "@/components/shared/formulation-controls";
import { MobileCartBar } from "@/components/shared/mobile-cart-bar";
import { getProductById } from "@/lib/data/products";
import {
  formatWeightFa,
  parseDecimalInput,
  toFaDigits,
} from "@/lib/pricing";
import {
  calculateFormulation,
  normalizeQtyKg,
  validateRequestedKg,
  GRAMS_PER_KG,
} from "@/lib/formulation-calc";
import { formatNumberFa } from "@/lib/format";
import { Breadcrumbs, EmptyState } from "@/components/shared/ui-bits";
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
  const { items, error } = useFormulations();

  return (
    <div className="max-w-7xl mx-auto px-3 py-3 sm:px-4 sm:py-6 lg:px-6 md:py-8">
      <div className="max-sm:[&>nav]:mb-3">
        <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "فرمول‌سازی" }]} />
      </div>

      {/* Header */}
      <div className="rounded-3xl border border-border bg-gradient-to-l from-brand-50 via-white to-white card-shadow mb-4 p-4 sm:mb-8 sm:p-6 md:p-8">
        <div className="flex items-center gap-3 sm:items-start sm:gap-4">
          <div className="size-10 sm:size-14 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-lg shadow-brand-600/25 shrink-0">
            <FlaskConical className="size-5 sm:size-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-navy-900">
              فرمول‌سازی
            </h1>
            <p className="text-navy-600 leading-6 mt-1 max-w-2xl text-[13px] sm:mt-2 sm:text-[15px] sm:leading-7">
              فرمول را انتخاب کنید و مقدار تولید را بنویسید تا وزن و هزینهٔ هر ماده را ببینید.
            </p>
          </div>
        </div>
      </div>

      {/* Body states */}
      {error ? (
        <EmptyState
          icon={<AlertTriangle className="size-8 text-rose-500" />}
          title="فهرست فرمول‌ها بارگذاری نشد"
          description="اتصال اینترنت را بررسی کنید و صفحه را دوباره باز کنید."
        />
      ) : items === null ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton-shimmer h-64 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<FlaskConical className="size-8 text-navy-300" />}
          title="هنوز فرمولی برای سفارش آماده نیست"
          description="برای انتخاب مواد اولیه می‌توانید از فروشگاه دیدن کنید."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {items.map((f, idx) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05, ease: "easeOut" }}
              className="group flex flex-col rounded-2xl border border-border bg-white card-shadow hover:card-shadow-hover transition-shadow overflow-hidden"
            >
              <div className="border-b border-dashed border-border p-4 sm:p-5 sm:pb-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                  <div className="hidden size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 sm:flex">
                    <Beaker className="size-5" />
                  </div>
                  <h2 className="font-extrabold leading-6 text-navy-900 [overflow-wrap:anywhere] transition-colors group-hover:text-brand-700 sm:col-span-2 sm:row-start-2">
                    {f.name}
                  </h2>
                  <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-bold text-navy-600">
                    {toFaDigits(f.ingredients.length)} ماده اولیه
                  </span>
                </div>
                {f.description && (
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-6 text-navy-600">{f.description}</p>
                )}
              </div>

              <div className="flex-1 space-y-3 px-4 py-3 sm:px-5 sm:py-4">
                {/* top 3 ingredients with percent bars */}
                {f.ingredients.slice(0, 3).map((ing) => (
                  <div key={ing.productId} className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 text-[12px] font-bold text-navy-700">
                      <span className="block leading-5 [overflow-wrap:anywhere]">{ing.productName}</span>
                      <IngredientPackages productId={ing.productId} />
                    </span>
                    <div className="hidden w-12 h-1.5 rounded-full bg-navy-100 overflow-hidden shrink-0 md:block xl:w-16">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${Math.min(100, ing.percent)}%` }}
                      />
                    </div>
                    <span className="shrink-0 rounded-lg bg-brand-50 px-2 py-1 text-xs font-extrabold text-brand-700 sm:bg-transparent sm:px-0" dir="ltr">
                      {toFaDigits(String(ing.percent).replace(".", "٫"))}٪
                    </span>
                  </div>
                ))}
                {f.ingredients.length > 3 && (
                  <p className="text-xs text-navy-600">
                    و {toFaDigits(f.ingredients.length - 3)} ماده دیگر…
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 items-center gap-3 border-t border-border bg-navy-50/40 p-4 sm:px-5 xl:grid-cols-[1fr_1fr_auto]">
                <div>
                  <p className="text-xs text-navy-600">پایه فرمول</p>
                  <p className="text-[13px] font-extrabold text-navy-800">
                    {formatWeightFa(f.baseTotalKg)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-navy-600">برآورد هزینه پایه</p>
                  <p className="text-[13px] font-extrabold text-brand-700 [overflow-wrap:anywhere]">
                    {f.baseBatchPrice !== null ? `${formatNumberFa(f.baseBatchPrice)} تومان` : "—"}
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/formulations/${f.slug}`)}
                  className="col-span-2 flex h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-800 active:scale-[0.97] xl:col-span-1"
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
    const [path, search] = hash.split("?");
    const previewKg = normalizeQtyKg(new URLSearchParams(search).get("kg"));
    const slug = path.replace(/^#\/formulations\//, "").replace(/\/$/, "");
    let alive = true;
    fetchFormulation(decodeURIComponent(slug)).then((f) => {
      if (!alive) return;
      if (f) {
        setData(f);
        const saved = useCart.getState().lines.find((line) => line.formulation?.slug === f.slug);
        setQtyInput(String(previewKg ?? saved?.formulation?.requestedQty ?? f.baseTotalKg));
      } else {
        setNotFound(true);
      }
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  /* requested amount in kg — parsed live from the input */
  const requested = useMemo(() => {
    const n = parseDecimalInput(qtyInput);
    if (n === null || n <= 0) return null;
    return unit === "g" ? n / GRAMS_PER_KG : n;
  }, [qtyInput, unit]);

  const maxKg = useMemo(
    () => data ? maxFormulationKg(data.ingredients, data.slug, lines) : 0,
    [data, lines]
  );
  const overLimit = requested !== null && requested > maxKg;

  const requestError = useMemo(() => {
    if (overLimit && maxKg > 0) return "برای این سفارش، مقدار تولید را کمتر کنید.";
    if (!touched) return null;
    if (requested === null) return "مقدار تولید را با عددی بزرگ‌تر از صفر وارد کنید.";
    return validateRequestedKg(requested);
  }, [requested, touched, overLimit, maxKg]);

  /* live calculation — no page reload, re-runs on every keystroke */
  const calc = useMemo(() => {
    if (!data || requested === null || validateRequestedKg(requested)) return null;
    return calculateFormulation(
      data.ingredients.map((i) => ({ productId: i.productId, qtyKg: i.qtyKg })),
      requested,
      { getProductById }
    );
  }, [data, requested]);

  const missingWeight = calc?.rows.some((row) => row.kgPrice === null) ?? false;
  const canOrder = maxKg > 0 && !!calc && !requestError && !missingWeight && calc.allInStock && !overLimit;

  const batch = data ? lines.filter((line) => line.formulation?.slug === data.slug) : [];
  const inCart = !!calc && batch.length === calc.rows.length && batch.length > 0 &&
    batch[0].formulation?.requestedQty === calc.totalKg &&
    calc.rows.every((row) => batch.some((line) => line.productId === row.productId && line.qty === row.requiredKg));

  const saveBatch = (kg: number) => {
    if (!data || validateRequestedKg(kg)) return;
    if (kg > maxFormulationKg(data.ingredients, data.slug, useCart.getState().lines)) return;
    const next = calculateFormulation(data.ingredients, kg, { getProductById });
    if (!next.allInStock || next.rows.some((row) => row.kgPrice === null)) return;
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
          title="این فرمول پیدا نشد"
          description="از فهرست فرمول‌ها گزینهٔ دیگری را انتخاب کنید."
          action={
            <Link
              href="/formulations"
              className="h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              فهرست فرمول‌ها
              <ArrowLeft className="size-4" />
            </Link>
          }
        />
      </div>
    );
  }
  const purchaseAction = inCart && canOrder ? (
    <div className="flex shrink-0 items-center gap-2 lg:w-full">
      <Link
        href="/cart"
        className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 text-xs font-bold text-white hover:bg-brand-700 sm:text-sm"
      >
        <ShoppingBag className="hidden size-4.5 sm:block" />
        مشاهده سبد خرید
      </Link>
      <button
        type="button"
        aria-label="حذف فرمولاسیون از سبد"
        className="grid size-11 place-items-center rounded-xl border border-rose-100 text-rose-600 hover:bg-rose-50"
        onClick={() => removeFormulation(data.slug)}
      >
        <Trash2 className="size-4.5" />
      </button>
    </div>
  ) : (
    <button
      onClick={() => {
        /* adding a formulation batch to the cart requires a logged-in user */
        if (!requireLogin()) return;
        if (requested) saveBatch(requested);
      }}
      disabled={!canOrder}
      className="h-12 px-4 lg:w-full shrink-0 rounded-xl font-bold text-sm flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white disabled:bg-navy-100 disabled:text-navy-400"
    >
      <ShoppingBag className="size-4.5" />
      {batch.length ? "به‌روزرسانی سبد" : "افزودن به سبد"}
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-6 md:py-8">
      <MobileCartBar amount={missingWeight || requestError ? null : calc?.totalPrice ?? null} caption="هزینه کل مواد">
        {purchaseAction}
      </MobileCartBar>
      <div className="max-sm:[&>nav]:mb-2 max-sm:[&>nav>span:last-child]:hidden">
        <Breadcrumbs
          items={[
            { label: "خانه", href: "/" },
            { label: "فرمول‌سازی", href: "/formulations" },
            { label: data.name },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_380px] gap-x-6 gap-y-3 sm:gap-y-6 items-start">
        {/* Calculator sidebar */}
        <aside className="contents lg:sticky lg:top-[172px] lg:col-start-2 lg:row-start-1 lg:block lg:space-y-4">
          <div className="rounded-2xl border border-border bg-white card-shadow px-4 py-3 sm:p-5">
            <h2 className="font-extrabold text-navy-900 flex items-center gap-2">
              <FlaskConical className="size-5 text-brand-600" />
              محاسبه‌گر فرمولاسیون
            </h2>
            <p className="text-[12px] text-navy-500 leading-5 sm:leading-6 sm:mt-1.5">
              مقدار تولید خود را وارد کنید
            </p>

            <div className="mt-3 space-y-1 sm:mt-4 sm:space-y-2">
              <KgQtyInput
                className="w-full"
                value={qtyInput}
                onChange={(v) => {
                  setTouched(true);
                  setQtyInput(v);
                }}
                unit={unit}
                maxKg={maxKg}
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
              {maxKg === 0 && (
                <p className="text-xs font-medium text-navy-600">فعلاً نمی‌توانید این فرمول را سفارش دهید.</p>
              )}
              {requestError && (
                <p className="text-[11.5px] font-bold text-rose-600 flex items-center gap-1">
                  <AlertTriangle className="size-3.5" />
                  {requestError}
                </p>
              )}
            </div>

            {/* result summary */}
            {calc && requested !== null && !requestError ? (
              <div className="mt-3 rounded-xl border border-brand-200 bg-brand-50/60 p-3 space-y-2 sm:mt-4 sm:p-4 sm:space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[13px]">
                  <span className="text-navy-600 font-bold">مقدار نهایی</span>
                  <span className="font-extrabold text-navy-900">{formatWeightFa(requested)}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[13px]">
                  <span className="text-navy-600 font-bold">مجموع مواد لازم</span>
                  <span className="font-extrabold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="size-4 shrink-0" aria-label="برابر با مقدار نهایی" />
                    {formatWeightFa(calc.totalKg)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[13px]">
                  <span className="text-navy-600 font-bold">هزینه کل مواد</span>
                  <span className="font-extrabold text-brand-700 text-[15px] [overflow-wrap:anywhere]">
                    {missingWeight ? "—" : `${formatNumberFa(calc.totalPrice)} تومان`}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-border p-4 text-[12px] text-navy-400 leading-6 flex items-start gap-2">
                <Info className="size-4 shrink-0 mt-0.5" />
                با وارد کردن مقدار تولید، وزن و هزینهٔ هر ماده را می‌بینید.
              </div>
            )}

            {missingWeight && (
              <p className="mt-3 text-xs leading-6 text-amber-800" role="status">
                وزن بعضی بسته‌ها مشخص نیست. پیش از سفارش، واحد فروش هر ماده را بررسی کنید.
              </p>
            )}

            <div className="hidden lg:flex mt-4 justify-center">{purchaseAction}</div>
          </div>

          <div className="order-last rounded-2xl border border-border bg-white card-shadow p-5 space-y-3 lg:order-none">
            <p className="flex items-start gap-2.5 text-[12px] text-navy-500 leading-6">
              <Package className="size-4 text-brand-600 shrink-0 mt-0.5" />
              بسته‌بندی‌ها را زیر نام هر ماده می‌بینید. هزینه بر اساس وزن مورد نیاز شما محاسبه می‌شود.
            </p>
            <p className="flex items-start gap-2.5 text-[12px] text-navy-500 leading-6">
              <CheckCircle2 className="size-4 text-brand-600 shrink-0 mt-0.5" />
              با تغییر مقدار تولید، نسبت مواد ثابت می‌ماند و وزن هر ماده متناسب با سفارش شما تغییر می‌کند.
            </p>
          </div>
        </aside>

        {/* Formula overview and ingredients */}
        <div className="contents lg:col-start-1 lg:row-start-1 lg:block lg:overflow-hidden lg:rounded-2xl lg:border lg:border-border lg:bg-white lg:card-shadow">
          <div className="order-first overflow-hidden rounded-2xl border border-border bg-white card-shadow lg:rounded-none lg:border-0 lg:shadow-none">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:p-5 sm:pb-4 border-border lg:border-b bg-gradient-to-l from-brand-50/70 to-transparent">
              <div className="flex min-w-0 items-center gap-3">
                <div className="size-9 sm:size-11 shrink-0 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-600/25">
                  <Beaker className="size-5.5" />
                </div>
                <div>
                  <h1 className="text-base sm:text-lg md:text-xl font-extrabold text-navy-900 [overflow-wrap:anywhere]">{data.name}</h1>
                  <p className="text-[12px] text-navy-600 mt-0.5">
                    پایه فرمول: {formatWeightFa(data.baseTotalKg)} • {toFaDigits(data.ingredients.length)} ماده اولیه
                  </p>
                </div>
              </div>
            </div>

            {data.description && (
              <p className="text-[13px] text-navy-600 leading-6 px-4 py-2 [overflow-wrap:anywhere] sm:leading-7 sm:px-5 sm:py-4 border-t border-dashed border-border lg:border-t-0 lg:border-b">
                {data.description}
              </p>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-white card-shadow lg:rounded-none lg:border-0 lg:shadow-none">
            <h2 className="border-b border-border bg-navy-50 px-4 py-3 text-sm font-extrabold text-navy-900 md:hidden">مواد اولیه فرمول</h2>
            <table className="block w-full text-sm md:table md:table-fixed">
              <caption className="sr-only">مواد اولیه فرمول {data.name}</caption>
              <thead className="sr-only md:not-sr-only md:table-header-group">
                <tr className="bg-navy-50 text-xs font-bold text-navy-600">
                  <th scope="col" className="w-[36%] px-4 py-3.5 text-start">ماده اولیه و بسته‌بندی</th>
                  <th scope="col" className="w-[10%] px-1 py-3.5 text-center">درصد ترکیب</th>
                  <th scope="col" className="w-[12%] px-1 py-3.5 text-center">مقدار پایه</th>
                  <th scope="col" className="w-[14%] bg-brand-50 px-1 py-3.5 text-center text-brand-800">مقدار لازم</th>
                  <th scope="col" className="w-[13%] px-1 py-3.5 text-center">قیمت هر کیلو <span className="block text-[10px] font-medium">تومان</span></th>
                  <th scope="col" className="w-[15%] px-1 py-3.5 text-center">مبلغ <span className="block text-[10px] font-medium">تومان</span></th>
                </tr>
              </thead>
              <tbody className="block divide-y divide-border md:table-row-group">
                {data.ingredients.map((ing, index) => {
                  const row = calc?.rows[index];
                  const percent = toFaDigits(String(row?.percent ?? ing.percent).replace(".", "٫"));
                  const weight = ing.kgPrice !== null;
                  return (
                    <tr
                      key={ing.productId}
                      className="grid grid-cols-2 gap-x-3 gap-y-2.5 p-3 sm:p-4 md:table-row md:p-0 md:hover:bg-navy-50/40"
                    >
                      <th scope="row" className="col-span-2 min-w-0 text-start md:px-4 md:py-4">
                        <Link href={`/product/${ing.slug}`} className="group flex items-start gap-3 md:items-center">
                          <img
                            src={ing.image}
                            alt=""
                            className="size-11 shrink-0 rounded-lg border border-border object-cover"
                            loading="lazy"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[13px] font-extrabold leading-6 text-navy-900 [overflow-wrap:anywhere] group-hover:text-brand-700">
                              {ing.productName}
                            </span>
                            <IngredientPackages productId={ing.productId} />
                          </span>
                        </Link>
                      </th>
                      <td className="flex items-center justify-between gap-1 md:table-cell md:px-1 md:py-4 md:text-center">
                        <span className="text-xs text-navy-600 md:hidden">سهم ماده</span>
                        <span className="inline-block rounded-full bg-brand-50 px-2 py-1 text-xs font-bold text-brand-800" dir="ltr">
                          {percent}٪
                        </span>
                      </td>
                      <td className="min-w-0 flex items-center justify-between gap-1 md:table-cell md:px-1 md:py-4 md:text-center">
                        <span className="text-xs text-navy-600 md:hidden">پایه</span>
                        <span className="text-[12px] font-bold text-navy-700 [overflow-wrap:anywhere] sm:text-[13px]">
                          {weight ? formatWeightFa(ing.qtyKg) : "—"}
                        </span>
                      </td>
                      <td className="min-w-0 rounded-lg bg-brand-50 p-2.5 md:table-cell md:rounded-none md:bg-brand-50/60 md:px-1 md:py-4 md:text-center">
                        <span className="mb-1 block text-xs text-brand-700 md:hidden">مقدار لازم</span>
                        <span className="text-[13px] font-extrabold text-brand-800 [overflow-wrap:anywhere]">
                          {row && weight ? formatWeightFa(row.requiredKg) : "—"}
                        </span>
                      </td>
                      <td className="min-w-0 rounded-lg bg-navy-50/70 p-2.5 md:table-cell md:rounded-none md:bg-transparent md:px-1 md:py-4 md:text-center">
                        <span className="mb-1 block text-xs text-navy-600 md:hidden">قیمت هر کیلو</span>
                        <span className="text-[13px] font-bold text-navy-700 tabular-nums [overflow-wrap:anywhere]">
                          {ing.kgPrice !== null ? formatNumberFa(ing.kgPrice) : "—"}
                          {weight && <span className="ms-1 text-[11px] font-medium md:hidden">تومان</span>}
                        </span>
                      </td>
                      <td className="col-span-2 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-dashed border-border pt-2.5 md:table-cell md:border-0 md:px-1 md:py-4 md:text-center">
                        <span className="text-xs font-bold text-navy-600 md:hidden">هزینه این ماده</span>
                        <span className="text-[13px] font-extrabold text-navy-900 tabular-nums [overflow-wrap:anywhere]">
                          {row?.lineTotal != null ? formatNumberFa(row.lineTotal) : "—"}
                          {row?.lineTotal != null && <span className="ms-1 text-[11px] font-medium md:hidden">تومان</span>}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {calc && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-4 sm:px-5 border-t border-border bg-navy-50 text-[13px]">
                <span className="font-bold text-navy-600 flex items-center gap-1.5">
                  <Scale className="size-4 text-brand-600" />
                  مجموع مواد
                </span>
                <span className="font-extrabold text-navy-900">
                  {formatWeightFa(calc.totalKg)}
                </span>
                <span className="font-bold text-brand-800">
                  {missingWeight ? "—" : `${formatNumberFa(calc.totalPrice)} تومان`}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}