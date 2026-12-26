"use client";

import { motion } from "framer-motion";
import { Link } from "@/lib/router";
import type { Category } from "@/lib/types";

export function FeaturedCategoryGrid({ items, limitOnMobile = false }: { items: Category[]; limitOnMobile?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5">
      {items.map((cat, i) => (
        <motion.div
          key={cat.id}
          className={limitOnMobile && i >= 4 ? "hidden md:block" : undefined}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45, delay: i * 0.06 }}
        >
          <Link
            href={`/products?category=${cat.id}`}
            className="group relative block rounded-2xl overflow-hidden border border-border bg-white card-shadow hover:card-shadow-hover transition-all duration-300 h-40 sm:h-44 lg:h-52 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            {cat.image && (
              <>
                <img
                  src={cat.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  style={cat.id === "solvents" ? { objectPosition: "28% center" } : undefined}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/30 to-transparent group-hover:from-navy-950/90 transition-colors" />
              </>
            )}
            <div className="relative flex h-full flex-col justify-end p-3 sm:p-4 lg:p-5">
              <h3 className="text-sm font-extrabold leading-6 text-white sm:text-[0.95rem] md:text-base">{cat.name}</h3>
              <p className="mt-1 line-clamp-1 text-right text-[11px] text-navy-200 md:text-xs">{cat.englishName}</p>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
