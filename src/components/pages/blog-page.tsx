"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarDays, Clock3, Newspaper, UserRound } from "lucide-react";
import { Link } from "@/lib/router";
import { Breadcrumbs, EmptyState } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";
import { articles } from "@/lib/data/articles";
import { toFa, formatDateFa, formatRelativeFa } from "@/lib/format";

const ALL_CATEGORIES = "همه";

export function BlogPage() {
  const [activeCategory, setActiveCategory] = useState<string>(ALL_CATEGORIES);

  const categories = useMemo(
    () => Array.from(new Set(articles.map((a) => a.category))),
    []
  );

  const filtered = useMemo(
    () =>
      activeCategory === ALL_CATEGORIES
        ? articles
        : articles.filter((a) => a.category === activeCategory),
    [activeCategory]
  );

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <Breadcrumbs
        items={[{ label: "خانه", href: "/" }, { label: "مجله نوتروفام" }]}
      />

      {/* Header band */}
      <header className="relative overflow-hidden rounded-3xl bg-navy-900 text-white p-6 md:p-8 mb-6">
        <div className="absolute inset-0 bg-molecular-dots-light opacity-40" aria-hidden />
        <div className="relative">
          <span className="rounded-full bg-white/10 border border-white/15 px-4 py-1.5 text-brand-200 text-[13px] font-bold inline-flex items-center gap-2 mb-4">
            <Newspaper className="size-4" aria-hidden />
            شیمی در پسِ نوآوری
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-snug">
            مجله نوتروفام
          </h1>
          <p className="text-navy-200 text-[13px] md:text-sm leading-7 mt-2 max-w-2xl">
            دانش فنی مواد اولیه، ایمنی و فرمولاسیون برای فرمولاتورها و تولیدکنندگان
          </p>

          {/* Category chips */}
          <div className="flex flex-wrap items-center gap-2 mt-5">
            {[ALL_CATEGORIES, ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                aria-pressed={activeCategory === cat}
                className={cn(
                  "rounded-full px-4 py-1.5 text-[13px] font-bold transition-colors",
                  activeCategory === cat
                    ? "bg-white text-brand-700"
                    : "bg-white/10 border border-white/15 text-navy-200 hover:bg-white/20 hover:text-white"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Newspaper className="size-9" />}
          title="مقاله‌ای یافت نشد"
          description="در این دسته‌بندی فعلاً مقاله‌ای منتشر نشده است؛ دسته‌بندی دیگری را انتخاب کنید."
        />
      ) : (
        <>
          {/* Featured article */}
          {featured && (
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4 }}
              className="grid md:grid-cols-2 rounded-2xl overflow-hidden border border-border bg-white card-shadow hover:card-shadow-hover transition-shadow mb-8 group"
            >
              <Link
                href={`/blog/${featured.slug}`}
                className="relative block overflow-hidden bg-navy-50/60"
                ariaLabel={`مطالعه مقاله: ${featured.title}`}
              >
                <img
                  src={featured.cover}
                  alt={featured.title}
                  className="w-full h-64 md:h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  loading="lazy"
                />
                <span className="absolute top-4 start-4 rounded-full bg-brand-600 text-white text-[11px] font-bold px-3 py-1">
                  مقاله ویژه
                </span>
              </Link>
              <div className="p-6 flex flex-col">
                <span className="self-start rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-[12px] font-bold px-3 py-1 mb-3">
                  {featured.category}
                </span>
                <Link href={`/blog/${featured.slug}`} className="focus:outline-none">
                  <h2 className="text-xl font-extrabold text-navy-900 leading-relaxed hover:text-brand-700 transition-colors line-clamp-2">
                    {featured.title}
                  </h2>
                </Link>
                <p className="text-navy-500 text-[13px] leading-7 line-clamp-2 mt-2">
                  {featured.excerpt}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-navy-400 mt-4">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <UserRound className="size-3.5" aria-hidden />
                    {featured.author}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5" aria-hidden />
                    {formatDateFa(featured.dateISO)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="size-3.5" aria-hidden />
                    {toFa(featured.readMinutes)} دقیقه مطالعه
                  </span>
                </div>
                <div className="mt-auto pt-5">
                  <Link
                    href={`/blog/${featured.slug}`}
                    className="h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    مطالعه مقاله
                    <ArrowLeft className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            </motion.article>
          )}

          {/* Articles grid */}
          {rest.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((article) => (
                <motion.article
                  key={article.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.4 }}
                  className="rounded-2xl overflow-hidden border border-border bg-white card-shadow hover:card-shadow-hover transition-shadow group flex flex-col"
                >
                  <Link
                    href={`/blog/${article.slug}`}
                    className="block overflow-hidden bg-navy-50/60"
                    ariaLabel={`مطالعه مقاله: ${article.title}`}
                  >
                    <img
                      src={article.cover}
                      alt={article.title}
                      className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      loading="lazy"
                    />
                  </Link>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-[11px] font-bold px-2.5 py-0.5">
                        {article.category}
                      </span>
                      <span className="text-[11px] text-navy-400">
                        {formatDateFa(article.dateISO)}
                      </span>
                    </div>
                    <Link href={`/blog/${article.slug}`} className="focus:outline-none">
                      <h3 className="font-extrabold text-navy-900 text-[0.95rem] leading-6 line-clamp-2 hover:text-brand-700 transition-colors">
                        {article.title}
                      </h3>
                    </Link>
                    <p className="text-navy-500 text-[12.5px] leading-6 line-clamp-2 mt-2 mb-4">
                      {article.excerpt}
                    </p>
                    <div className="flex items-center justify-between text-[11.5px] text-navy-400 mt-auto pt-4 border-t border-border/70">
                      <span>{formatRelativeFa(article.dateISO)}</span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Clock3 className="size-3.5" aria-hidden />
                        {toFa(article.readMinutes)} دقیقه
                      </span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </>
      )}

      {/* Newsletter mini band */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl border border-brand-200 bg-brand-50/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-8"
      >
        <div>
          <h3 className="font-extrabold text-navy-900 text-[15px]">
            مقالات جدید را از دست ندهید
          </h3>
          <p className="text-navy-500 text-[12.5px] leading-6 mt-1">
            برای دریافت راهنمایی فنی و اطلاع از مقالات تازه، با کارشناسان ما در ارتباط باشید.
          </p>
        </div>
        <Link
          href="/contact"
          className="h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shrink-0"
        >
          تماس با ما
          <ArrowLeft className="size-4" aria-hidden />
        </Link>
      </motion.div>
    </div>
  );
}
