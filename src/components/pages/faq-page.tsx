"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Phone } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Breadcrumbs, SectionTitle } from "@/components/shared/ui-bits";
import { faqItems } from "@/lib/data/reference";
import { Link } from "@/lib/router";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { FaqItem } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

type FaqFilter = "all" | FaqItem["category"];

const FAQ_FILTERS: { id: FaqFilter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "general", label: "عمومی" },
  { id: "ordering", label: "سفارش" },
  { id: "shipping", label: "ارسال" },
  { id: "technical", label: "فنی" },
  { id: "payment", label: "پرداخت" },
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function FaqPage() {
  const [activeFilter, setActiveFilter] = useState<FaqFilter>("all");

  const filtered =
    activeFilter === "all" ? faqItems : faqItems.filter((item) => item.category === activeFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "سوالات متداول" }]} />

      <div className="space-y-6">
        {/* Header */}
        <SectionTitle
          align="center"
          eyebrow="راهنمای خرید و پشتیبانی"
          title="سوالات متداول"
          description="پاسخ پرتکرارترین سوال‌های شما درباره نحوه خرید، ارسال، مدارک فنی، پرداخت و خدمات نوتروفام در یک نگاه."
        />

        {/* Category filter chips */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-2"
          role="group"
          aria-label="فیلتر دسته‌بندی سوالات"
        >
          {FAQ_FILTERS.map((f) => {
            const isActive = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                aria-pressed={isActive}
                className={cn(
                  "rounded-full border px-4 py-2 text-[13px] font-bold transition-colors cursor-pointer",
                  isActive
                    ? "bg-navy-900 text-white border-navy-900"
                    : "bg-white border-border text-navy-600 hover:border-brand-400"
                )}
              >
                {f.label}
              </button>
            );
          })}
        </motion.div>

        {/* FAQ list */}
        <div className="max-w-3xl mx-auto w-full">
          <p className="text-[12px] text-navy-500 mb-4 text-center">
            {activeFilter === "all"
              ? `مجموعاً ${toFa(filtered.length)} سوال`
              : `${toFa(filtered.length)} سوال در دسته «${labelOf(activeFilter)}»`}
          </p>

          {filtered.length === 0 ? (
            <p className="text-center text-[13px] text-navy-500 py-10">
              سوالی در این دسته‌بندی یافت نشد.
            </p>
          ) : (
            <Accordion key={activeFilter} type="single" collapsible className="w-full">
              {filtered.map((item) => (
                <AccordionItem
                  key={item.id}
                  value={item.id}
                  className="border rounded-xl mb-3 px-4 bg-white card-shadow"
                >
                  <AccordionTrigger className="text-sm font-bold text-navy-900 hover:no-underline text-right py-4">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-[13px] text-navy-500 leading-7 pb-4">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>

        {/* Help band */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="relative overflow-hidden rounded-3xl bg-brand-50 border border-brand-200 p-6 md:p-8 text-center"
        >
          <div className="relative max-w-xl mx-auto">
            <h2 className="text-lg md:text-xl font-extrabold text-navy-900">
              پاسخ سوال خود را پیدا نکردید؟
            </h2>
            <p className="mt-2 text-navy-500 text-[13px] leading-7">
              تیم پشتیبانی و کارشناسان فنی نوتروفام آماده پاسخ‌گویی به پرسش‌های شما هستند؛ از طریق
              صفحه تماس پیام بگذارید.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/contact"
                className="h-11 px-6 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="size-4" aria-hidden />
                تماس با ما
              </Link>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function labelOf(filter: Exclude<FaqFilter, "all">): string {
  return FAQ_FILTERS.find((f) => f.id === filter)?.label ?? "";
}
