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
              مقدار دقیق هر ماده اولیه، درصد ترکیب و قیمت را ببینید؛ سپس کل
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
                    <span className="min-w-0 flex-1 text-[12px] font-bold text-navy-700">
                      <span className="block truncate">{ing.productName}</span>
                      <IngredientPackages productId={ing.productId} />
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
    if (overLimit && maxKg > 0) return "مقدار تولید را تا سقف مجاز کاهش دهید.";
    if (!touched) return null;
    if (requested === null) return "مقدار موردنظر را وارد کنید (عدد بزرگ‌تر از صفر).";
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
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 sm:py-6 md:py-8">
      <MobileCartBar amount={missingWeight || requestError ? null : calc?.totalPrice ?? null} caption="هزینه کل مواد">
        {purchaseAction}
      </MobileCartBar>
      <div className="max-sm:[&>nav]:mb-2 max-sm:[&>nav>span:last-child]:hidden">
        <Breadcrumbs
          items={[
            { label: "خانه", href: "/" },
            { label: "فرمولاسازی سفارشی", href: "/formulations" },
            { label: data.name },
          ]}
        />
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_380px] gap-x-6 gap-y-3 sm:gap-y-6 items-start">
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

            <div className="mt-2 space-y-1 sm:mt-4 sm:space-y-2">
              <label className="block text-[12px] font-bold text-navy-600">مقدار موردنظر تولید</label>
              <KgQtyInput
                className="w-full md:w-auto"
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
                <p className="text-xs font-medium text-navy-600">در حال حاضر امکان سفارش این فرمول وجود ندارد.</p>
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
                    {missingWeight ? "—" : `${formatNumberFa(calc.totalPrice)} تومان`}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-border p-4 text-[12px] text-navy-400 leading-6 flex items-start gap-2">
                <Info className="size-4 shrink-0 mt-0.5" />
                برای دیدن مقادیر و قیمت، مقدار تولید را وارد کنید.
              </div>
            )}

            {missingWeight && (
              <p className="mt-3 text-xs leading-6 text-amber-800" role="status">
                وزن معادل بسته برای بعضی مواد مشخص نیست. برای سفارش، واحد فروش را بررسی کنید.
              </p>
            )}

            <div className="hidden lg:flex mt-4 justify-center">{purchaseAction}</div>
          </div>

          <div className="order-last rounded-2xl border border-border bg-white card-shadow p-5 space-y-3 lg:order-none">
            <p className="flex items-start gap-2.5 text-[12px] text-navy-500 leading-6">
              <Package className="size-4 text-brand-600 shrink-0 mt-0.5" />
              بسته‌بندی‌های هر کالا زیر نام آن آمده‌اند. هزینه مواد بر اساس وزن موردنیاز فرمول محاسبه می‌شود.
            </p>
            <p className="flex items-start gap-2.5 text-[12px] text-navy-500 leading-6">
              <CheckCircle2 className="size-4 text-brand-600 shrink-0 mt-0.5" />
              درصدها همیشه ثابت‌اند و مستقل از مقدار تولید محاسبه می‌شوند؛ مجموع مواد دقیقاً برابر مقدار سفارش شماست.
            </p>
          </div>
        </aside>

        {/* Formula overview and ingredients */}
        <div className="contents lg:col-start-1 lg:row-start-1 lg:block lg:overflow-hidden lg:rounded-2xl lg:border lg:border-border lg:bg-white lg:card-shadow">
          <div className="order-first overflow-hidden rounded-2xl border border-border bg-white card-shadow lg:rounded-none lg:border-0 lg:shadow-none">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:p-5 sm:pb-4 border-border lg:border-b bg-gradient-to-l from-brand-50/70 to-transparent">
              <div className="flex items-center gap-3">
                <div className="size-9 sm:size-11 shrink-0 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-600/25">
                  <Beaker className="size-5.5" />
                </div>
                <div>
                  <h1 className="text-base sm:text-lg md:text-xl font-extrabold text-navy-900">{data.name}</h1>
                  <p className="text-[12px] text-navy-400 mt-0.5">
                    پایه فرمول: {formatWeightFa(data.baseTotalKg)} • {toFaDigits(data.ingredients.length)} ماده اولیه
                  </p>
                </div>
              </div>
            </div>

            {data.description && (
              <p className="text-[13px] text-navy-500 leading-6 px-4 py-2 sm:leading-7 sm:px-5 sm:py-4 border-t border-dashed border-border lg:border-t-0 lg:border-b">
                {data.description}
              </p>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-white card-shadow lg:rounded-none lg:border-0 lg:shadow-none">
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
                      className="grid grid-cols-2 gap-3 p-4 md:table-row md:p-0 md:hover:bg-navy-50/40"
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
                      <td className="col-span-2 flex items-center justify-between border-t border-border pt-3 md:table-cell md:border-0 md:px-1 md:py-4 md:text-center">
                        <span className="text-xs text-navy-500 md:hidden">درصد ترکیب</span>
                        <span className="inline-block rounded-full bg-brand-50 px-2 py-1 text-xs font-bold text-brand-800" dir="ltr">
                          {percent}٪
                        </span>
                      </td>
                      <td className="min-w-0 rounded-xl bg-navy-50/60 p-3 md:table-cell md:rounded-none md:bg-transparent md:px-1 md:py-4 md:text-center">
                        <span className="mb-1 block text-xs text-navy-500 md:hidden">مقدار پایه</span>
                        <span className="text-[13px] font-bold text-navy-700">
                          {weight ? formatWeightFa(ing.qtyKg) : "—"}
                        </span>
                      </td>
                      <td className="min-w-0 rounded-xl bg-brand-50 p-3 md:table-cell md:rounded-none md:bg-brand-50/60 md:px-1 md:py-4 md:text-center">
                        <span className="mb-1 block text-xs text-brand-700 md:hidden">مقدار لازم</span>
                        <span className="text-[13px] font-extrabold text-brand-800">
                          {row && weight ? formatWeightFa(row.requiredKg) : "—"}
                        </span>
                      </td>
                      <td className="min-w-0 px-1 md:table-cell md:py-4 md:text-center">
                        <span className="mb-1 block text-xs text-navy-500 md:hidden">قیمت هر کیلو</span>
                        <span className="text-[13px] font-bold text-navy-700 tabular-nums">
                          {ing.kgPrice !== null ? formatNumberFa(ing.kgPrice) : "—"}
                          {weight && <span className="ms-1 text-[11px] font-medium md:hidden">تومان</span>}
                        </span>
                      </td>
                      <td className="min-w-0 px-1 md:table-cell md:py-4 md:text-center">
                        <span className="mb-1 block text-xs text-navy-500 md:hidden">مبلغ</span>
                        <span className="text-[13px] font-extrabold text-navy-900 tabular-nums">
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
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-border bg-navy-50 text-[13px]">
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