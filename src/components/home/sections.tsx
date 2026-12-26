"use client";

import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FlaskConical,
  Truck,
  ShieldCheck,
  Headset,
  FileBadge,
  Beaker,
  ClipboardCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Users,
  Building2,
  PackageCheck,
} from "lucide-react";
import { Link } from "@/lib/router";
import { ProductCard } from "@/components/shared/product-card";
import { SectionTitle } from "@/components/shared/ui-bits";
import { FeaturedCategoryGrid } from "@/components/shared/featured-category-grid";
import { IngredientPackages, KgQtyInput, useFormulations } from "@/components/shared/formulation-controls";
import { calculateFormulation, validateRequestedKg } from "@/lib/formulation-calc";
import { maxFormulationKg } from "@/lib/cart-inventory";
import { useCart } from "@/lib/stores";
import { formatWeightFa, parseDecimalInput } from "@/lib/pricing";
import type { FormulationView } from "@/lib/types";
import { categories, brands } from "@/lib/data/reference";
import {
  products,
  bestsellers,
  specialOffers,
  getMinPrice,
  getProductById,
  getPackage,
} from "@/lib/data/products";
import { articles } from "@/lib/data/articles";
import { formatNumberFa, formatRelativeFa, toFa } from "@/lib/format";

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const HERO_SLIDES = [
  {
    image: "/images/content/hero-droplet.jpg",
    title: "حلال‌ها و سورفکتانت‌ها",
    accent: "برای فرمول شما",
    sub: "خلوص و کاربرد هر ماده را بررسی کنید و بسته‌بندی مناسب تولیدتان را انتخاب کنید.",
    href: "/products",
    cta: "مشاهده محصولات",
  },
  {
    image: "/images/content/hero-molecule.jpg",
    title: "مادهٔ مورد نیازتان را",
    accent: "با شمارهٔ CAS پیدا کنید",
    sub: "نام ماده یا شمارهٔ CAS را جست‌وجو کنید و مشخصات فنی آن را پیش از خرید ببینید.",
    href: "/products",
    cta: "مشاهده مواد اولیه",
  },
  {
    image: "/images/content/hero-laboratory.jpg",
    title: "اسیدها و بازها",
    accent: "از آزمایشگاه تا تولید",
    sub: "گرید و کاربرد هر ماده را ببینید تا انتخابتان با نیاز آزمایشگاه یا خط تولیدتان هماهنگ باشد.",
    href: "/products?category=acids-bases",
    cta: "مشاهده دسته",
  },
  {
    image: "/images/content/hero-packaging.jpg",
    title: "سورفکتانت‌های شوینده",
    accent: "در بسته‌بندی مناسب",
    sub: "قیمت بسته‌های مختلف را مقایسه کنید و به اندازهٔ نیازتان سفارش دهید.",
    href: "/products?category=surfactants",
    cta: "مشاهده دسته",
  },
] as const;

export function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = HERO_SLIDES.length;
  const slide = HERO_SLIDES[index];

  const go = (next: number) => setIndex((next + count) % count);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(timer);
  }, [paused, count]);

  return (
    <section className="bg-navy-950" aria-label="معرفی نوتروفام">
      <div
        role="region"
        aria-roledescription="اسلایدر"
        aria-label="اسلایدهای معرفی نوتروفام"
        className="relative isolate mx-auto flex max-w-[1920px] touch-pan-y overflow-hidden md:min-h-[clamp(26rem,40vw,40rem)]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
        }}
        onTouchStart={(event) => {
          touchX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touchX.current === null) return;
          const dx = event.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 40) {
            setPaused(true);
            go(dx < 0 ? index + 1 : index - 1);
          }
        }}
      >
        <div className="absolute inset-0 -z-10" aria-hidden>
          <AnimatePresence initial={false}>
            <motion.img
              key={slide.image}
              src={slide.image}
              alt=""
              fetchPriority={index === 0 ? "high" : "auto"}
              className="absolute inset-x-0 top-0 h-[clamp(12rem,66vw,22rem)] max-[375px]:h-44 w-full object-cover object-left md:h-full md:object-[25%_center]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            />
          </AnimatePresence>
          <div className="absolute inset-x-0 top-0 h-[clamp(12rem,66vw,22rem)] max-[375px]:h-44 bg-gradient-to-t from-navy-950 via-navy-950/10 to-transparent md:h-full md:bg-[linear-gradient(to_left,rgba(6,23,37,0.82),rgba(6,23,37,0.64)_36%,transparent_64%)]" />
          <div className="absolute inset-x-0 bottom-0 hidden h-28 bg-gradient-to-t from-navy-950/60 to-transparent md:block" />
        </div>

        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pt-[clamp(10rem,57vw,19rem)] pb-5 max-[375px]:px-4 max-[375px]:pt-36 max-[375px]:pb-3 sm:px-8 md:justify-center md:px-10 md:py-12 lg:px-14 xl:px-16">
          <div className="md:w-[48%]">
            <div aria-live={paused ? "polite" : "off"} aria-atomic="true">
              <h1 className="text-[clamp(1.65rem,7.2vw,2.4rem)] font-extrabold leading-[1.4] text-white max-[375px]:text-2xl md:text-[clamp(2rem,3.8vw,3.6rem)]">
                {slide.title}
                <span className="block text-brand-300">{slide.accent}</span>
              </h1>
              <p className="mt-3 max-w-md text-sm font-medium leading-7 text-navy-100 max-[375px]:mt-2 max-[375px]:text-[13px] max-[375px]:leading-6 sm:text-base md:mt-5 md:leading-8">
                {slide.sub}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3 max-[375px]:mt-3 max-[375px]:gap-1 md:mt-8 lg:gap-5">
              <Link
                href={slide.href}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-300 px-4 text-sm font-extrabold text-navy-950 max-[375px]:px-3 max-[375px]:text-xs transition-colors hover:bg-brand-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-6"
              >
                {slide.cta}
                <ChevronLeft className="size-4" aria-hidden />
              </Link>
              <Link
                href="/formulations"
                className="inline-flex h-12 items-center gap-2 rounded-xl px-2 text-sm font-bold text-white transition-colors max-[375px]:text-xs hover:text-brand-200 focus-visible:outline-2 focus-visible:outline-brand-300"
              >
                <FlaskConical className="size-4.5 text-brand-300" aria-hidden />
                فرمول‌سازی
              </Link>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 max-[375px]:mt-3 md:absolute md:bottom-7 md:left-10 md:mt-0 lg:left-14 xl:left-[max(4rem,calc((100vw-80rem)/2+4rem))]">
            <div className="flex items-center gap-1">
              {HERO_SLIDES.map((item, i) => (
                <button
                  key={item.image}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`اسلاید ${toFa(i + 1)}`}
                  aria-current={i === index}
                  className="grid h-10 w-7 place-items-center focus-visible:outline-2 focus-visible:outline-brand-300 sm:w-9"
                >
                  <span className={`h-1 w-full rounded-full transition-colors ${i === index ? "bg-brand-300" : "bg-white/35"}`} />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="اسلاید قبلی"
                className="grid size-10 place-items-center rounded-full border border-white/40 bg-navy-950/30 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-brand-300 sm:size-11"
              >
                <ChevronRight className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="اسلاید بعدی"
                className="grid size-10 place-items-center rounded-full border border-white/40 bg-navy-950/30 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-brand-300 sm:size-11"
              >
                <ChevronLeft className="size-5" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Categories grid                                                     */
/* ------------------------------------------------------------------ */

export function CategoryGrid() {
  return (
    <section className="py-12 md:py-16" aria-label="دسته‌بندی محصولات">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <SectionTitle
          eyebrow="دسته‌بندی محصولات"
          title="دنبال چه ماده اولیه‌ای هستید؟"
          description="دستهٔ مورد نظرتان را انتخاب کنید تا مواد اولیه و افزودنی‌های مرتبط را ببینید."
          action={
            <Link
              href="/categories"
              className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-bold text-brand-700 transition-colors hover:text-brand-600 sm:self-auto"
            >
              همه دسته‌بندی‌ها
              <ChevronLeft className="size-4" />
            </Link>
          }
        />
        <FeaturedCategoryGrid items={categories} limitOnMobile />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Products section wrapper                                            */
/* ------------------------------------------------------------------ */

function ProductSection({
  eyebrow,
  title,
  description,
  items,
  viewAllHref,
  accent,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  items: typeof products;
  viewAllHref: string;
  accent?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <section className={accent ? "py-12 md:py-16 bg-white" : "py-12 md:py-16"} aria-label={title}>
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <SectionTitle
          eyebrow={eyebrow}
          title={title}
          description={description}
          action={
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-600 transition-colors"
            >
              مشاهده همه
              <ChevronLeft className="size-4" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
          {items.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function BestsellersSection() {
  return (
    <ProductSection
      eyebrow="محبوب‌ترین‌ها"
      title="پرفروش‌ترین مواد اولیه"
      description="مواد اولیه‌ای که تولیدکنندگان بیشتر سفارش می‌دهند."
      items={bestsellers}
      viewAllHref="/products"
    />
  );
}

export function OffersSection() {
  return (
    <ProductSection
      eyebrow="پیشنهادهای ویژه"
      title="تخفیف‌های این هفته"
      description="تخفیف‌های این هفته برای خرید مواد اولیه — تا پایان موجودی."
      items={specialOffers}
      viewAllHref="/products?offer=1"
      accent
    />
  );
}

/* ------------------------------------------------------------------ */
/* Formulation preview                                                 */
/* ------------------------------------------------------------------ */

export function FormulationsSection() {
  const { items, error } = useFormulations();

  return (
    <section className="bg-gradient-to-bl from-brand-100/70 via-brand-50 to-navy-50 py-7 sm:py-12 md:py-16" aria-label="فرمول‌سازی">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <SectionTitle
          className="max-sm:mb-4 max-sm:gap-2 max-sm:[&_h2]:text-xl max-sm:[&_p]:text-[13px] max-sm:[&_p]:leading-6"
          eyebrow="فرمول‌سازی"
          title="برای تولیدتان چقدر ماده لازم دارید؟"
          description="فرمول و مقدار تولید را مشخص کنید تا وزن و هزینهٔ مواد را ببینید."
          action={
            <Link href="/formulations" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-600">
              همه فرمول‌ها
              <ChevronLeft className="size-4" aria-hidden />
            </Link>
          }
        />
        {error ? (
          <p role="status" className="text-sm text-navy-600">فهرست فرمول‌ها بارگذاری نشد. لطفاً صفحه را دوباره باز کنید.</p>
        ) : !items ? (
          <div className="skeleton-shimmer h-72 rounded-3xl" aria-label="در حال دریافت فرمول‌ها" />
        ) : items.length === 0 ? (
          <p className="text-sm text-navy-600">هنوز فرمولی برای سفارش آماده نیست.</p>
        ) : (
          <FormulationPreview items={items} />
        )}
      </div>
    </section>
  );
}

function FormulationPreview({ items }: { items: FormulationView[] }) {
  const [formula, setFormula] = useState(items[0]);
  const [quantity, setQuantity] = useState(String(formula.baseTotalKg));
  const kg = parseDecimalInput(quantity);
  const lines = useCart((state) => state.lines);
  const maxKg = maxFormulationKg(formula.ingredients, formula.slug, lines);
  const error = validateRequestedKg(kg) ?? (kg !== null && kg > maxKg
    ? maxKg > 0 ? `سقف تولید برای این سفارش ${formatWeightFa(maxKg)} است.` : "در حال حاضر امکان سفارش این فرمول وجود ندارد."
    : null);
  const estimate = kg !== null && !error
    ? calculateFormulation(formula.ingredients, kg, { getProductById })
    : null;

  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-white card-shadow sm:rounded-3xl md:grid-cols-2 lg:grid-cols-[2fr_3fr]">
      <div className="flex min-w-0 flex-col justify-center gap-3 sm:gap-5 bg-navy-900 bg-[linear-gradient(145deg,rgba(11,30,48,0.94),rgba(16,42,67,0.82)_48%,rgba(5,88,84,0.45)),url(/images/content/cat-laboratory.png)] bg-cover bg-center p-4 text-white sm:p-7 lg:p-9">
        <div>
          <label htmlFor="home-formula" className="mb-2 flex items-center gap-2 text-sm font-bold">
            <FlaskConical className="size-5 text-brand-300" aria-hidden />
            فرمول تولید
          </label>
          <div className="relative flex min-h-12 w-full items-center gap-2 rounded-xl bg-white px-3 py-3 text-navy-900 focus-within:ring-2 focus-within:ring-brand-300 focus-within:ring-offset-2 focus-within:ring-offset-navy-900 sm:px-4">
            <span aria-hidden="true" className="min-w-0 flex-1 text-sm font-bold leading-6 [overflow-wrap:anywhere] sm:text-base">
              {formula.name}
            </span>
            <ChevronDown className="size-5 shrink-0 text-brand-700" aria-hidden />
            <select
              id="home-formula"
              value={formula.id}
              onChange={(event) => {
                const selected = items.find((item) => item.id === event.target.value);
                if (!selected) return;
                setFormula(selected);
                setQuantity(String(selected.baseTotalKg));
              }}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            >
              {items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold">مقدار تولید</p>
          <div className="text-navy-900">
            <KgQtyInput className="w-full" value={quantity} onChange={setQuantity} unit="kg" maxKg={maxKg} error={!!error} />
          </div>
          {error && <p className="mt-2 text-xs leading-6 text-rose-200" role="alert">{error}</p>}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3 p-3.5 sm:gap-4 sm:p-7 lg:p-9">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-navy-900 sm:text-base">مواد اولیه و بسته‌بندی‌ها</h3>
          <span className="shrink-0 text-xs font-bold text-navy-600">{toFa(formula.ingredients.length)} ماده</span>
        </div>
        <ul className="divide-y divide-border">
          {formula.ingredients.slice(0, 3).map((ingredient, index) => {
            const content = (
              <>
                <img src={ingredient.image} alt="" className="size-9 shrink-0 self-start rounded-lg border border-border object-cover sm:size-10 sm:self-center" loading="lazy" />
                <span className="min-w-0 flex-1 text-[13px] font-bold leading-6 text-navy-800 [overflow-wrap:anywhere] group-hover:text-brand-700">
                  {ingredient.productName}
                  <IngredientPackages productId={ingredient.productId} />
                </span>
                <span className="max-w-[32%] shrink-0 text-end text-xs font-extrabold text-brand-700 [overflow-wrap:anywhere]">
                  {estimate && estimate.rows[index].kgPrice !== null ? formatWeightFa(estimate.rows[index].requiredKg) : "—"}
                </span>
              </>
            );

            return (
              <li key={ingredient.productId}>
                {ingredient.slug ? (
                  <Link
                    href={`/product/${ingredient.slug}`}
                    className="group flex items-center gap-2 rounded-lg py-2.5 hover:bg-brand-50 sm:gap-3 focus-visible:outline-2 focus-visible:outline-brand-700"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="flex items-center gap-2 py-2.5 sm:gap-3">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
        {formula.ingredients.length > 3 && (
          <p className="text-xs text-navy-500">و {toFa(formula.ingredients.length - 3)} ماده دیگر</p>
        )}
        {estimate && estimate.rows.some((row) => row.kgPrice === null) && (
          <p className="text-xs leading-6 text-amber-800">وزن بعضی بسته‌ها مشخص نیست. برای جزئیات، واحد فروش هر ماده را بررسی کنید.</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 sm:gap-4 sm:pt-4">
          <div>
            <p className="text-xs font-bold text-navy-500">هزینه برآوردی مواد</p>
            <p className="mt-1 text-base font-extrabold text-navy-900 sm:text-lg">
              {estimate && estimate.rows.every((row) => row.lineTotal !== null)
                ? `${formatNumberFa(estimate.totalPrice)} تومان`
                : "—"}
            </p>
          </div>
          {estimate && (
            <Link
              href={`/formulations/${formula.slug}?kg=${estimate.totalKg}`}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-3 text-[13px] font-bold text-white hover:bg-brand-800 sm:gap-2 sm:px-4 sm:text-sm"
            >
              جزئیات و سفارش
              <ChevronLeft className="size-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Why us                                                              */
/* ------------------------------------------------------------------ */

export function WhyUsSection() {
  const items = [
    {
      icon: FlaskConical,
      title: "انتخاب بر اساس کاربرد",
      desc: "از حلال‌ها تا مواد نگهدارنده، مواد مورد نیازتان را بر اساس کاربرد پیدا کنید.",
    },
    {
      icon: ShieldCheck,
      title: "تضمین اصالت",
      desc: "برای بررسی خلوص و کیفیت ماده، گواهی آنالیز هر محموله را از ما بخواهید.",
    },
    {
      icon: Truck,
      title: "ارسال به سراسر ایران",
      desc: "روش ارسال را با توجه به حجم سفارش و مقصدتان انتخاب کنید.",
    },
    {
      icon: Headset,
      title: "مشاورهٔ فنی رایگان",
      desc: "برای انتخاب مادهٔ سازگار با فرمولتان از کارشناسان ما کمک بگیرید.",
    },
  ];
  return (
    <section className="py-12 md:py-16 bg-white" aria-label="چرا نوتروفام">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <SectionTitle
          align="center"
          eyebrow="چرا نوتروفام؟"
          title="از انتخاب ماده تا تحویل سفارش"
          description="برای انتخاب مواد اولیه، بررسی مدارک فنی و هماهنگی ارسال کنار شما هستیم."
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {items.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.07 }}
              className="group rounded-2xl border border-border bg-offwhite p-5 md:p-6 hover:border-brand-400 hover:bg-brand-50/40 transition-all duration-300"
            >
              <span className="size-12 rounded-2xl bg-navy-900 text-brand-300 flex items-center justify-center mb-4 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                <item.icon className="size-6" />
              </span>
              <h3 className="font-extrabold text-navy-900 text-[0.95rem]">{item.title}</h3>
              <p className="text-[13px] text-navy-500 leading-7 mt-2">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Quality assurance banner                                            */
/* ------------------------------------------------------------------ */

export function QualitySection() {
  return (
    <section className="py-12 md:py-16" aria-label="تضمین کیفیت">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-navy-900 text-white">
          <div className="absolute inset-0 bg-molecular-dots-light opacity-50" aria-hidden />
          <div className="absolute -left-24 -top-24 size-96 rounded-full bg-brand-500/20 blur-3xl" aria-hidden />
          <div className="relative grid lg:grid-cols-2 gap-8 items-center p-6 md:p-10 lg:p-12">
            <div>
              <span className="inline-flex items-center gap-2 text-brand-300 text-sm font-bold">
                <Beaker className="size-4.5" />
                تضمین کیفیت و اصالت
              </span>
              <h2 className="mt-4 text-2xl md:text-3xl font-extrabold leading-relaxed">
                هر محموله با سند فنی و گواهی آنالیز ارسال می‌شود
              </h2>
              <p className="mt-4 text-navy-100/85 text-[14px] leading-8 max-w-lg">
                نمونهٔ هر ماده را در آزمایشگاه بررسی می‌کنیم. برای دریافت مدارک فنی و راهنمای ایمنی با ما تماس بگیرید. اگر مشخصات ماده با سفارش شما مطابقت ندارد، تا ۷ روز پس از تحویل فرصت دارید درخواست مرجوعی بدهید.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3 max-w-md">
                {[
                  { icon: FileBadge, label: "SDS ایمنی" },
                  { icon: ClipboardCheck, label: "COA آنالیز" },
                  { icon: PackageCheck, label: "بسته‌بندی ایمن" },
                ].map((b) => (
                  <div
                    key={b.label}
                    className="rounded-xl bg-white/8 border border-white/10 backdrop-blur px-3 py-3.5 flex flex-col items-center gap-2 text-center"
                  >
                    <b.icon className="size-5 text-brand-300" />
                    <span className="text-[12px] font-bold">{b.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/blog/sds-safety-documents"
                  className="h-11 px-5 rounded-xl bg-brand-500 hover:bg-brand-400 text-white font-bold text-sm flex items-center gap-2 transition-colors"
                >
                  <BookOpen className="size-4" />
                  درباره SDS بخوانید
                </Link>
                <Link
                  href="/contact"
                  className="h-11 px-5 rounded-xl border border-white/20 hover:bg-white/10 text-white font-bold text-sm flex items-center gap-2 transition-colors"
                >
                  <Users className="size-4" />
                  مشاوره فنی
                </Link>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="rounded-2xl overflow-hidden border border-white/15 shadow-2xl -rotate-1 hover:rotate-0 transition-transform duration-700">
                <img
                  src="/images/content/quality-lab.png"
                  alt="کنترل کیفیت مواد در آزمایشگاه نوتروفام"
                  loading="lazy"
                  className="w-full aspect-[1152/864] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Brands marquee                                                      */
/* ------------------------------------------------------------------ */

export function BrandsSection() {
  const list = [...brands, ...brands];
  return (
    <section className="py-10 md:py-14 bg-white border-y border-border/60" aria-label="برندها و تولیدکنندگان">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <SectionTitle
          align="center"
          eyebrow="تأمین از منابع معتبر"
          title="برندها و تولیدکنندگان همکار"
          description="با تولیدکنندگان ایرانی و خارجی مواد اولیه آشنا شوید."
        />
      </div>
      <div className="relative overflow-hidden">
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent z-10" aria-hidden />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent z-10" aria-hidden />
        <div className="flex w-max animate-marquee-rtl gap-4 px-4" dir="ltr">
          {list.map((b, i) => (
            <Link
              key={`${b.id}-${i}`}
              href={`/products?brand=${b.id}`}
              className="flex items-center gap-3 rounded-2xl border border-border bg-offwhite px-6 py-4 hover:border-brand-400 transition-colors shrink-0"
              dir="ltr"
            >
              <Building2 className="size-5 text-navy-300" />
              <span className="flex flex-col items-start">
                <span className="text-navy-900 font-extrabold tracking-wide">{b.name}</span>
                <span className="text-[11px] text-navy-400">{b.country}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Blog teaser                                                         */
/* ------------------------------------------------------------------ */

export function BlogSection() {
  return (
    <section className="py-12 md:py-16" aria-label="مقالات آموزشی">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <SectionTitle
          eyebrow="مجله نوتروفام"
          title="راهنمای انتخاب و استفاده از مواد اولیه"
          description="دربارهٔ ترکیب مواد، نکات ایمنی و روش‌های بهبود فرمول‌ها بخوانید."
          action={
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-600 transition-colors"
            >
              همه مقالات
              <ChevronLeft className="size-4" />
            </Link>
          }
        />
        <div className="grid md:grid-cols-3 gap-5">
          {articles.slice(0, 3).map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
            >
              <Link
                href={`/blog/${a.slug}`}
                className="group block rounded-2xl border border-border bg-white overflow-hidden card-shadow hover:card-shadow-hover transition-all duration-300"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={a.cover}
                    alt={a.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 right-3 rounded-full bg-white/95 backdrop-blur px-3 py-1 text-[11px] font-bold text-brand-700">
                    {a.category}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-3 text-[11px] text-navy-400">
                    <span>{formatRelativeFa(a.dateISO)}</span>
                    <span className="size-1 rounded-full bg-navy-200" aria-hidden />
                    <span>{toFa(a.readMinutes)} دقیقه مطالعه</span>
                  </div>
                  <h3 className="font-extrabold text-navy-900 text-[0.95rem] leading-7 mt-2 line-clamp-2 group-hover:text-brand-700 transition-colors">
                    {a.title}
                  </h3>
                  <p className="text-[13px] text-navy-500 leading-6 mt-2 line-clamp-2">{a.excerpt}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Newsletter band — removed by request (خبرنامه نوتروفام)             */
