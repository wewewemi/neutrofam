"use client";

import { cn } from "@/lib/utils";
import { Link } from "@/lib/router";
import { ChevronLeft, PackageOpen } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Section heading with eyebrow                                        */
/* ------------------------------------------------------------------ */

interface SectionTitleProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "start" | "center";
  action?: React.ReactNode;
  className?: string;
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  align = "start",
  action,
  className,
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8",
        align === "center" && "sm:flex-col sm:items-center text-center",
        className
      )}
    >
      <div className={cn(align === "center" && "flex flex-col items-center")}>
        {eyebrow && (
          <span className="inline-flex items-center gap-2 text-brand-600 text-sm font-bold mb-2">
            <span className="h-px w-6 bg-brand-500 rounded-full inline-block" />
            {eyebrow}
          </span>
        )}
        <h2 className="text-2xl md:text-[1.75rem] font-extrabold text-navy-900 leading-snug">
          {title}
        </h2>
        {description && (
          <p className="text-navy-500 text-sm md:text-[0.95rem] mt-2 max-w-2xl leading-7">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Breadcrumbs                                                         */
/* ------------------------------------------------------------------ */

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="مسیر صفحه" className="flex items-center flex-wrap gap-1 text-[13px] text-navy-500 mb-6">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronLeft className="size-3.5 text-navy-300" aria-hidden />}
          {item.href ? (
            <Link
              href={item.href}
              className="hover:text-brand-600 transition-colors font-medium"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-navy-800 font-semibold">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center py-16 px-6", className)}>
      <div className="size-20 rounded-2xl bg-navy-50 flex items-center justify-center text-navy-300 mb-5">
        {icon ?? <PackageOpen className="size-9" />}
      </div>
      <h3 className="text-lg font-bold text-navy-900 mb-2">{title}</h3>
      {description && <p className="text-navy-500 text-sm max-w-sm leading-7 mb-6">{description}</p>}
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Skeletons                                                           */
/* ------------------------------------------------------------------ */

export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-white overflow-hidden">
      <div className="skeleton-shimmer aspect-square" />
      <div className="p-4 space-y-3">
        <div className="skeleton-shimmer h-4 rounded w-3/4" />
        <div className="skeleton-shimmer h-3 rounded w-1/2" />
        <div className="skeleton-shimmer h-6 rounded w-2/3 mt-4" />
        <div className="skeleton-shimmer h-10 rounded-xl w-full mt-3" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Discount badge                                                      */
/* ------------------------------------------------------------------ */

export function DiscountBadge({ percent }: { percent: number }) {
  return (
    <span className="inline-flex items-center bg-rose-600 text-white text-[11px] font-bold rounded-full px-2 py-0.5">
      {percent.toLocaleString("fa-IR")}٪ تخفیف
    </span>
  );
}

/* Chip for formulas / tags */
export function Chip({ children, className, dir = "auto" }: { children: React.ReactNode; className?: string; dir?: "auto" | "ltr" | "rtl" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-navy-50 text-navy-700 border border-navy-100 px-2.5 py-0.5 text-[11px] font-semibold",
        className
      )}
      dir={dir}
    >
      {children}
    </span>
  );
}
