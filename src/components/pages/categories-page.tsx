"use client";

import { Layers } from "lucide-react";
import { categories } from "@/lib/data/reference";
import { Breadcrumbs } from "@/components/shared/ui-bits";
import { FeaturedCategoryGrid } from "@/components/shared/featured-category-grid";
import { formatNumberFa } from "@/lib/format";

export function CategoriesPage() {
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

      <FeaturedCategoryGrid items={categories} />
    </div>
  );
}
