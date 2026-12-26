"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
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
  Atom,
} from "lucide-react";
import { Link, navigate } from "@/lib/router";
import { ProductCard } from "@/components/shared/product-card";
import { SectionTitle } from "@/components/shared/ui-bits";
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
/* Hero — clean gradient hero with a compact auto-playing slider       */
/* ------------------------------------------------------------------ */

/* Slider slides — real category imagery and catalog routes */
const HERO_SLIDES = [
  {
    image: "/images/content/hero.png",
    title: "مجموعه کامل مواد اولیه شیمیایی",
    sub: "سورفکتانت، حلال و مواد تخصصی با مدارک فنی کامل",
    href: "/products",
    cta: "مشاهده محصولات",
  },
  {
    image: "/images/content/cat-raw.png",
    title: "مواد اولیه شیمیایی",
    sub: "پایه‌های تولید شوینده، آرایشی و صنعتی",
    href: "/products?category=raw-materials",
    cta: "مشاهده دسته",
  },
  {
    image: "/images/content/cat-industrial.png",
    title: "مواد شیمیایی صنعتی",
    sub: "برای تصفیه آب و خطوط تولید صنعتی",
    href: "/products?category=industrial",
    cta: "مشاهده دسته",
  },
  {
    image: "/images/content/cat-detergent.png",
    title: "مواد اولیه شوینده",
    sub: "مواد لازم برای مایع ظرفشویی، شامپو و پودر لباسشویی",
    href: "/products?category=detergent-ingredients",
    cta: "مشاهده دسته",
  },
] as const;

function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const swiped = useRef(false);
  const count = HERO_SLIDES.length;

  const go = (next: number) => setIndex(((next % count) + count) % count);

  /* autoplay — respects reduced motion, pauses while hovered/focused */
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(timer);
  }, [paused, count]);

  const slide = HERO_SLIDES[index];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-none"
      role="region"
      aria-roledescription="اسلایدر"
      aria-label="اسلایدهای معرفی نوتروفام"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) {
          swiped.current = true;
          go(dx < 0 ? index + 1 : index - 1);
          window.setTimeout(() => {
            swiped.current = false;
          }, 350);
        }
      }}
    >
      <div className="relative h-44 overflow-hidden rounded-2xl border border-white/15 shadow-xl shadow-navy-950/40 sm:h-52 sm:rounded-3xl lg:h-64">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Link
              href={slide.href}
              onClick={(e) => {
                if (swiped.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
              className="group block h-full w-full"
              aria-label={`${slide.title} — ${slide.cta}`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="h-full w-full object-cover"
                loading={index === 0 ? "eager" : "lazy"}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/10 to-transparent"
                aria-hidden
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5 sm:p-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[13px] font-extrabold text-white sm:text-[15px]">
                    <span className="line-clamp-1">{slide.title}</span>
                    <ChevronLeft
                      className="size-4 shrink-0 text-brand-300 transition-transform group-hover:-translate-x-0.5"
                      aria-hidden
                    />
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[10.5px] text-navy-200 sm:text-xs">{slide.sub}</p>
                </div>
                <span className="hidden shrink-0 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md sm:inline-flex">
                  {slide.cta}
                </span>
              </div>
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* arrows (sm+) — RTL: next points left, prev points right */}
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label="اسلاید بعدی"
          className="absolute left-2.5 top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-navy-950/40 text-white backdrop-blur-md transition-colors hover:bg-navy-950/60 sm:grid"
        >
          <ChevronLeft className="size-4.5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label="اسلاید قبلی"
          className="absolute right-2.5 top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-navy-950/40 text-white backdrop-blur-md transition-colors hover:bg-navy-950/60 sm:grid"
        >
          <ChevronRight className="size-4.5" aria-hidden />
        </button>
      </div>

      {/* dots — below the panel so they never fight the caption */}
      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        {HERO_SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            onClick={() => go(i)}
            aria-label={`اسلاید ${toFa(i + 1)}`}
            aria-current={i === index}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === index ? "w-6 bg-brand-400" : "w-1.5 bg-white/30 hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </motion.div>
  );
}

function HeroSearch() {
  const [q, setQ] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/products?q=${encodeURIComponent(term)}` : "/products");
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.18 }}
      role="search"
      onSubmit={submit}
      className="w-full max-w-md lg:max-w-lg"
    >
      <label className="sr-only" htmlFor="hero-search">
        جستجوی ماده اولیه
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute start-4 top-1/2 size-4.5 -translate-y-1/2 text-navy-300"
          aria-hidden
        />
        <input
          id="hero-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="نام ماده، برند یا دسته‌بندی…"
          autoComplete="off"
          className="h-12 w-full rounded-2xl border border-white/20 bg-white/10 pe-[5.4rem] ps-11 text-sm font-medium text-white backdrop-blur-md outline-none transition placeholder:text-navy-300 focus:border-brand-400/60 focus:ring-2 focus:ring-brand-400/30"
        />
        <button
          type="submit"
          className="absolute end-1.5 top-1/2 h-10 -translate-y-1/2 rounded-xl bg-brand-500 px-4 text-sm font-bold text-white transition-all hover:bg-brand-400 active:scale-[0.97] touch-manipulation"
        >
          جستجو
        </button>
      </div>
    </motion.form>
  );
}

export function Hero() {
  return (
    <section
      className="relative isolate flex items-center overflow-hidden
                 min-h-[calc(100svh-8.5rem)] sm:min-h-[32rem] md:min-h-[34rem] lg:min-h-[36rem]"
      aria-label="معرفی نوتروفام"
    >
      {/* Static gradient backdrop */}
      <div className="absolute inset-0 bg-brand-gradient" aria-hidden />
      <div className="absolute inset-0 bg-molecular-dots-light opacity-20 mix-blend-soft-light" aria-hidden />
      <div className="absolute -top-28 -start-24 size-96 rounded-full bg-brand-500/20 blur-3xl" aria-hidden />
      <div className="absolute -bottom-36 end-[-8%] size-[28rem] rounded-full bg-navy-400/10 blur-3xl" aria-hidden />
      <Atom className="absolute top-14 start-10 hidden size-44 text-white/5 md:block" aria-hidden />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 lg:px-6 py-10 sm:py-14 md:py-16 lg:py-12 [@media(max-height:700px)]:py-6">
        <div className="grid items-center gap-7 sm:gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3.5 text-center text-white [@media(max-height:700px)]:gap-2.5 sm:gap-4 lg:mx-0 lg:items-start lg:text-start">
            {/* eyebrow badge (hidden on very short screens) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="[@media(max-height:700px)]:hidden"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/40 bg-brand-500/10 px-3.5 py-1.5 text-[11px] font-bold text-brand-200 backdrop-blur-sm sm:text-xs">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-brand-300" />
                </span>
                تأمین‌کننده مواد اولیه صنایع شوینده، آرایشی و صنعتی
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06 }}
              className="text-[clamp(1.6rem,7.5vw,2.2rem)] font-extrabold leading-[1.35] text-balance sm:text-3xl sm:leading-[1.3] md:text-4xl lg:text-[2.55rem] lg:leading-[1.25]"
            >
              مواد اولیه شیمیایی{" "}
              <span className="bg-gradient-to-l from-brand-200 via-brand-300 to-brand-400 bg-clip-text text-transparent">
                برای تولید مطمئن
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="max-w-md text-[clamp(0.9rem,3.6vw,1rem)] leading-7 text-navy-100/90 text-pretty sm:text-base sm:leading-8 md:text-lg"
            >
              سورفکتانت، حلال و مواد تخصصی با مدارک فنی کامل و ارسال به سراسر ایران.
            </motion.p>

            <HeroSearch />
          </div>

          <HeroSlider />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Categories grid                                                     */
/* ------------------------------------------------------------------ */

export function CategoryGrid() {
  const featuredCats = categories.filter((c) => c.featured).slice(0, 6);
  return (
    <section className="py-12 md:py-16" aria-label="دسته‌بندی محصولات">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <SectionTitle
          eyebrow="دسته‌بندی‌های منتخب"
          title="دنبال چه ماده اولیه‌ای هستید؟"
          description="از مواد پایه تا افزودنی‌های تخصصی، محصولات را بر اساس کاربرد صنعتی جستجو کنید."
          action={
            <Link
              href="/categories"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-600 transition-colors"
            >
              همه دسته‌بندی‌ها
              <ChevronLeft className="size-4" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
          {featuredCats.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
            >
              <Link
                href={`/products?category=${cat.id}`}
                className="group relative block rounded-2xl overflow-hidden border border-border bg-white card-shadow hover:card-shadow-hover transition-all duration-300 h-44 md:h-52"
              >
                {cat.image && (
                  <>
                    <img
                      src={cat.image}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/30 to-transparent group-hover:from-navy-950/90 transition-colors" />
                  </>
                )}
                <div className="relative h-full flex flex-col justify-end p-4 md:p-5">
                  <h3 className="text-white font-extrabold text-[0.95rem] md:text-base">{cat.name}</h3>
                  <p className="text-navy-200 text-[11px] md:text-xs mt-1 line-clamp-1">{cat.englishName}</p>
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
      description="موادی که تولیدکنندگان بیشترین سفارش را از نوتروفام ثبت می‌کنند."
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
      description="قیمت‌های ویژه برای سفارش‌های این هفته — تا پایان موجودی."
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
    <section className="bg-gradient-to-bl from-brand-100/70 via-brand-50 to-navy-50 py-12 md:py-16" aria-label="فرمول‌سازی">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <SectionTitle
          eyebrow="فرمول‌سازی"
          title="محاسبه مواد اولیه برای تولید"
          description="فرمول و مقدار تولید را انتخاب کنید تا وزن هر ماده و هزینه مواد اولیه را ببینید."
          action={
            <Link href="/formulations" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-600">
              همه فرمول‌ها
              <ChevronLeft className="size-4" aria-hidden />
            </Link>
          }
        />
        {error ? (
          <p role="status" className="text-sm text-navy-600">دریافت فرمول‌ها ممکن نشد. دوباره تلاش کنید.</p>
        ) : !items ? (
          <div className="skeleton-shimmer h-72 rounded-3xl" aria-label="در حال دریافت فرمول‌ها" />
        ) : items.length === 0 ? (
          <p className="text-sm text-navy-600">هنوز فرمولی برای نمایش ثبت نشده است.</p>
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
    <div className="grid overflow-hidden rounded-3xl border border-border bg-white card-shadow md:grid-cols-2 lg:grid-cols-[2fr_3fr]">
      <div className="flex min-w-0 flex-col justify-center gap-5 bg-navy-900 bg-[linear-gradient(145deg,rgba(11,30,48,0.94),rgba(16,42,67,0.82)_48%,rgba(5,88,84,0.45)),url(/images/content/cat-laboratory.png)] bg-cover bg-center p-4 text-white sm:p-7 lg:p-9">
        <div>
          <label htmlFor="home-formula" className="mb-2 flex items-center gap-2 text-sm font-bold">
            <FlaskConical className="size-5 text-brand-300" aria-hidden />
            فرمول تولید
          </label>
          <div className="relative flex min-h-12 w-full items-center gap-2 rounded-xl bg-white px-3 py-3 text-navy-900 focus-within:ring-2 focus-within:ring-brand-300 focus-within:ring-offset-2 focus-within:ring-offset-navy-900 sm:px-4">
            <span aria-hidden="true" className="min-w-0 flex-1 text-base font-bold leading-6 [overflow-wrap:anywhere]">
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
            <KgQtyInput className="w-full md:w-auto" value={quantity} onChange={setQuantity} unit="kg" maxKg={maxKg} error={!!error} />
          </div>
          {error && <p className="mt-2 text-xs leading-6 text-rose-200" role="alert">{error}</p>}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-4 p-5 sm:p-7 lg:p-9">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-extrabold text-navy-900">مواد اولیه و بسته‌بندی‌ها</h3>
          <span className="text-xs font-bold text-navy-500">{toFa(formula.ingredients.length)} ماده</span>
        </div>
        <ul className="divide-y divide-border">
          {formula.ingredients.slice(0, 3).map((ingredient, index) => {
            const content = (
              <>
                <img src={ingredient.image} alt="" className="size-10 shrink-0 rounded-lg border border-border object-cover" loading="lazy" />
                <span className="min-w-0 flex-1 text-[13px] font-bold leading-6 text-navy-800 group-hover:text-brand-700">
                  {ingredient.productName}
                  <IngredientPackages productId={ingredient.productId} />
                </span>
                <span className="shrink-0 text-xs font-extrabold text-brand-700">
                  {estimate && estimate.rows[index].kgPrice !== null ? formatWeightFa(estimate.rows[index].requiredKg) : "—"}
                </span>
              </>
            );

            return (
              <li key={ingredient.productId}>
                {ingredient.slug ? (
                  <Link
                    href={`/product/${ingredient.slug}`}
                    className="group flex items-center gap-3 rounded-lg py-2.5 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-700"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 py-2.5">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
        {formula.ingredients.length > 3 && (
          <p className="text-xs text-navy-500">و {toFa(formula.ingredients.length - 3)} ماده دیگر</p>
        )}
        {estimate && estimate.rows.some((row) => row.kgPrice === null) && (
          <p className="text-xs leading-6 text-amber-800">برای بعضی مواد، وزن معادل بسته مشخص نیست.</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <div>
            <p className="text-xs font-bold text-navy-500">هزینه برآوردی مواد</p>
            <p className="mt-1 text-lg font-extrabold text-navy-900">
              {estimate && estimate.rows.every((row) => row.lineTotal !== null)
                ? `${formatNumberFa(estimate.totalPrice)} تومان`
                : "—"}
            </p>
          </div>
          {estimate && (
            <Link
              href={`/formulations/${formula.slug}?kg=${estimate.totalKg}`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-bold text-white hover:bg-brand-700"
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
      title: "تنوع تخصصی",
      desc: "بیش از ۲۰۰ ماده اولیه در ۱۲ گروه کاری برای تمام نیازهای فرمولاسیون",
    },
    {
      icon: ShieldCheck,
      title: "تضمین اصالت",
      desc: "گواهی آنالیز (COA) و مدارک فنی هر محموله قابل استعلام است",
    },
    {
      icon: Truck,
      title: "ارسال سریع سراسری",
      desc: "از گالن ۴ لیتری تا تریلی مواد، با بهترین روش حمل ممکن",
    },
    {
      icon: Headset,
      title: "پشتیبانی فنی واقعی",
      desc: "مشاوره انتخاب مواد اولیه توسط کارشناسان فرمولاسیون، رایگان",
    },
  ];
  return (
    <section className="py-12 md:py-16 bg-white" aria-label="چرا نوتروفام">
      <div className="max-w-7xl mx-auto px-4 lg:px-6">
        <SectionTitle
          align="center"
          eyebrow="چرا نوتروفام؟"
          title="تجربه‌ای متفاوت از تأمین مواد شیمیایی"
          description="ما فقط فروشنده نیستیم؛ همراه فنی خط تولید شما هستیم."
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
                پیش از تأمین هر ماده، نمونه‌ها در آزمایشگاه بررسی و مدارک SDS، TDS و COA
                تهیه می‌شود. در صورت مغایرت فنی با مشخصات اعلام‌شده، امکان مرجوعی تا ۷ روز
                وجود دارد. تیم HSE ما آماده پاسخ به استعلام‌های ایمنی کارخانه شماست.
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
          description="مواد اولیه نوتروفام از تولیدکنندگان معتبر داخلی و بین‌المللی تأمین می‌شود. (نمونه نمایشی)"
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
          title="دانش فنی برای فرمولاتورها"
          description="مقالات تخصصی درباره مواد اولیه، ایمنی و فرمولاسیون."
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
