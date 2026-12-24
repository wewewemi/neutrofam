"use client";

import { useMemo } from "react";
import { Heart, ArrowLeft } from "lucide-react";
import { useWishlist, useHydrated } from "@/lib/stores";
import { getProductById } from "@/lib/data/products";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/ui-bits";
import { Link } from "@/lib/router";
import { formatNumberFa } from "@/lib/format";
import type { Product } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Wishlist page                                                       */
/* ------------------------------------------------------------------ */

export function WishlistPage() {
  const hydrated = useHydrated();
  const ids = useWishlist((s) => s.ids);
  const products = useMemo(
    () => ids.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p)),
    [ids]
  );

  if (!hydrated) return <div className="max-w-7xl mx-auto px-4 py-8"><div className="skeleton-shimmer h-64 rounded-2xl" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <div className="flex items-center gap-3 mb-6">
        <span className="size-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
          <Heart className="size-6 fill-current" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">علاقه‌مندی‌های من</h1>
          <p className="text-sm text-navy-500 mt-0.5">
            {products.length > 0 ? `${formatNumberFa(products.length)} محصول ذخیره شده` : "لیست شما خالی است"}
          </p>
        </div>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="هنوز محصولی ذخیره نکرده‌اید"
          description="روی آیکون قلب در کارت هر محصول بزنید تا در این لیست ذخیره شود."
          icon={<Heart className="size-9" />}
          action={
            <Link
              href="/products"
              className="h-11 px-6 rounded-xl bg-brand-600 text-white font-bold text-sm flex items-center gap-2"
            >
              مشاهده محصولات
              <ArrowLeft className="size-4" />
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
