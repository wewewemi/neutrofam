"use client";

import { useMemo } from "react";
import { ChevronLeft, Layers } from "lucide-react";
import { categories } from "@/lib/data/reference";
import { products } from "@/lib/data/products";
import { Breadcrumbs, SectionTitle } from "@/components/shared/ui-bits";
import { CategoryIcon } from "@/components/shared/category-icon";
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

      <div className="rounded-3xl bg-navy-900 text-white p-6 md:p-8 relative overflow-hidden mb-8">
        <div className="absolute inset-0 bg-molecular-dots-light opacity-40" aria-hidden />
        <div className="relative flex items-center gap-4">
          <span className="size-14 rounded-2xl bg-brand-500/90 text-white flex items-center justify-center shrink-0">
            <Layers className="size-7" />
          </span>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold">دسته‌بندی محصولات</h1>
            <p className="text-navy-200 text-sm mt-2 leading-7 max-w-2xl">
              تمام مواد اولیه نوتروفام در ۱۲ گروه تخصصی دسته‌بندی شده‌اند تا سریع‌ترین
              مسیر برای رسیدن به ماده مورد نیاز خط تولید شما باشد.
            </p>
          </div>
        </div>
      </div>

      {/* Featured with images */}
      <SectionTitle
        eyebrow="گروه‌های اصلی"
        title="دسته‌بندی‌های پرکاربرد"
        description="پرتقاضاترین گروه‌های کاری برای تولیدکنندگان."
        className="mb-6"
      />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5 mb-12">
        {featured.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <Link
              href={`/products?category=${cat.id}`}
              className="group relative block rounded-2xl overflow-hidden border border-border card-shadow hover:card-shadow-hover transition-all duration-300 h-48 md:h-56 bg-navy-900"
            >
              {cat.image && (
                <>
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/35 to-transparent" />
                </>
              )}
              <div className="relative h-full flex flex-col justify-end p-5">
                <span className="size-11 rounded-xl bg-brand-500 text-white flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform">
                  <CategoryIcon name={cat.icon} className="size-5.5" />
                </span>
                <h3 className="text-white font-extrabold text-base md:text-lg">{cat.name}</h3>
                <p className="text-[12px] text-navy-200 mt-1" dir="ltr">{cat.englishName}</p>
                <div className="flex items-center justify-between mt-2.5">
                  <span className="rounded-full bg-white/15 border border-white/20 backdrop-blur px-2.5 py-1 text-[11px] font-bold text-white">
                    {formatNumberFa(counts[cat.id] ?? 0)} محصول
                  </span>
                  <span className="flex items-center gap-1 text-brand-300 text-[12px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    مشاهده
                    <ChevronLeft className="size-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Others */}
      <SectionTitle
        eyebrow="گروه‌های تخصصی"
        title="بقیه دسته‌بندی‌ها"
        description="بر اساس نوع ماده و کاربرد فرمولاسیون."
        className="mb-6"
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
              className="group flex items-center gap-4 rounded-2xl border border-border bg-white card-shadow p-4 hover:border-brand-400 hover:card-shadow-hover transition-all duration-300"
            >
              <span className="size-12 rounded-xl bg-navy-50 text-brand-600 flex items-center justify-center shrink-0 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                <CategoryIcon name={cat.icon} className="size-5.5" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-extrabold text-navy-900 text-[0.95rem] group-hover:text-brand-700 transition-colors">
                  {cat.name}
                </span>
                <span className="block text-[12px] text-navy-400 mt-1 line-clamp-1 leading-5">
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
