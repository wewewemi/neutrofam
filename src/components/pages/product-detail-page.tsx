"use client";

import { useEffect, useState } from "react";
import {
  ShoppingBag,
  Heart,
  FileDown,
  FlaskConical,
  Package,
  Building2,
  Globe,
  Truck,
  ShieldCheck,
  ClipboardCheck,
  Info,
  X,
  ZoomIn,
} from "lucide-react";
import {
  getProductBySlug,
  getProductById,
  getRelatedProducts,
  getPackage,
} from "@/lib/data/products";
import { categories, brands, solutions } from "@/lib/data/reference";
import { formatNumberFa, stockStatusLabels, badgeLabels } from "@/lib/format";
import {
  Breadcrumbs,
  Chip,
  DiscountBadge,
  EmptyState,
} from "@/components/shared/ui-bits";
import { MobileCartBar } from "@/components/shared/mobile-cart-bar";
import { PackageStepper } from "@/components/shared/product-card";
import { ProductCard } from "@/components/shared/product-card";
import { useCart, useWishlist, useHydrated, useRecent } from "@/lib/stores";
import { requireLogin } from "@/lib/auth-guard";
import { Link, navigate, useHashRoute } from "@/lib/router";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ProductDetailPage() {
  const route = useHashRoute();
  const slug = route.path.replace("/product/", "").replace(/^\//, "");
  const product = getProductBySlug(slug);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          title="محصول یافت نشد"
          description="این محصول ممکن است حذف شده یا آدرس اشتباه باشد."
        />
        <div className="text-center">
          <button
            onClick={() => navigate("/products")}
            className="h-11 px-6 rounded-xl bg-navy-900 text-white font-bold text-sm"
          >
            بازگشت به فروشگاه
          </button>
        </div>
      </div>
    );
  }

  return <ProductDetailBody key={product.id} product={product} />;
}

function ProductDetailBody({ product }: { product: Product }) {
  const hydrated = useHydrated();
  const addLine = useCart((s) => s.addLine);
  const toggleWish = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => (hydrated ? s.ids.includes(product.id) : false));
  const pushRecent = useRecent((s) => s.push);

  const [pkgId, setPkgId] = useState<string>(product.packages[0].id);
  const [draftQty, setDraftQty] = useState(product.minOrderQty);
  const cartLine = useCart((s) => hydrated
    ? s.lines.find((line) => line.productId === product.id && line.packageId === pkgId)
    : undefined
  );
  const qty = cartLine?.qty ?? draftQty;
  const [tab, setTab] = useState<"desc" | "specs" | "apps" | "docs">("desc");
  const recentIds = useRecent((s) => s.ids);

  /* gallery — product packshot plus its real category / application imagery */
  const category = categories.find((c) => c.id === product.categoryId);
  const solution = solutions.find((s) => s.categories.includes(product.categoryId));
  const gallery = Array.from(
    new Set(
      [
        { src: product.image, alt: product.name },
        ...(category?.image
          ? [{ src: category.image, alt: `دسته‌بندی ${category.name}` }]
          : []),
        ...(solution?.image
          ? [{ src: solution.image, alt: `کاربرد صنعتی ${product.name}` }]
          : []),
      ].map((g) => JSON.stringify(g))
    )
  ).map((s) => JSON.parse(s) as { src: string; alt: string });
  const [imgIdx, setImgIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  useEffect(() => {
    pushRecent(product.id);
  }, [product.id, pushRecent]);

  /* lightbox: lock scroll + close on Escape */
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [lightbox]);

  const brand = brands.find((b) => b.id === product.brandId);
  const pkg = getPackage(product, pkgId);
  const stock = stockStatusLabels[product.stockStatus];
  const isOut = product.stockStatus === "out_of_stock";
  const discountPercent =
    pkg.oldPrice && pkg.oldPrice > pkg.price
      ? Math.round(((pkg.oldPrice - pkg.price) / pkg.oldPrice) * 100)
      : 0;
  const related = getRelatedProducts(product, 4);
  const recent = recentIds.filter((id) => id !== product.id).slice(0, 4);

  const handleAddToCart = () => {
    if (isOut) return;
    /* Login gate — guests are sent to /login?redirect=<this page> and come
       back here after a successful login (same pattern as product-card,
       quick-view and cart page). */
    if (!requireLogin(`/product/${product.slug}`)) return;
    addLine({ productId: product.id, packageId: pkg.id, qty });
    setDraftQty(product.minOrderQty);
  };

  const onGalleryMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  /* Desktop control (lg+) — full-width, highly prominent add-to-cart button
     at the top of the purchase card; once the item is in the cart it swaps
     for a qty stepper (size lg = exact h-11 fit) in the same slot. */
  const purchaseAction = cartLine ? (
    <PackageStepper product={product} packageId={pkg.id} qty={qty} size="lg" fullWidth className="h-11" />
  ) : (
    <motion.button
      type="button"
      onClick={handleAddToCart}
      disabled={isOut}
      whileTap={{ scale: 0.97 }}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-[15px] font-bold text-white shadow-lg shadow-brand-600/25 hover:bg-brand-700 disabled:bg-navy-100 disabled:text-navy-400 disabled:shadow-none"
    >
      <ShoppingBag className="size-5" />
      {isOut ? "ناموجود" : "افزودن به سبد خرید"}
    </motion.button>
  );

  /* Compact control for the fixed bar above the bottom navigation —
     smaller (h-10) and content-sized so the price keeps its room on
     narrow screens; after adding it becomes the qty stepper (Digikala-style). */
  const mobileAction = cartLine ? (
    <PackageStepper
      product={product}
      packageId={pkg.id}
      qty={qty}
      size="sm"
      fullWidth
      className="h-10 sm:h-11 w-[46%] max-w-[11.5rem] shrink-0"
    />
  ) : (
    <motion.button
      type="button"
      onClick={handleAddToCart}
      disabled={isOut}
      whileTap={{ scale: 0.97 }}
      className="flex h-10 sm:h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-[13px] font-bold text-white hover:bg-brand-700 disabled:bg-navy-100 disabled:text-navy-400 sm:px-6 sm:text-sm"
    >
      <ShoppingBag className="size-4 sm:size-4.5" />
      {isOut ? "ناموجود" : "افزودن به سبد"}
    </motion.button>
  );

  /* Package selector — standalone variant-picker card rendered on every
     breakpoint. Kept separate from the buy box: choosing a package is a
     product decision, the payable amount + CTA is a checkout decision. */
  const packageSelector = (
    <div className="rounded-2xl border border-border bg-white card-shadow p-4 sm:p-5">
      {/* Packaging */}
      <p className="text-xs font-bold text-navy-500 mb-2.5 flex items-center gap-1.5">
        <Package className="size-4 text-brand-600" />
        انتخاب بسته‌بندی
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {product.packages.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              if (pkgId !== p.id) setDraftQty(product.minOrderQty);
              setPkgId(p.id);
            }}
            className={cn(
              "relative flex items-center min-h-[3rem] rounded-xl border p-3 text-start transition-colors touch-manipulation",
              p.id === pkg.id
                ? "border-transparent bg-brand-50"
                : "border-border bg-white hover:border-brand-400"
            )}
          >
            {p.id === pkg.id && (
              <motion.span
                layoutId="pdp-pkg-ring"
                transition={{ type: "spring", stiffness: 500, damping: 42 }}
                className="pointer-events-none absolute -inset-px rounded-xl border-2 border-brand-600"
                aria-hidden
              />
            )}
            <span className="block text-[13px] font-bold text-navy-900">{p.label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  /* Desktop purchase card (lg+) — the narrow sticky column on the far (left)
     edge, following the reference layout: payable amount on top (old price
     and discount badge above the big figure), the full-width prominent
     add-to-cart control under it, the service rows (shipping / COA & SDS /
     expert support) after a dashed divider, and the wishlist button at the
     bottom. On mobile the price and the control live in the fixed bottom
     bar above the bottom navigation. */
  const purchaseCard = (
    <div className="rounded-2xl border border-border bg-white card-shadow p-5">
      <p className="text-xs font-bold text-navy-500">مبلغ قابل پرداخت</p>
      {pkg.oldPrice && pkg.oldPrice > pkg.price && discountPercent > 0 && (
        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-[13px] text-navy-300 line-through">
            {formatNumberFa(pkg.oldPrice * qty)}
          </span>
          <DiscountBadge percent={discountPercent} />
        </div>
      )}
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className="text-xl font-extrabold text-navy-900 tabular-nums">
          {formatNumberFa(pkg.price * qty)}
        </span>
        <span className="shrink-0 text-xs font-bold text-navy-500">تومان</span>
      </div>
      <div className="mt-4">{purchaseAction}</div>
      <div className="mt-4 border-t border-dashed border-border pt-1">
        {[
          { icon: Truck, label: "ارسال سراسری" },
          { icon: ShieldCheck, label: "COA و SDS" },
          { icon: ClipboardCheck, label: "پشتیبانی تخصصی" },
        ].map((t) => (
          <div key={t.label} className="flex items-center justify-between py-2.5">
            <span className="text-[13px] font-bold text-navy-700">{t.label}</span>
            <t.icon className="size-4.5 shrink-0 text-brand-600" aria-hidden />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => toggleWish(product.id)}
        className={cn(
          "mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-[13px] font-bold transition-colors touch-manipulation",
          wished
            ? "border-rose-200 bg-rose-50 text-rose-600"
            : "border-border bg-white text-navy-600 hover:border-rose-200 hover:text-rose-500"
        )}
      >
        <Heart className={cn("size-4.5", wished && "fill-current")} aria-hidden />
        {wished ? "در علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      </button>
    </div>
  );

  /* Key-features tiles (ویژگی‌های شاخص) for the desktop info card — the same
     2-column grid the reference layout shows inside its middle card. Hidden
     on mobile/tablet where these details stay inside the tabs. */
  const keyFeatures: { label: string; value: string; ltr?: boolean }[] = [
    { label: "شکل ظاهری", value: product.appearance },
    { label: "درجه خلوص", value: product.purity ?? "طبق گواهی آنالیز" },
    { label: "مبدأ", value: product.origin },
  ];
  if (product.formula && product.formula !== "—") {
    keyFeatures.push({ label: "فرمول شیمیایی", value: product.formula, ltr: true });
  }
  if (product.casNumber && product.casNumber !== "—") {
    keyFeatures.push({ label: "شماره CAS", value: product.casNumber, ltr: true });
  }

  const TABS = [
    { id: "desc", label: "توضیحات", full: "توضیحات محصول", icon: Info },
    { id: "specs", label: "مشخصات", full: "مشخصات فنی", icon: FlaskConical },
    { id: "apps", label: "کاربردها", full: "کاربردها", icon: ClipboardCheck },
    { id: "docs", label: "مدارک", full: "مدارک فنی", icon: FileDown },
  ] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-5 sm:py-6 md:py-8">
      <Breadcrumbs
        items={[
          { label: "خانه", href: "/" },
          { label: "فروشگاه", href: "/products" },
          ...(category ? [{ label: category.name, href: `/products?category=${category.id}` }] : []),
          { label: product.name },
        ]}
      />

      {/* Three-column desktop grid following the reference layout — RTL flow:
          gallery first (right), info card second (middle), purchase card
          third (left). The details tabs are a full-width sibling BELOW the
          grid (see below) — keeping them out of the grid bounds the sticky
          columns to this row, so on Chrome they stop at the info card's
          bottom edge instead of trailing through the tabs. On mobile
          everything stacks in the same order (gallery, info, tabs). */}
      <div className="flex flex-col gap-5 sm:gap-6 lg:grid lg:grid-cols-[30%_minmax(0,1fr)_270px] xl:grid-cols-[30%_minmax(0,1fr)_300px] lg:items-start lg:gap-8">
        {/* Info card — middle column on desktop (second in RTL flow), below
            the gallery on mobile. On lg+ it becomes the white middle card of
            the reference layout: title on top, then the identity rows, the
            variant box and the key-features grid. */}
        <div className="order-2 min-w-0 lg:rounded-2xl lg:border lg:border-border lg:bg-white lg:card-shadow lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05, ease: EASE }}
            className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-3 lg:hidden"
          >
            {product.formula && product.formula !== "—" && (
              <Chip dir="ltr">
                <FlaskConical className="size-3 me-1 text-brand-600" />
                {product.formula}
              </Chip>
            )}
            {product.casNumber && product.casNumber !== "—" && (
              <Chip dir="ltr">CAS: {product.casNumber}</Chip>
            )}
            <Chip>
              <Globe className="size-3 me-1 text-brand-600" />
              مبدأ: {product.origin}
            </Chip>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: EASE }}
          >
            <h1 className="text-[1.2rem] sm:text-xl md:text-[1.65rem] font-extrabold text-navy-900 leading-8 sm:leading-9 md:leading-[2.6rem] text-balance">
              {product.name}
            </h1>
            <p className="text-[13px] sm:text-sm text-navy-400 mt-1.5 text-end" dir="ltr">
              {product.englishName}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15, ease: EASE }}
            className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 mt-3.5 sm:mt-4 lg:border-b lg:border-border lg:pb-4"
          >
            <span className="flex items-center gap-1.5 text-sm">
              <span className="flex items-center" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg
                    key={i}
                    viewBox="0 0 20 20"
                    className={cn(
                      "size-3.5 sm:size-4",
                      i < Math.round(product.rating) ? "text-amber-400 fill-current" : "text-navy-200 fill-current"
                    )}
                  >
                    <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
                  </svg>
                ))}
              </span>
              <span className="font-bold text-navy-800">{product.rating.toLocaleString("fa-IR")}</span>
              <span className="text-[12px] sm:text-[13px] text-navy-400">
                ({product.reviewCount.toLocaleString("fa-IR")} دیدگاه)
              </span>
            </span>
            <span className="text-[12.5px] sm:text-[13px] text-navy-500 flex items-center gap-1.5 min-w-0">
              <Building2 className="size-4 text-navy-300 shrink-0" />
              <span className="truncate">
                تولیدکننده:{" "}
                <span className="font-bold" dir="ltr">
                  {brand?.name}
                </span>
              </span>
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2, ease: EASE }}
            className="text-[13.5px] sm:text-[14px] text-navy-600 leading-7 sm:leading-8 mt-4 sm:mt-5 text-pretty"
          >
            {product.shortDescription}
          </motion.p>

          {/* Trust row — mobile/tablet only; on desktop (lg+) the same three
              items render as service rows inside the purchase card. */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.25, ease: EASE }}
            className="grid grid-cols-3 gap-1.5 sm:gap-2 mt-4 lg:hidden"
          >
            {[
              { icon: Truck, label: "ارسال سراسری" },
              { icon: ShieldCheck, label: "COA و SDS" },
              { icon: ClipboardCheck, label: "پشتیبانی تخصصی" },
            ].map((t) => (
              <div
                key={t.label}
                className="rounded-xl border border-border bg-white px-1.5 py-2.5 sm:px-2 sm:py-3 flex flex-col items-center gap-1 sm:gap-1.5 text-center"
              >
                <t.icon className="size-4 sm:size-4.5 text-brand-600" />
                <span className="text-[10px] sm:text-[11px] font-bold text-navy-600 leading-4">{t.label}</span>
              </div>
            ))}
          </motion.div>

          {/* Package selection — the variant box; on desktop (lg+) it sits
              inside the info card like the warranty box of the reference
              layout, while on mobile the price and the add/stepper control
              live in the fixed bottom bar above the bottom nav. */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.3, ease: EASE }}
            className="mt-6"
          >
            {packageSelector}
          </motion.div>

          {/* Key-features grid — desktop (lg+) only, the same 2-column tiles
              the reference layout shows at the bottom of its info card. */}
          <div className="hidden lg:grid grid-cols-2 gap-2 mt-6">
            {keyFeatures.map((f) => (
              <div
                key={f.label}
                className="rounded-xl border border-border bg-navy-50/40 px-3.5 py-2.5"
              >
                <p className="text-[11px] font-bold text-navy-400">{f.label}</p>
                <p
                  className="mt-0.5 text-[13px] font-bold text-navy-900 leading-6"
                  dir={f.ltr ? "ltr" : "auto"}
                >
                  {f.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Purchase card — left column on desktop (third in RTL flow), the
            narrow sticky card of the reference layout: price on top, the
            prominent full-width add-to-cart control, service rows and the
            wishlist button. Hidden below lg where the fixed bottom bar
            carries the price and the action. */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.35, ease: EASE }}
          className="order-3 hidden lg:block lg:sticky lg:top-[172px] self-start"
        >
          {purchaseCard}
        </motion.div>

        {/* Gallery — right column on desktop (first in RTL flow), on top for
            mobile. The wishlist heart shows here below lg only; on desktop it
            lives in the purchase card. */}
        <div className="order-1 w-full lg:sticky lg:top-[172px] self-start space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: EASE }}
            className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-white card-shadow"
          >
            <motion.div
              layoutId={lightbox ? undefined : "pdp-gallery-frame"}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={() => {
                setZoom(false);
                setLightbox(true);
              }}
              onMouseMove={onGalleryMouseMove}
              onMouseEnter={() => {
                if (window.matchMedia("(hover: hover)").matches) setZoom(true);
              }}
              onMouseLeave={() => setZoom(false)}
              className={cn("relative aspect-square overflow-hidden", !lightbox && "cursor-zoom-in")}
              role="button"
              tabIndex={0}
              aria-label="نمایش بزرگ تصویر محصول"
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setLightbox(true);
                }
              }}
            >
              <AnimatePresence initial={false}>
                <motion.img
                  key={gallery[imgIdx].src}
                  src={gallery[imgIdx].src}
                  alt={gallery[imgIdx].alt}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: zoom ? 1.8 : 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  style={{ transformOrigin: origin }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWish(product.id);
                }}
                aria-label={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
                className={cn(
                  "absolute top-3 left-3 sm:top-4 sm:left-4 size-11 rounded-full shadow-sm border flex items-center justify-center transition-colors touch-manipulation lg:hidden",
                  wished ? "border-rose-200 bg-rose-50 text-rose-600" : "border-border bg-white text-navy-500 hover:text-rose-500"
                )}
              >
                <Heart className={cn("size-5", wished && "fill-current")} />
              </button>
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex flex-col gap-1.5 sm:gap-2 items-end pointer-events-none">
                {discountPercent > 0 && <DiscountBadge percent={discountPercent} />}
                {product.badge && (
                  <span className="inline-flex items-center bg-navy-900 text-white text-[11px] font-bold rounded-full px-2.5 py-1">
                    {badgeLabels[product.badge]}
                  </span>
                )}
              </div>
              <div className="absolute bottom-3 start-3 sm:bottom-4 sm:start-4">
                <span className={cn("inline-flex rounded-full px-3 py-1.5 text-xs font-bold backdrop-blur bg-white/90", stock.color)}>
                  {stock.label}
                  {product.stockStatus === "in_stock" && product.stockQty > 0 && (
                    <span className="text-navy-400 font-medium"> • {formatNumberFa(product.stockQty)}+ بسته</span>
                  )}
                </span>
              </div>
              <span className="absolute bottom-3 end-3 sm:bottom-4 sm:end-4 hidden lg:inline-flex items-center gap-1.5 rounded-full bg-navy-950/55 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur">
                <ZoomIn className="size-3.5" aria-hidden />
                بزرگ‌نمایی
              </span>
            </motion.div>

            {gallery.length > 1 && (
              <div className="flex gap-2 border-t border-border p-3">
                {gallery.map((g, i) => (
                  <button
                    key={g.src}
                    onClick={() => setImgIdx(i)}
                    aria-label={`تصویر ${(i + 1).toLocaleString("fa-IR")}`}
                    aria-current={i === imgIdx}
                    className={cn(
                      "relative size-16 rounded-xl overflow-hidden border-2 transition-all",
                      i === imgIdx ? "border-brand-600" : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    <img src={g.src} alt={g.alt} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

        </div>

      </div>

      {/* Details tabs — a full-width sibling of the grid (not a grid
          child). Keeping them outside the grid container bounds the
          sticky gallery and purchase cards to the info-card row, so they
          stop exactly when the description card is reached instead of
          trailing through the tabs (Chrome constrains sticky grid items
          to the whole grid container). mt-* replaces the old grid gap. */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5, ease: EASE }}
        className="mt-5 sm:mt-6 lg:mt-8"
        aria-label="جزئیات محصول"
      >
        <div className="rounded-2xl sm:rounded-3xl border border-border bg-white card-shadow overflow-hidden">
          <div
            className="relative flex overflow-x-auto no-scrollbar border-b border-border bg-navy-50/50 snap-x snap-mandatory lg:bg-transparent"
            role="tablist"
            aria-orientation="horizontal"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "relative snap-start flex flex-1 sm:flex-none items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-3.5 sm:py-4 text-[12.5px] sm:text-sm font-bold whitespace-nowrap transition-colors border-b-2 -mb-px touch-manipulation min-w-[4.75rem]",
                  tab === t.id
                    ? "text-brand-700 border-transparent bg-white"
                    : "text-navy-500 border-transparent hover:text-navy-800"
                )}
                aria-selected={tab === t.id}
                aria-label={t.full}
                role="tab"
              >
                <t.icon className="size-3.5 sm:size-4 shrink-0" aria-hidden />
                <span className="sm:hidden">{t.label}</span>
                <span className="hidden sm:inline">{t.full}</span>
                {tab === t.id && (
                  <motion.span
                    layoutId="pdp-tab-underline"
                    transition={{ type: "spring", stiffness: 500, damping: 42 }}
                    className="absolute bottom-0 inset-x-2 sm:inset-x-4 h-0.5 rounded-full bg-brand-600"
                    aria-hidden
                  />
                )}
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-5 md:p-7 min-h-[220px] sm:min-h-[260px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={tab}
                role="tabpanel"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                {tab === "desc" && (
                  <div className="space-y-5">
                    <p className="text-[13.5px] sm:text-[14px] text-navy-700 leading-8 sm:leading-9 text-pretty">
                      {product.description}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      <div className="rounded-xl bg-navy-50 p-3.5 sm:p-4">
                        <p className="text-[11px] sm:text-xs font-bold text-navy-500 mb-1">شکل ظاهری</p>
                        <p className="text-[13px] sm:text-sm font-bold text-navy-900 leading-6">{product.appearance}</p>
                      </div>
                      <div className="rounded-xl bg-navy-50 p-3.5 sm:p-4">
                        <p className="text-[11px] sm:text-xs font-bold text-navy-500 mb-1">درجه خلوص</p>
                        <p className="text-[13px] sm:text-sm font-bold text-navy-900 leading-6">
                          {product.purity ?? "طبق گواهی آنالیز"}
                        </p>
                      </div>
                    </div>
                    <p className="text-[11.5px] sm:text-[12px] text-navy-500 leading-6 rounded-xl bg-amber-50 border border-amber-100 p-3 sm:p-3.5">
                      توجه: اطلاعات این صفحه مربوط به نسخه نمایشی نوتروفام است و جنبه نمونه دارد.
                      پیش از استفاده، مشخصات فنی دقیق محصول را از کارشناسان فروش استعلام کنید.
                    </p>
                  </div>
                )}

                {tab === "specs" && (
                  <>
                    {/* Mobile: stacked definition rows */}
                    <dl className="sm:hidden divide-y divide-border rounded-xl border border-border overflow-hidden">
                      {product.specs.map((row, i) => (
                        <div
                          key={i}
                          className={cn("px-3.5 py-3 space-y-1", i % 2 === 0 ? "bg-navy-50/50" : "bg-white")}
                        >
                          <dt className="text-[11px] font-bold text-navy-500">{row.label}</dt>
                          <dd className="text-[13px] font-semibold text-navy-800 leading-6" dir="auto">
                            {row.value}
                          </dd>
                        </div>
                      ))}
                      {product.formula && product.formula !== "—" && (
                        <div className="px-3.5 py-3 space-y-1 bg-navy-50/50">
                          <dt className="text-[11px] font-bold text-navy-500">فرمول شیمیایی</dt>
                          <dd className="text-[13px] font-semibold text-navy-800 text-end" dir="ltr">
                            {product.formula}
                          </dd>
                        </div>
                      )}
                      {product.casNumber && product.casNumber !== "—" && (
                        <div className="px-3.5 py-3 space-y-1 bg-white">
                          <dt className="text-[11px] font-bold text-navy-500">شماره CAS</dt>
                          <dd className="text-[13px] font-semibold text-navy-800 text-end" dir="ltr">
                            {product.casNumber}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {/* Desktop: table */}
                    <div className="hidden sm:block overflow-hidden rounded-xl border border-border">
                      <table className="w-full text-sm">
                        <tbody>
                          {product.specs.map((row, i) => (
                            <tr key={i} className={cn(i % 2 === 0 ? "bg-navy-50/50" : "bg-white")}>
                              <th scope="row" className="px-4 py-3 font-bold text-navy-700 w-[34%] text-start">
                                {row.label}
                              </th>
                              <td className="px-4 py-3 text-navy-600" dir="auto">
                                {row.value}
                              </td>
                            </tr>
                          ))}
                          {product.formula && product.formula !== "—" && (
                            <tr className="bg-navy-50/50">
                              <th scope="row" className="px-4 py-3 font-bold text-navy-700 text-start">
                                فرمول شیمیایی
                              </th>
                              <td className="px-4 py-3 text-end" dir="ltr">
                                {product.formula}
                              </td>
                            </tr>
                          )}
                          {product.casNumber && product.casNumber !== "—" && (
                            <tr className="bg-white">
                              <th scope="row" className="px-4 py-3 font-bold text-navy-700 text-start">
                                شماره CAS
                              </th>
                              <td className="px-4 py-3 text-end" dir="ltr">
                                {product.casNumber}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}

                {tab === "apps" && (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                    {product.applications.map((app, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 sm:gap-3 rounded-xl border border-border bg-navy-50/40 p-3.5 sm:p-4"
                      >
                        <span className="size-6 sm:size-7 rounded-lg bg-brand-600 text-white flex items-center justify-center shrink-0 text-[11px] sm:text-xs font-extrabold mt-0.5">
                          {(i + 1).toLocaleString("fa-IR")}
                        </span>
                        <span className="text-[13px] sm:text-[13.5px] font-semibold text-navy-700 leading-7">
                          {app}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {tab === "docs" && (
                  <div className="space-y-2.5 sm:space-y-3">
                    {product.documents.map((doc, i) => (
                      <a
                        key={i}
                        href={doc.url}
                        download
                        className="flex items-center gap-3 sm:gap-4 rounded-xl border border-border bg-navy-50/40 hover:border-brand-400 hover:bg-brand-50/50 p-3 sm:p-4 transition-colors group"
                      >
                        <span className="size-10 sm:size-12 rounded-xl bg-navy-900 text-brand-300 flex items-center justify-center shrink-0 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                          <FileDown className="size-4.5 sm:size-5" aria-hidden />
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-bold text-navy-900 text-[13px] sm:text-sm truncate">
                            {doc.name}
                          </span>
                          <span className="block text-[11px] sm:text-[12px] text-navy-400 mt-0.5">
                            {doc.type} • {doc.size} • PDF
                          </span>
                        </span>
                        <span className="text-[11px] sm:text-[12px] font-bold text-brand-700 shrink-0">
                          دانلود
                        </span>
                      </a>
                    ))}
                    <p className="text-[11.5px] sm:text-[12px] text-navy-400 leading-6 pt-1">
                      برای دریافت نسخه رسمی مهر و امضاشده مدارک فنی، از طریق صفحه تماس درخواست دهید.
                      (اسناد نمونه نمایشی هستند)
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.section>

      <MobileCartBar amount={pkg.price * qty} caption={`${formatNumberFa(qty)} × ${pkg.label}`}>
        {mobileAction}
      </MobileCartBar>

      {/* Related */}
      <section className="mt-10 sm:mt-12 md:mt-16">
        <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-navy-900 mb-4 sm:mb-6">
          محصولات مرتبط
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Recently viewed */}
      {recent.length > 0 && (
        <section className="mt-10 sm:mt-12 md:mt-16">
          <h2 className="text-lg sm:text-xl font-extrabold text-navy-900 mb-4 sm:mb-6">
            بازدیدهای اخیر شما
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {recent
              .map((id) => getProductById(id))
              .filter((p): p is NonNullable<typeof p> => Boolean(p))
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
      )}

      {/* Fullscreen lightbox — shared-element morph from the gallery frame */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            key="pdp-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-navy-950/95 p-4 backdrop-blur-sm"
            onClick={() => setLightbox(false)}
            role="dialog"
            aria-modal="true"
            aria-label="نمایش بزرگ تصویر محصول"
          >
            <motion.div
              layoutId="pdp-gallery-frame"
              transition={{ duration: 0.35, ease: EASE }}
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={gallery[imgIdx].src}
                alt={gallery[imgIdx].alt}
                className="max-h-[80vh] max-w-[92vw] rounded-2xl bg-white object-contain"
              />
            </motion.div>
            <button
              type="button"
              onClick={() => setLightbox(false)}
              aria-label="بستن"
              className="absolute top-4 end-4 grid size-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="size-5" aria-hidden />
            </button>
            {gallery.length > 1 && (
              <div
                className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                {gallery.map((g, i) => (
                  <button
                    key={g.src}
                    onClick={() => setImgIdx(i)}
                    aria-label={`تصویر ${(i + 1).toLocaleString("fa-IR")}`}
                    aria-current={i === imgIdx}
                    className={cn(
                      "size-3 rounded-full transition-colors",
                      i === imgIdx ? "bg-brand-400" : "bg-white/30 hover:bg-white/50"
                    )}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
