"use client";

import { useMemo, useState, useEffect } from "react";
import {
  SlidersHorizontal,
  X,
  Search,
  PackageSearch,
  ChevronDown,
  ArrowUpDown,
  Check,
} from "lucide-react";
import { ProductCard } from "@/components/shared/product-card";
import { Breadcrumbs, EmptyState, ProductGridSkeleton } from "@/components/shared/ui-bits";
import { categories, brands, resolveCategoryId } from "@/lib/data/reference";
import { products, getMinPrice } from "@/lib/data/products";
import { formatNumberFa } from "@/lib/format";
import { useHashRoute, navigate } from "@/lib/router";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

const SORTS = [
  { id: "popular", label: "محبوب‌ترین" },
  { id: "newest", label: "جدیدترین" },
  { id: "price-asc", label: "ارزان‌ترین" },
  { id: "price-desc", label: "گران‌ترین" },
  { id: "rating", label: "بیشترین امتیاز" },
] as const;

const PAGE_SIZE = 12;

interface Filters {
  q: string;
  category: string;
  brand: string;
  min: string;
  max: string;
  stock: string;
  offer: string;
  sort: string;
}

function parseFilters(query: URLSearchParams): Filters {
  return {
    q: query.get("q") ?? "",
    category: resolveCategoryId(query.get("category") ?? ""),
    brand: query.get("brand") ?? "",
    min: query.get("min") ?? "",
    max: query.get("max") ?? "",
    stock: query.get("stock") ?? "",
    offer: query.get("offer") ?? "",
    sort: query.get("sort") ?? "popular",
  };
}

function setFilter(key: keyof Filters, value: string, current: URLSearchParams) {
  const next = new URLSearchParams(current.toString());
  if (value) next.set(key, value);
  else next.delete(key);
  // reset page when filters change
  next.delete("page");
  navigate(`/products${next.toString() ? `?${next.toString()}` : ""}`, { replace: false });
}

/* ------------------------------------------------------------------ */
/* Filter panel (shared between sidebar & bottom sheet)                */
/* ------------------------------------------------------------------ */

function FilterPanel({ filters, query, priceCap }: { filters: Filters; query: URLSearchParams; priceCap: number }) {
  return (
    <div className="space-y-6">
      {/* Categories */}
      <fieldset>
        <legend className="font-bold text-navy-900 text-sm mb-3">دسته‌بندی</legend>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => setFilter("category", "", query)}
              className={cn(
                "w-full text-start rounded-lg px-3 py-2 text-[13px] transition-colors flex items-center justify-between",
                !filters.category ? "bg-brand-50 text-brand-800 font-bold" : "text-navy-600 hover:bg-navy-50"
              )}
            >
              همه دسته‌ها
              {!filters.category && <Check className="size-3.5" />}
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => setFilter("category", c.id, query)}
                className={cn(
                  "w-full text-start rounded-lg px-3 py-2 text-[13px] transition-colors flex items-center justify-between",
                  filters.category === c.id ? "bg-brand-50 text-brand-800 font-bold" : "text-navy-600 hover:bg-navy-50"
                )}
              >
                {c.name}
                {filters.category === c.id && <Check className="size-3.5" />}
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      {/* Brands */}
      <fieldset className="border-t border-border pt-5">
        <legend className="font-bold text-navy-900 text-sm mb-3">برند / تولیدکننده</legend>
        <div className="space-y-2">
          {brands.map((b) => (
            <label key={b.id} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio"
                name="brand"
                checked={filters.brand === b.id}
                onChange={() => setFilter("brand", filters.brand === b.id ? "" : b.id, query)}
                className="size-4 accent-[#0d9488]"
              />
              <span className="text-[13px] text-navy-600 group-hover:text-navy-900 transition-colors">
                {b.name} <span className="text-navy-300 text-[11px]">({b.country})</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Price range */}
      <fieldset className="border-t border-border pt-5">
        <legend className="font-bold text-navy-900 text-sm mb-3">محدوده قیمت (تومان)</legend>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            placeholder="از"
            defaultValue={filters.min}
            onBlur={(e) => setFilter("min", e.target.value, query)}
            className="w-full h-10 rounded-xl border border-input px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40 text-left"
            dir="ltr"
            min={0}
            max={priceCap}
          />
          <span className="text-navy-300">—</span>
          <input
            type="number"
            inputMode="numeric"
            placeholder="تا"
            defaultValue={filters.max}
            onBlur={(e) => setFilter("max", e.target.value, query)}
            className="w-full h-10 rounded-xl border border-input px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40 text-left"
            dir="ltr"
            min={0}
            max={priceCap}
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {[
            { label: "زیر ۵۰۰ هزار", min: "", max: "500000" },
            { label: "۵۰۰ هزار تا ۲ میلیون", min: "500000", max: "2000000" },
            { label: "بالای ۵ میلیون", min: "5000000", max: "" },
          ].map((r) => (
            <button
              key={r.label}
              onClick={() => {
                setFilter("min", r.min, query);
                setFilter("max", r.max, query);
              }}
              className="text-[11px] rounded-full border border-border px-2.5 py-1 text-navy-500 hover:border-brand-400 hover:text-brand-700 transition-colors"
            >
              {r.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Availability */}
      <fieldset className="border-t border-border pt-5">
        <legend className="font-bold text-navy-900 text-sm mb-3">وضعیت موجودی</legend>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.stock === "in"}
              onChange={() => setFilter("stock", filters.stock === "in" ? "" : "in", query)}
              className="size-4 rounded accent-[#0d9488]"
            />
            <span className="text-[13px] text-navy-600">فقط کالاهای موجود</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.offer === "1"}
              onChange={() => setFilter("offer", filters.offer === "1" ? "" : "1", query)}
              className="size-4 rounded accent-[#0d9488]"
            />
            <span className="text-[13px] text-navy-600">فقط تخفیف‌دارها</span>
          </label>
        </div>
      </fieldset>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Products page                                                       */
/* ------------------------------------------------------------------ */

export function ProductsPage() {
  const route = useHashRoute();
  const filters = parseFilters(route.query);
  const query = route.query;
  const priceCap = useMemo(
    () => Math.max(...products.map((p) => getMinPrice(p))) + 1000000,
    []
  );

  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];
    if (filters.q) {
      const q = filters.q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.englishName.toLowerCase().includes(q) ||
          p.formula?.toLowerCase().includes(q) ||
          p.casNumber?.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (filters.category) list = list.filter((p) => p.categoryId === filters.category);
    if (filters.brand) list = list.filter((p) => p.brandId === filters.brand);
    if (filters.min) list = list.filter((p) => getMinPrice(p) >= Number(filters.min));
    if (filters.max) list = list.filter((p) => getMinPrice(p) <= Number(filters.max));
    if (filters.stock === "in") list = list.filter((p) => p.stockStatus !== "out_of_stock");
    if (filters.offer === "1") list = list.filter((p) => p.packages.some((pk) => pk.oldPrice));

    switch (filters.sort) {
      case "price-asc":
        list.sort((a, b) => getMinPrice(a) - getMinPrice(b));
        break;
      case "price-desc":
        list.sort((a, b) => getMinPrice(b) - getMinPrice(a));
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        list = list.filter((p) => p.badge === "new").concat(list.filter((p) => p.badge !== "new"));
        break;
      default:
        list.sort((a, b) => b.reviewCount * b.rating - a.reviewCount * a.rating);
    }
    return list;
  }, [filters]);

  const page = Number(route.query.get("page") ?? "1");
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeCat = categories.find((c) => c.id === filters.category);
  const activeBrand = brands.find((b) => b.id === filters.brand);

  const chips = [
    filters.q && { key: "q" as const, label: `جستجو: ${filters.q}` },
    activeCat && { key: "category" as const, label: activeCat.name },
    activeBrand && { key: "brand" as const, label: activeBrand.name },
    filters.min && { key: "min" as const, label: `از ${formatNumberFa(Number(filters.min))} تومان` },
    filters.max && { key: "max" as const, label: `تا ${formatNumberFa(Number(filters.max))} تومان` },
    filters.stock === "in" && { key: "stock" as const, label: "فقط موجود" },
    filters.offer === "1" && { key: "offer" as const, label: "تخفیف‌دار" },
  ].filter(Boolean) as { key: keyof Filters; label: string }[];

  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "فروشگاه محصولات" }]} />

      {/* Page head */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-[1.7rem] font-extrabold text-navy-900">
            {activeCat ? activeCat.name : filters.q ? `نتایج جستجو برای «${filters.q}»` : "فروشگاه محصولات"}
          </h1>
          <p className="text-sm text-navy-500 mt-1.5">
            {ready ? filtered.length.toLocaleString("fa-IR") : "…"} محصول پیدا شد
            {activeBrand && ` از برند ${activeBrand.name}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Mobile filter button */}
          <button
            onClick={() => setSheetOpen(true)}
            className="lg:hidden h-11 px-4 rounded-xl border border-border bg-white text-sm font-bold text-navy-700 flex items-center gap-2"
          >
            <SlidersHorizontal className="size-4 text-brand-600" />
            فیلترها
            {chips.length > 0 && (
              <span className="size-5 rounded-full bg-brand-600 text-white text-[10px] font-extrabold flex items-center justify-center">
                {formatNumberFa(chips.length)}
              </span>
            )}
          </button>
          {/* Sort */}
          <div className="relative">
            <select
              value={filters.sort}
              onChange={(e) => setFilter("sort", e.target.value, query)}
              className="h-11 pl-9 pr-4 rounded-xl border border-border bg-white text-sm font-bold text-navy-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40 appearance-none cursor-pointer"
              aria-label="مرتب‌سازی"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-navy-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {chips.map((c) => (
            <button
              key={c.key}
              onClick={() => setFilter(c.key, "", query)}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-[13px] font-bold px-3 py-1.5 hover:bg-brand-100 transition-colors"
            >
              {c.label}
              <X className="size-3.5" />
            </button>
          ))}
          <button
            onClick={() => navigate("/products", { replace: true })}
            className="text-[13px] font-bold text-navy-400 hover:text-rose-600 transition-colors underline underline-offset-4"
          >
            پاک کردن فیلترها
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        {/* Sidebar (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-36 rounded-2xl border border-border bg-white p-5 max-h-[calc(100vh-11rem)] overflow-y-auto nice-scrollbar">
            <div className="flex items-center gap-2 pb-4 mb-5 border-b border-border">
              <SlidersHorizontal className="size-4.5 text-brand-600" />
              <h2 className="font-extrabold text-navy-900 text-[15px]">فیلترها</h2>
            </div>
            <FilterPanel filters={filters} query={query} priceCap={priceCap} />
          </div>
        </aside>

        {/* Grid */}
        <div>
          {!ready ? (
            <ProductGridSkeleton count={8} />
          ) : pageItems.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
              {pageItems.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="محصولی مطابق انتخاب شما پیدا نشد"
              description="یک فیلتر را بردارید یا نام دیگری را جست‌وجو کنید."
              icon={<PackageSearch className="size-9" />}
            />
          )}

          {/* Pagination */}
          {pageCount > 1 && (
            <nav className="flex items-center justify-center gap-2 mt-10" aria-label="صفحه‌بندی">
              {Array.from({ length: pageCount }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => navigate(`/products?${(() => {
                    const next = new URLSearchParams(query.toString());
                    next.set("page", String(i + 1));
                    return next.toString();
                  })()}`)}
                  className={cn(
                    "size-10 rounded-xl text-sm font-bold transition-colors",
                    page === i + 1
                      ? "bg-navy-900 text-white"
                      : "bg-white border border-border text-navy-600 hover:border-brand-400"
                  )}
                  aria-current={page === i + 1 ? "page" : undefined}
                >
                  {formatNumberFa(i + 1)}
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>

      {/* Mobile filter bottom sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] bg-navy-950/50 backdrop-blur-sm lg:hidden"
              onClick={() => setSheetOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 inset-x-0 z-[71] bg-white rounded-t-3xl lg:hidden max-h-[85vh] flex flex-col"
              style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="font-extrabold text-navy-900 flex items-center gap-2">
                  <SlidersHorizontal className="size-4.5 text-brand-600" />
                  فیلترها
                </h2>
                <button
                  onClick={() => setSheetOpen(false)}
                  className="size-9 rounded-full bg-navy-50 text-navy-500 flex items-center justify-center"
                  aria-label="بستن فیلترها"
                >
                  <X className="size-4.5" />
                </button>
              </div>
              <div className="overflow-y-auto nice-scrollbar px-5 py-5 flex-1">
                <FilterPanel filters={filters} query={query} priceCap={priceCap} />
              </div>
              <div className="p-4 border-t border-border">
                <button
                  onClick={() => setSheetOpen(false)}
                  className="w-full h-12 rounded-xl bg-brand-600 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Check className="size-4.5" />
                  نمایش {formatNumberFa(filtered.length)} نتیجه
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
