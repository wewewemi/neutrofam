"use client";

import { memo, useState } from "react";
import { parseDecimalInput } from "@/lib/pricing";
import { motion } from "framer-motion";
import { Heart, Eye, ShoppingBag, Minus, Plus, FlaskConical, Trash2 } from "lucide-react";
import type { Product } from "@/lib/types";
import { getMinPrice } from "@/lib/data/products";
import { formatNumberFa, stockStatusLabels, badgeLabels } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Link } from "@/lib/router";
import { useCart, useWishlist, useHydrated } from "@/lib/stores";
import { requireLogin } from "@/lib/auth-guard";
import { useUI } from "@/lib/stores/ui";
import { DiscountBadge, Chip } from "@/components/shared/ui-bits";

interface ProductCardProps {
  product: Product;
  className?: string;
}

function ProductCardBase({ product, className }: ProductCardProps) {
  const hydrated = useHydrated();
  const defaultPkg = product.packages[0];
  const cartQty = useCart((s) => hydrated ? s.lines.find((line) =>
    line.productId === product.id && line.packageId === defaultPkg.id
  )?.qty : undefined);
  const oldPrice = defaultPkg.oldPrice;
  const discountPercent =
    oldPrice && oldPrice > defaultPkg.price
      ? Math.round(((oldPrice - defaultPkg.price) / oldPrice) * 100)
      : 0;

  const addLine = useCart((s) => s.addLine);
  const toggleWish = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => (hydrated ? s.ids.includes(product.id) : false));
  const setQuickView = useUI((s) => s.setQuickView);

  const stock = stockStatusLabels[product.stockStatus];
  const isOut = product.stockStatus === "out_of_stock";

  const handleAddToCart = () => {
    /* adding to the cart requires a logged-in user */
    if (!requireLogin()) return;
    addLine({ productId: product.id, packageId: product.packages[0].id, qty: product.minOrderQty });
  };

  const handleWishlist = () => {
    toggleWish(product.id);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={cn(
        "group relative flex flex-col rounded-2xl border border-border bg-white overflow-hidden card-shadow hover:card-shadow-hover transition-shadow duration-300",
        className
      )}
    >
      {/* Badges */}
      <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-1.5">
        {discountPercent > 0 && <DiscountBadge percent={discountPercent} />}
        {product.badge && product.badge !== "offer" && (
          <span className="inline-flex items-center bg-navy-900 text-white text-[11px] font-bold rounded-full px-2.5 py-0.5">
            {badgeLabels[product.badge]}
          </span>
        )}
      </div>

      {/* Hover quick actions (desktop) */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 md:opacity-0 md:translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
        <button
          onClick={handleWishlist}
          aria-label="افزودن به علاقه‌مندی‌ها"
          className={cn(
            "size-9 rounded-full flex items-center justify-center shadow-sm transition-colors",
            wished ? "bg-rose-500 text-white" : "bg-white text-navy-600 hover:bg-rose-50 hover:text-rose-500"
          )}
        >
          <Heart className={cn("size-4", wished && "fill-current")} />
        </button>
        <button
          onClick={() => setQuickView(product.id)}
          aria-label="مشاهده سریع"
          className="size-9 rounded-full bg-white text-navy-600 hover:bg-brand-50 hover:text-brand-600 hidden md:flex items-center justify-center shadow-sm transition-colors"
        >
          <Eye className="size-4" />
        </button>
      </div>

      {/* Image */}
      <Link href={`/product/${product.slug}`} className="block relative bg-navy-50/60 overflow-hidden">
        <span className="absolute inset-0 bg-gradient-to-tl from-white/0 via-transparent to-brand-100/30 opacity-0 group-hover:opacity-100 transition-opacity" />
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
      </Link>

      {/* Info */}
      <div className="flex flex-col flex-1 p-4 pt-3">
        <Link href={`/product/${product.slug}`} className="focus:outline-none">
          <h3 className="font-bold text-navy-900 text-[0.92rem] leading-6 line-clamp-2 group-hover:text-brand-700 transition-colors min-h-[3rem]">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <span className="text-[11px] text-navy-400 font-medium" dir="ltr">
            {product.englishName}
          </span>
        </div>
        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
          {product.formula && product.formula !== "—" && (
            <Chip dir="ltr">
              <FlaskConical className="size-3 me-1 text-brand-600" />
              {product.formula}
            </Chip>
          )}
          <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold", stock.color)}>
            {stock.label}
          </span>
        </div>

        <div className="mt-auto pt-3">
          {/* Price */}
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex flex-col">
              {oldPrice && oldPrice > defaultPkg.price && (
                <span className="text-xs text-navy-300 line-through">
                  {formatNumberFa(oldPrice * (cartQty ?? product.minOrderQty))}
                </span>
              )}
              <div className="flex items-baseline gap-1">
                <span className="text-lg md:text-xl font-extrabold text-navy-900">
                  {formatNumberFa(defaultPkg.price * (cartQty ?? product.minOrderQty))}
                </span>
                <span className="text-[11px] text-navy-500 font-medium">تومان</span>
              </div>
              <span className="text-[10px] text-navy-500 mt-0.5">
                {formatNumberFa(cartQty ?? product.minOrderQty)} × {defaultPkg.label}
              </span>
            </div>
          </div>

          {/* MOQ hint */}
          <p className="text-[10.5px] text-navy-400 mt-1">
            حداقل سفارش: {formatNumberFa(product.minOrderQty)} بسته
          </p>

          <div className="flex items-center justify-center mt-3">
            {cartQty ? (
              /* same footprint as the add button below: full row width, h-11 md:h-10 */
              <PackageStepper product={product} packageId={defaultPkg.id} qty={cartQty} size="sm" fullWidth className="h-11 md:h-10" />
            ) : (
              <button
                onClick={handleAddToCart}
                disabled={isOut}
                aria-label={isOut ? "ناموجود" : "افزودن به سبد"}
                className={cn(
                  "flex-1 min-w-0 h-11 md:h-10 rounded-xl text-[13px] md:text-sm font-bold flex items-center justify-center gap-1 md:gap-1.5 transition-all active:scale-[0.97] touch-manipulation",
                  isOut
                    ? "bg-navy-100 text-navy-400 cursor-not-allowed"
                    : "bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-600/20"
                )}
              >
                <ShoppingBag className="size-4 shrink-0" />
                <span className="truncate">
                  {isOut ? "ناموجود" : (
                    <>
                      <span className="md:hidden">افزودن</span>
                      <span className="hidden md:inline">افزودن به سبد</span>
                    </>
                  )}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export const ProductCard = memo(ProductCardBase);

/* ------------------------------------------------------------------ */
/* Compact horizontal card (for lists / order items / search results)  */
/* ------------------------------------------------------------------ */

export function ProductRowCard({ product }: { product: Product }) {
  const minPrice = getMinPrice(product);
  return (
    <Link
      href={`/product/${product.slug}`}
      className="flex items-center gap-3 p-3 rounded-xl hover:bg-navy-50/70 transition-colors group"
    >
      <img
        src={product.image}
        alt={product.name}
        className="size-16 rounded-lg object-cover border border-border shrink-0"
        loading="lazy"
      />
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-navy-900 text-sm line-clamp-1 group-hover:text-brand-700 transition-colors">
          {product.name}
        </h4>
        <p className="text-[11px] text-navy-400 mt-0.5" dir="ltr">
          {product.englishName}
        </p>
        <p className="text-sm font-extrabold text-brand-700 mt-1">
          {formatNumberFa(minPrice)}
          <span className="text-[10px] font-medium text-navy-400 ms-1">تومان</span>
        </p>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Qty stepper used in cart & quick view                               */
/* ------------------------------------------------------------------ */

export function PackageStepper({ product, packageId, qty, size = "md", fullWidth = false, className }: {
  product: Product;
  packageId: string;
  qty: number;
  size?: "sm" | "md" | "lg";
  /** stretch to fill the parent (same footprint as the add-to-cart button) */
  fullWidth?: boolean;
  className?: string;
}) {
  const update = useCart((s) => s.updateQty);
  const remove = useCart((s) => s.removeLine);
  return (
    <QtyStepper
      value={qty}
      min={product.minOrderQty}
      max={product.stockStatus === "out_of_stock" ? qty : Math.min(999, product.stockQty)}
      onChange={(next) => update(product.id, packageId, next)}
      onRemove={() => remove(product.id, packageId)}
      size={size}
      fullWidth={fullWidth}
      className={cn("border-brand-200 justify-between", className)}
    />
  );
}

function WeightField({ value, min, max, onChange }: {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="flex min-w-0 flex-1 items-center gap-0.5 text-xs text-navy-500">
      <input
        aria-label="وزن به کیلوگرم"
        inputMode="decimal"
        className="w-full min-w-0 text-center text-base font-bold tabular-nums text-navy-900"
        value={draft ?? value.toLocaleString("fa-IR", { useGrouping: false })}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          const raw = event.target.value;
          setDraft(raw);
          const next = parseDecimalInput(raw);
          if (next !== null && next >= min && next <= max) onChange(next);
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />
      kg
    </label>
  );
}

export function QtyStepper({
  value,
  unit = "pkg",
  onChange,
  onRemove,
  min = 1,
  max = 999,
  size = "md",
  fullWidth = false,
  className,
}: {
  value: number;
  unit?: "pkg" | "kg";
  onChange: (v: number) => void;
  onRemove?: () => void;
  min?: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  /** stretch to fill the parent box instead of hugging its content */
  fullWidth?: boolean;
  className?: string;
}) {
  const remove = value <= min ? onRemove : undefined;
  const kg = unit === "kg";
  const adjust = (direction: number) => {
    const next = kg ? (Math.round(value * 1000) + direction * 100) / 1000 : value + direction;
    onChange(direction < 0 ? Math.max(min, next) : Math.min(max, next));
  };
  const btn = fullWidth
    ? "h-full flex-1 min-w-0"
    : size === "sm" ? "size-8" : size === "lg" ? "size-11" : "size-10";
  const valueWidth = fullWidth
    ? "flex-1 min-w-0"
    : size === "sm" ? "w-9 text-sm" : size === "lg" ? "w-12 text-base" : "w-10 text-sm";

  return (
    <div
      dir="ltr"
      className={cn(
        fullWidth ? "flex w-full" : "inline-flex",
        "items-center rounded-xl border border-input bg-white overflow-hidden",
        className
      )}
    >
      <button
        type="button"
        onClick={remove ?? (() => adjust(-1))}
        className={cn(
          btn,
          "flex items-center justify-center text-navy-600 hover:bg-navy-50 transition-colors disabled:opacity-40 touch-manipulation"
        )}
        disabled={value <= min && !remove}
        aria-label={remove ? "حذف از سبد خرید" : kg ? "کاهش وزن" : "کاهش تعداد"}
      >
        {remove ? <Trash2 className="size-4 text-rose-600" /> : <Minus className="size-4" />}
      </button>
      {kg ? (
        <WeightField value={value} min={min} max={max} onChange={onChange} />
      ) : (
        <span className={cn(valueWidth, "text-center font-bold text-navy-900 tabular-nums select-none")}>
          {value.toLocaleString("fa-IR")}
        </span>
      )}
      <button
        type="button"
        onClick={() => adjust(1)}
        disabled={value >= max}
        className={cn(
          btn,
          "flex items-center justify-center text-navy-600 hover:bg-navy-50 transition-colors touch-manipulation"
        )}
        aria-label={kg ? "افزایش وزن" : "افزایش تعداد"}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
