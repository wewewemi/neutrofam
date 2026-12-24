"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, ShoppingBag, Heart, FileDown, FlaskConical, Package, Building2, ArrowLeft } from "lucide-react";
import { useUI } from "@/lib/stores/ui";
import { useCart, useWishlist, useHydrated } from "@/lib/stores";
import { requireLogin } from "@/lib/auth-guard";
import { getProductById } from "@/lib/data/products";
import { PackageStepper, QtyStepper } from "@/components/shared/product-card";
import { formatNumberFa, stockStatusLabels } from "@/lib/format";
import { Link } from "@/lib/router";
import { Chip } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function QuickViewModal() {
  const productId = useUI((s) => s.quickViewProductId);
  const setQuickView = useUI((s) => s.setQuickView);
  const hydrated = useHydrated();
  const product = productId ? getProductById(productId) : undefined;

  const [pkgId, setPkgId] = useState<string>("");
  const [draftQty, setQty] = useState<number>(1);

  const activePkgId = pkgId || product?.packages[0]?.id || "";
  const activePkg = product?.packages.find((p) => p.id === activePkgId);

  const addLine = useCart((s) => s.addLine);
  const cartQty = useCart((s) => hydrated ? s.lines.find((line) =>
    line.productId === product?.id && line.packageId === activePkgId
  )?.qty : undefined);
  const qty = cartQty ?? Math.max(product?.minOrderQty ?? 1, draftQty);
  const toggleWish = useWishlist((s) => s.toggle);
  const wished = useWishlist((s) => (hydrated && product ? s.ids.includes(product.id) : false));

  if (!product) return null;
  const stock = stockStatusLabels[product.stockStatus];
  const isOut = product.stockStatus === "out_of_stock";

  const close = () => {
    setQuickView(null);
    setPkgId("");
    setQty(1);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-navy-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={`مشاهده سریع ${product.name}`}
        >
          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="w-full sm:w-[min(880px,94vw)] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92vh] sm:max-h-[88vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-navy-50/60">
              <p className="text-sm font-bold text-navy-800">مشاهده سریع محصول</p>
              <button
                onClick={close}
                className="size-9 rounded-full bg-white border border-border text-navy-500 hover:text-navy-900 flex items-center justify-center"
                aria-label="بستن"
              >
                <X className="size-4.5" />
              </button>
            </div>

            <div className="overflow-y-auto nice-scrollbar grid md:grid-cols-2 gap-6 p-5 md:p-6">
              {/* Image side */}
              <div className="relative rounded-2xl overflow-hidden bg-navy-50 border border-border">
                <img src={product.image} alt={product.name} className="w-full aspect-square object-cover" />
                <span className={cn("absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-bold", stock.color)}>
                  {stock.label}
                </span>
              </div>

              {/* Info side */}
              <div className="flex flex-col">
                <h3 className="text-lg font-extrabold text-navy-900 leading-8">{product.name}</h3>
                <p className="text-sm text-navy-400 mt-0.5" dir="ltr">{product.englishName}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-3">
                  {product.formula && product.formula !== "—" && (
                    <Chip dir="ltr">
                      <FlaskConical className="size-3 me-1 text-brand-600" />
                      {product.formula}
                    </Chip>
                  )}
                  {product.casNumber && product.casNumber !== "—" && (
                    <Chip dir="ltr">CAS: {product.casNumber}</Chip>
                  )}
                  <Chip>{product.origin}</Chip>
                </div>
                <p className="text-[13px] text-navy-600 leading-7 mt-4 line-clamp-3">
                  {product.shortDescription}
                </p>

                {/* Packaging select */}
                <div className="mt-5">
                  <p className="text-xs font-bold text-navy-500 mb-2">انتخاب بسته‌بندی</p>
                  <div className="flex flex-wrap gap-2">
                    {product.packages.map((pkg) => (
                      <button
                        key={pkg.id}
                        onClick={() => { setPkgId(pkg.id); setQty(product.minOrderQty); }}
                        className={cn(
                          "rounded-xl border px-3.5 py-2 text-[13px] font-bold transition-all flex flex-col items-start",
                          pkg.id === activePkgId
                            ? "border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-600"
                            : "border-border text-navy-600 hover:border-brand-400"
                        )}
                      >
                        {pkg.label}
                        <span className="text-[11px] font-extrabold mt-0.5">
                          {formatNumberFa(pkg.price)} تومان
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price + qty */}
                <div className="flex items-center justify-between mt-5 pt-4 border-t border-border">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      {activePkg?.oldPrice && (
                        <span className="text-sm text-navy-300 line-through">{formatNumberFa(activePkg.oldPrice * qty)}</span>
                      )}
                      <span className="text-2xl font-extrabold text-navy-900">
                        {formatNumberFa((activePkg?.price ?? 0) * qty)}
                      </span>
                      <span className="text-xs text-navy-500 font-medium">تومان</span>
                    </div>
                    <p className="text-[11px] text-navy-400 mt-1">
                      حداقل سفارش: {product.minOrderQty.toLocaleString("fa-IR")} بسته
                    </p>
                  </div>
                  {!cartQty && <QtyStepper value={qty} onChange={setQty} min={product.minOrderQty} max={Math.min(999, product.stockQty)} />}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2 mt-5">
                  {cartQty ? (
                    /* same footprint as the h-12 add button next to it */
                    <PackageStepper product={product} packageId={activePkgId} qty={cartQty} fullWidth className="h-12" />
                  ) : (
                  <button
                    onClick={() => {
                      if (isOut) return;
                      /* adding to the cart requires a logged-in user;
                         after login, land on the full product page since
                         this modal's state does not survive navigation */
                      if (!requireLogin(`/product/${product.slug}`)) return;
                      addLine({ productId: product.id, packageId: activePkgId, qty });
                      setQty(product.minOrderQty);
                    }}
                    disabled={isOut}
                    className={cn(
                      "h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors",
                      isOut
                        ? "bg-navy-100 text-navy-400 cursor-not-allowed"
                        : "bg-brand-600 text-white hover:bg-brand-700"
                    )}
                  >
                    <ShoppingBag className="size-4.5" />
                    افزودن به سبد
                  </button>
                  )}
                  <Link
                    href={`/product/${product.slug}`}
                    className="h-12 rounded-xl border border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-colors"
                    onClick={close}
                  >
                    صفحه محصول
                    <ArrowLeft className="size-4" />
                  </Link>
                </div>

                {/* Secondary actions */}
                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={() => {
                      toggleWish(product.id);
                    }}
                    className={cn(
                      "flex-1 h-10 rounded-xl border text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors",
                      wished ? "border-rose-200 bg-rose-50 text-rose-600" : "border-border text-navy-500 hover:text-rose-500"
                    )}
                  >
                    <Heart className={cn("size-4", wished && "fill-current")} />
                    {wished ? "در علاقه‌مندی‌ها" : "علاقه‌مندی"}
                  </button>
                  {product.documents.length > 0 && (
                    <a
                      href={product.documents[0].url}
                      download
                      className="flex-1 h-10 rounded-xl border border-border text-navy-500 hover:text-brand-700 hover:border-brand-400 text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FileDown className="size-4" />
                      SDS
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
