"use client";

import { useMemo } from "react";
import { Layers } from "lucide-react";
import { categories } from "@/lib/data/reference";
import { products } from "@/lib/data/products";
import { Breadcrumbs, SectionTitle } from "@/components/shared/ui-bits";
import { CategoryIcon } from "@/components/shared/category-icon";
import { FeaturedCategoryGrid } from "@/components/shared/featured-category-grid";
import { Link } from "@/lib/router";
import { formatNumberFa } from "@/lib/format";
import { motion } from "framer-motion";

export function CategoriesPage() {
  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.categoryId] = (map[p.categoryId] ?? 0) + 1;
    }
    return map;
  }, []);

  const featured = categories.filter((c) => c.featured);
  const others = categories.filter((c) => !c.featured);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "دسته‌بندی‌ها" }]} />

      <div className="relative mb-6 overflow-hidden rounded-2xl bg-navy-900 p-4 text-white sm:rounded-3xl sm:p-6 md:mb-8 md:p-8">
        <div className="absolute inset-0 bg-molecular-dots-light opacity-40" aria-hidden />
        <div className="relative flex items-center gap-3 sm:gap-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/90 text-white sm:size-14 sm:rounded-2xl">
            <Layers className="size-5 sm:size-7" aria-hidden />
          </span>
          <div>
            <h1 className="text-lg font-extrabold sm:text-2xl md:text-3xl">دسته‌بندی محصولات</h1>
            <p className="mt-1 whitespace-nowrap text-xs leading-6 text-navy-200 sm:mt-2 sm:text-sm">
              مواد اولیه را در {formatNumberFa(categories.length)} گروه ببینید
            </p>
          </div>
        </div>
      </div>

      {/* Featured with images */}
      <SectionTitle
        eyebrow="گروه‌های اصلی"
        title="دسته‌بندی‌های پرکاربرد"
        description="از پرکاربردترین مواد در خطوط تولید شروع کنید."
        className="mb-6"
      />
      <div className="mb-9 md:mb-12">
        <FeaturedCategoryGrid items={featured} />
      </div>

      {/* Others */}
      <SectionTitle
        eyebrow="گروه‌های تخصصی"
        title="سایر دسته‌بندی‌ها"
        description="مواد را بر اساس نوع و کاربردشان در فرمول پیدا کنید."
        className="mb-6"
      />
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {others.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: i * 0.04 }}
          >
            <Link
              href={`/products?category=${cat.id}`}
              className="group flex h-full items-center gap-3 rounded-2xl border border-border bg-white p-3 card-shadow transition-shadow hover:border-brand-400 hover:card-shadow-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:gap-4 sm:p-4"
            >
              <span className="size-10 sm:size-12 rounded-xl bg-navy-50 text-brand-600 flex items-center justify-center shrink-0 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                <CategoryIcon name={cat.icon} className="size-5.5" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-extrabold text-navy-900 text-[0.95rem] group-hover:text-brand-700 transition-colors">
                  {cat.name}
                </span>
                <span className="mt-1 block text-xs leading-5 text-navy-500">
                  {cat.description}
                </span>
              </span>
              <span className="text-left shrink-0">
                <span className="block text-lg font-extrabold text-navy-900">
                  {formatNumberFa(counts[cat.id] ?? 0)}
                </span>
                <span className="block text-[10px] text-navy-400">محصول</span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
