"use client";

import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, Check, Clock3, FileText, UserRound } from "lucide-react";
import { Link, useHashRoute } from "@/lib/router";
import { Breadcrumbs, EmptyState } from "@/components/shared/ui-bits";
import { ProductCard } from "@/components/shared/product-card";
import { getArticleBySlug } from "@/lib/data/articles";
import { getProductBySlug } from "@/lib/data/products";
import { toFa, formatDateFa } from "@/lib/format";
import type { Product } from "@/lib/types";

export function BlogPostPage() {
  const route = useHashRoute();
  const slug = route.path.replace("/blog/", "").replace(/^\//, "");
  const article = getArticleBySlug(slug);

  if (!article) {
    return (
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
        <EmptyState
          icon={<FileText className="size-9" />}
          title="مقاله یافت نشد"
          description="ممکن است آدرس اشتباه باشد."
          action={
            <Link
              href="/blog"
              className="h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              بازگشت به مجله
            </Link>
          }
        />
      </div>
    );
  }

  const relatedProducts = (article.relatedProductSlugs ?? [])
    .map((s) => getProductBySlug(s))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <div className="max-w-3xl mx-auto">
        <Breadcrumbs
          items={[
            { label: "خانه", href: "/" },
            { label: "مجله نوتروفام", href: "/blog" },
            { label: article.title },
          ]}
        />

        <article>
          {/* Title block */}
          <span className="inline-flex rounded-full bg-brand-50 border border-brand-100 text-brand-700 text-[12px] font-bold px-3 py-1 mb-3">
            {article.category}
          </span>
          <h1 className="text-2xl md:text-[1.75rem] font-extrabold text-navy-900 leading-relaxed">
            {article.title}
          </h1>

          {/* Meta row */}
          <div className="rounded-xl border border-border bg-white card-shadow px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-navy-400 mt-4">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <UserRound className="size-3.5" aria-hidden />
              {article.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden />
              {formatDateFa(article.dateISO)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5" aria-hidden />
              {toFa(article.readMinutes)} دقیقه مطالعه
            </span>
          </div>

          {/* Cover */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
            className="mt-6"
          >
            <img
              src={article.cover}
              alt={article.title}
              className="w-full aspect-[1344/768] object-cover rounded-2xl border border-border card-shadow"
            />
          </motion.div>

          {/* Intro */}
          <p className="text-navy-600 leading-8 border-s-4 border-brand-500 ps-4 bg-brand-50/50 rounded-e-xl py-3 mt-6 text-[14px]">
            {article.excerpt}
          </p>

          {/* Sections */}
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-extrabold text-navy-900 mt-8 mb-3 flex items-center gap-2">
                <span className="size-2 rounded-sm bg-brand-600" aria-hidden />
                {section.heading}
              </h2>
              <div className="space-y-3">
                {section.paragraphs.map((p, i) => (
                  <p key={i} className="text-[14px] text-navy-600 leading-9">
                    {p}
                  </p>
                ))}
              </div>
              {section.list && section.list.length > 0 && (
                <ul className="space-y-2.5 mt-4">
                  {section.list.map((item, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-border bg-navy-50/50 p-3.5 flex gap-2.5 items-start text-[13px] font-semibold text-navy-700 leading-7"
                    >
                      <Check className="size-4 text-brand-600 shrink-0 mt-1" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 mt-8">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-navy-50 border border-navy-100 px-3 py-1 text-[12px] text-navy-600 font-semibold"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Author box */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl bg-navy-900 text-white p-5 flex items-center gap-4 mt-8"
          >
            <span
              className="size-12 shrink-0 rounded-full bg-brand-600/25 border border-white/10 text-brand-200 font-extrabold text-lg flex items-center justify-center"
              aria-hidden
            >
              {article.author.trim().charAt(0)}
            </span>
            <div>
              <h3 className="font-extrabold text-white text-[15px]">{article.author}</h3>
              <p className="text-navy-200 text-[12px] leading-6 mt-1">
                این مقاله بخشی از نسخه نمایشی نوتروفام است.
              </p>
            </div>
          </motion.div>

          {/* Related products */}
          {relatedProducts.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4 }}
              className="mt-10"
            >
              <h2 className="text-lg font-extrabold text-navy-900 mb-4 flex items-center gap-2">
                <span className="size-2 rounded-sm bg-brand-600" aria-hidden />
                محصولات مرتبط با این مقاله
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {relatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </motion.section>
          )}

          {/* Back to blog */}
          <div className="flex justify-center mt-10">
            <Link
              href="/blog"
              className="h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowRight className="size-4" aria-hidden />
              بازگشت به مجله
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
