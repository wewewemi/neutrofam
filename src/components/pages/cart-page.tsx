"use client";

import { useMemo } from "react";
import { ShoppingBag, Trash2, ArrowLeft, Truck, ShieldCheck, FlaskConical } from "lucide-react";
import { useCart, useHydrated } from "@/lib/stores";
import { getProductById, getPackage } from "@/lib/data/products";
import { getKgPrice, formatKgFa, formatWeightFa } from "@/lib/pricing";
import { discountCodes } from "@/lib/data/reference";
import { formatNumberFa } from "@/lib/format";
import { Breadcrumbs, EmptyState } from "@/components/shared/ui-bits";
import { MobileCartBar } from "@/components/shared/mobile-cart-bar";
import { PackageStepper, QtyStepper } from "@/components/shared/product-card";
import { Link, navigate, useHashRoute } from "@/lib/router";
import { requireLogin } from "@/lib/auth-guard";
import { cn } from "@/lib/utils";
import type { CartLine } from "@/lib/types";

const itemCard = "grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 rounded-2xl border border-border bg-white card-shadow p-3 sm:flex sm:gap-4 sm:p-4";
const itemActions = "col-span-full flex flex-wrap items-center justify-between gap-2 mt-3 border-t border-border pt-3 sm:border-0 sm:pt-0";

export interface CartTotals {
  subtotal: number;
  discount: number;
  total: number;
  couponValid: boolean;
  couponDescription?: string;
}

export function computeTotals(lines: CartLine[], couponCode: string | null): CartTotals {
  let subtotal = 0;
  for (const line of lines) {
    const product = getProductById(line.productId);
    if (!product) continue;
    if (line.unit === "kg") {
      // formulation lines are priced per kilogram from the existing catalog
      const kgPrice = getKgPrice(product);
      if (kgPrice !== null) subtotal += Math.round(kgPrice * line.qty);
      continue;
    }
    const pkg = getPackage(product, line.packageId);
    subtotal += pkg.price * line.qty;
  }
  let discount = 0;
  let couponValid = false;
  let couponDescription: string | undefined;
  if (couponCode) {
    const dc = discountCodes.find((d) => d.code === couponCode.toUpperCase());
    if (dc && subtotal >= dc.minAmount) {
      couponValid = true;
      couponDescription = dc.description;
      discount = dc.type === "percent" ? Math.round((subtotal * dc.value) / 100) : dc.value;
      discount = Math.min(discount, subtotal);
    }
  }
  return { subtotal, discount, total: Math.max(0, subtotal - discount), couponValid, couponDescription };
}

/* ------------------------------------------------------------------ */

export function CartPage() {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const couponCode = useCart((s) => s.couponCode);
  const updateQty = useCart((s) => s.updateQty);
  const removeLine = useCart((s) => s.removeLine);
  const removeFormulation = useCart((s) => s.removeFormulation);

  const totals = useMemo(
    () => computeTotals(lines, couponCode),
    [lines, couponCode]
  );

  if (!hydrated) {
    return <div className="max-w-7xl mx-auto px-4 py-8"><div className="skeleton-shimmer h-64 rounded-2xl" /></div>;
  }

  if (lines.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <EmptyState
          title="سبد خرید شما خالی است"
          description="به فروشگاه بروید و بسته‌بندی و تعداد هر محصول را انتخاب کنید."
          action={
            <Link
              href="/products"
              className="h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              رفتن به فروشگاه
              <ArrowLeft className="size-4" />
            </Link>
          }
        />
      </div>
    );
  }

  const checkout = (
    <button
      onClick={() => navigate("/checkout")}
      className="h-12 shrink-0 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2 px-3 sm:px-4 lg:w-full"
    >
      ادامه فرایند خرید
      <ArrowLeft className="hidden min-[360px]:block size-4.5" />
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 md:py-8">
      <MobileCartBar amount={totals.total} caption="مبلغ قابل پرداخت">
        {checkout}
      </MobileCartBar>
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "سبد خرید" }]} />
      <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 mb-4 sm:mb-6">
        سبد خرید
        <span className="text-base font-bold text-navy-400 mr-2">
          ({lines.length.toLocaleString("fa-IR")} قلم کالا)
        </span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-4 sm:gap-6 items-start">
        {/* Lines */}
        <div className="space-y-3">
          {lines.map((line) => {
            const product = getProductById(line.productId);
            if (!product) return null;

            /* ---- formulation (by-weight) line ---- */
            if (line.unit === "kg" && line.formulation) {
              const kgPrice = getKgPrice(product);
              const lineTotal = kgPrice !== null ? kgPrice * line.qty : 0;
              const overStock = line.qty > product.stockQty || product.stockStatus === "out_of_stock";
              const isFirstOfFormulation =
                lines.findIndex(
                  (l) => l.unit === "kg" && l.formulation?.slug === line.formulation?.slug
                ) === lines.indexOf(line);
              return (
                <div key={`${line.productId}-${line.packageId}`} className="space-y-2">
                  {isFirstOfFormulation && (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-2.5">
                      <FlaskConical className="size-4 text-brand-700 shrink-0" />
                      <p className="text-[12.5px] font-bold text-brand-800">
                        اقلام فرمولاسیون{" "}
                        <Link href={`/formulations/${line.formulation.slug}`} className="underline decoration-brand-300 underline-offset-4 hover:text-brand-900">
                          «{line.formulation.name}»
                        </Link>
                      </p>
                      <span className="text-[11px] text-brand-700/80 ms-auto shrink-0">
                        مقدار درخواستی: {formatWeightFa(line.formulation.requestedQty)}
                      </span>
                      <button type="button" aria-label="حذف فرمولاسیون از سبد"
                        className="grid size-10 place-items-center rounded-xl bg-white text-rose-600"
                        onClick={() => removeFormulation(line.formulation!.slug)}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  )}
                  <div className={itemCard}>
                    <Link href={`/product/${product.slug}`} className="row-span-2 shrink-0">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="size-16 sm:size-28 rounded-xl object-cover border border-border"
                      />
                    </Link>
                    <div className="contents sm:block flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${product.slug}`}
                          className="font-bold text-navy-900 text-[0.95rem] leading-7 hover:text-brand-700 transition-colors line-clamp-2"
                        >
                          {product.name}
                        </Link>
                        <button
                          onClick={() => {
                            removeLine(line.productId, line.packageId);
                          }}
                          className="size-9 shrink-0 rounded-lg text-navy-300 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors"
                          aria-label="حذف از سبد"
                        >
                          <Trash2 className="size-4.5" />
                        </button>
                      </div>
                      <p className="truncate text-right sm:text-left text-xs text-navy-500 mt-0.5" dir="ltr">{product.englishName}</p>

                      <div className="col-span-full flex items-center gap-2 mt-2.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold rounded-full px-2.5 py-1 bg-brand-50 text-brand-800 border border-brand-200">
                          <FlaskConical className="size-3" />
                          فروش بر اساس کیلوگرم
                        </span>
                        <span className={cn(
                          "text-[11px] font-bold rounded-full px-2.5 py-1",
                          overStock
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-50 text-emerald-700"
                        )}>
                          {overStock
                            ? `مقدار را کاهش دهید. موجودی: ${formatKgFa(product.stockQty)} کیلوگرم`
                            : `موجودی: ${formatKgFa(product.stockQty)} kg`}
                        </span>
                      </div>

                      <div className="col-span-full mt-3 grid grid-cols-[min(52%,10rem)_minmax(0,1fr)] items-center gap-2 border-t border-border pt-3 sm:border-0 sm:pt-0">
                        <QtyStepper
                          value={line.qty}
                          unit="kg"
                          min={0.001}
                          max={product.stockStatus === "out_of_stock" ? line.qty : product.stockQty}
                          onChange={(qty) => updateQty(line.productId, line.packageId, qty)}
                          onRemove={() => removeLine(line.productId, line.packageId)}
                          className="w-full border-brand-200 focus-within:ring-2 focus-within:ring-brand-500/40"
                        />
                        <div className="text-left min-w-0 [overflow-wrap:anywhere]">
                          <p className="text-[11px] text-navy-400">
                            هر کیلو: {kgPrice !== null ? `${formatNumberFa(kgPrice)} تومان` : "—"}
                          </p>
                          <p className="text-base font-extrabold text-navy-900 mt-0.5">
                            {formatNumberFa(Math.round(lineTotal))}
                            <span className="text-[10px] font-medium text-navy-400"> تومان</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            /* ---- regular package line ---- */
            const pkg = getPackage(product, line.packageId);
            const lineTotal = pkg.price * line.qty;
            return (
              <div
                key={`${line.productId}-${line.packageId}`}
                className={itemCard}
              >
                <Link href={`/product/${product.slug}`} className="row-span-2 shrink-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="size-16 sm:size-28 rounded-xl object-cover border border-border"
                  />
                </Link>
                <div className="contents sm:block flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/product/${product.slug}`}
                      className="font-bold text-navy-900 text-[0.95rem] leading-7 hover:text-brand-700 transition-colors line-clamp-2"
                    >
                      {product.name}
                    </Link>
                    {line.qty > product.minOrderQty && (
                      <button
                        onClick={() => removeLine(line.productId, line.packageId)}
                        className="size-10 shrink-0 rounded-xl text-rose-600 hover:bg-rose-50 flex items-center justify-center"
                        aria-label="حذف از سبد"
                      >
                        <Trash2 className="size-4.5" />
                      </button>
                    )}
                  </div>
                  <p className="truncate text-right sm:text-left text-xs text-navy-500 mt-0.5" dir="ltr">{product.englishName}</p>

                  {/* package selector */}
                  {product.packages.length > 1 ? (
                    <div className="col-span-full flex flex-wrap gap-1.5 mt-3">
                      {product.packages.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => {
                            if (p.id === line.packageId) return;
                            /* swapping the package re-adds the line — login required */
                            if (!requireLogin()) return;
                            removeLine(line.productId, line.packageId);
                            useCart.getState().addLine({ productId: line.productId, packageId: p.id, qty: line.qty });
                          }}
                          className={cn(
                            "text-[11px] min-h-10 sm:min-h-0 rounded-lg border px-2 py-1.5 font-bold transition-colors",
                            p.id === line.packageId
                              ? "border-brand-600 bg-brand-50 text-brand-800"
                              : "border-border text-navy-500 hover:border-brand-400"
                          )}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="col-span-full text-xs font-bold text-navy-600 mt-2.5">{pkg.label}</p>
                  )}

                  <div className={itemActions}>
                    <PackageStepper product={product} packageId={line.packageId} qty={line.qty} />
                    <div className="text-left ms-auto">
                      <p className="text-[11px] text-navy-400">
                        قیمت واحد: {formatNumberFa(pkg.price)} تومان
                      </p>
                      <p className="text-base font-extrabold text-navy-900 mt-0.5">
                        {formatNumberFa(lineTotal)}
                        <span className="text-[10px] font-medium text-navy-400"> تومان</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

        </div>

        {/* Summary — sticks below the fixed header while scrolling so it
            never slides under the menu; internally scrollable when taller
            than the viewport */}
        <aside className="min-w-0 lg:sticky lg:top-[172px] lg:max-h-[calc(100dvh-188px)] lg:overflow-y-auto nice-scrollbar self-start space-y-4">
          <div className="@container rounded-2xl border border-border bg-white card-shadow p-4 sm:p-5">
            <h2 className="font-extrabold text-navy-900 mb-3 sm:mb-4">خلاصه سفارش</h2>

            {/* Totals */}
            <dl className="space-y-3 border-t border-border pt-4 text-[13px] sm:text-sm [&>div]:flex [&>div]:flex-wrap [&>div]:items-baseline [&>div]:gap-x-3 [&>div]:gap-y-1 [&_dd]:ms-auto [&_dd]:text-end [&_dd]:tabular-nums [&_dd]:[overflow-wrap:anywhere]">
              <div>
                <dt className="text-navy-500">جمع کالاها</dt>
                <dd className="font-bold text-navy-900">{formatNumberFa(totals.subtotal)} تومان</dd>
              </div>
              {totals.discount > 0 && (
                <div className="text-brand-700">
                  <dt>تخفیف کد</dt>
                  <dd className="font-bold">
                    −{formatNumberFa(totals.discount)} تومان
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-navy-500">هزینه ارسال</dt>
                <dd className="text-[12px] font-bold text-navy-600">پس از انتخاب روش ارسال</dd>
              </div>
              <div className="border-t border-dashed border-border pt-3">
                <dt className="font-extrabold text-navy-900">مبلغ نهایی</dt>
                <dd className="font-extrabold text-base @[300px]:text-lg text-brand-700">
                  {formatNumberFa(totals.total)} تومان
                </dd>
              </div>
            </dl>

            <div className="hidden lg:block mt-5">{checkout}</div>
            <button
              onClick={() => navigate("/products")}
              className="w-full h-11 rounded-xl border border-border text-navy-600 font-bold text-sm mt-2 hover:border-navy-400 transition-colors"
            >
              بازگشت به فروشگاه
            </button>
          </div>

          {/* Notes */}
          <div className="rounded-2xl border border-border bg-white card-shadow p-5 space-y-3">
            <p className="flex items-start gap-2.5 text-[12px] text-navy-500 leading-6">
              <Truck className="size-4 text-brand-600 shrink-0 mt-0.5" />
              برای سفارش‌های بالای ۵ میلیون تومان در تهران، ارسال با پیک اکسپرس رایگان است.
            </p>
            <p className="flex items-start gap-2.5 text-[12px] text-navy-500 leading-6">
              <ShieldCheck className="size-4 text-brand-600 shrink-0 mt-0.5" />
              گواهی آنالیز (COA) همراه هر محموله ارسال می‌شود.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
