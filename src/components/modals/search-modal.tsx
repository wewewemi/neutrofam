"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Search, X, TrendingUp, Clock, PackageSearch } from "lucide-react";
import { useUI } from "@/lib/stores/ui";
import { searchProducts, getMinPrice } from "@/lib/data/products";
import { Link, navigate } from "@/lib/router";
import { toFa, formatNumberFa } from "@/lib/format";

const popularSearches = ["سورفکتانت", "گلیسیرین", "تکساپون", "اسید سیتریک", "کاربومر", "EDTA"];

export function SearchModal() {
  const open = useUI((s) => s.searchOpen);
  const setOpen = useUI((s) => s.setSearchOpen);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] bg-navy-950/60 backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="جستجوی محصولات"
    >
      <SearchPanel onClose={() => setOpen(false)} />
    </motion.div>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("nf-recent-searches");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const inputRef = useRef<HTMLInputElement>(null);

  const results = q.trim().length >= 2 ? searchProducts(q) : [];

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, []);

  const saveRecent = (term: string) => {
    try {
      const next = [term, ...recent.filter((r) => r !== term)].slice(0, 6);
      localStorage.setItem("nf-recent-searches", JSON.stringify(next));
      setRecent(next);
    } catch {}
  };

  const go = (href: string) => {
    onClose();
    navigate(href);
  };

  return (
    <motion.div
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -24, opacity: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="mx-auto mt-[8vh] w-[min(680px,94vw)]"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="rounded-3xl bg-white shadow-2xl overflow-hidden">
        {/* Input row */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          <Search className="size-5 text-brand-600 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && q.trim()) {
                saveRecent(q.trim());
                go(`/products?q=${encodeURIComponent(q.trim())}`);
              }
              if (e.key === "Escape") onClose();
            }}
            placeholder="نام محصول، فرمول یا شماره CAS را بنویسید…"
            className="flex-1 h-9 text-base font-semibold text-navy-900 placeholder:text-navy-300 placeholder:font-normal focus:outline-none bg-transparent"
            aria-label="عبارت جستجو"
          />
          <button
            onClick={onClose}
            className="size-9 rounded-full bg-navy-50 text-navy-500 hover:bg-navy-100 flex items-center justify-center shrink-0"
            aria-label="بستن جستجو"
          >
            <X className="size-4.5" />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[62vh] overflow-y-auto nice-scrollbar">
          {q.trim().length >= 2 ? (
            results.length > 0 ? (
              <>
                <p className="px-5 py-2.5 text-xs font-bold text-navy-400 bg-navy-50/50 sticky top-0">
                  {toFa(results.length)} محصول یافت شد
                </p>
                <ul className="p-2">
                  {results.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={`/product/${p.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-brand-50/60 transition-colors group"
                      >
                        <img
                          src={p.image}
                          alt=""
                          className="size-14 rounded-xl object-cover border border-border"
                        />
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-bold text-navy-900 line-clamp-1 group-hover:text-brand-700">
                            {p.name}
                          </span>
                          <span className="block text-xs text-navy-400 mt-0.5" dir="ltr">
                            {p.englishName}
                          </span>
                        </span>
                        <span className="text-sm font-extrabold text-brand-700 whitespace-nowrap">
                          {formatNumberFa(getMinPrice(p))}
                          <span className="text-[10px] font-medium text-navy-400 ms-1">تومان</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => {
                    saveRecent(q.trim());
                    go(`/products?q=${encodeURIComponent(q.trim())}`);
                  }}
                  className="w-full py-3.5 text-sm font-bold text-white bg-navy-900 hover:bg-navy-800 transition-colors"
                >
                  مشاهده همه نتایج «{q}» در فروشگاه
                </button>
              </>
            ) : (
              <div className="py-14 text-center">
                <PackageSearch className="size-12 text-navy-200 mx-auto mb-3" />
                <p className="font-bold text-navy-700">نتیجه‌ای یافت نشد</p>
                <p className="text-sm text-navy-400 mt-1">
                  عبارت دیگری را امتحان کنید یا از دسته‌بندی‌ها جستجو کنید.
                </p>
              </div>
            )
          ) : (
            <div className="p-5 space-y-5">
              {/* Popular */}
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-navy-400 mb-2.5">
                  <TrendingUp className="size-3.5 text-brand-500" />
                  جستجوهای پرطرفدار
                </p>
                <div className="flex flex-wrap gap-2">
                  {popularSearches.map((t) => (
                    <button
                      key={t}
                      onClick={() => setQ(t)}
                      className="text-[13px] rounded-full border border-border px-3.5 py-1.5 text-navy-600 hover:border-brand-500 hover:text-brand-700 hover:bg-brand-50 transition-colors"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              {/* Recent */}
              {recent.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold text-navy-400 mb-2.5">
                    <Clock className="size-3.5 text-navy-300" />
                    جستجوهای اخیر
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recent.map((t) => (
                      <button
                        key={t}
                        onClick={() => setQ(t)}
                        className="text-[13px] rounded-full bg-navy-50 px-3.5 py-1.5 text-navy-600 hover:bg-navy-100 transition-colors"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
