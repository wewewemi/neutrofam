"use client";

import { useEffect, useRef, useState } from "react";
import {
  Search,
  ShoppingBag,
  User,
  Phone,
  Mail,
  Truck,
  Menu,
  FileText,
  ChevronDown,
  Home,
  LayoutGrid,
  BookOpen,
  Info,
  HelpCircle,
  PackageSearch,
  FlaskConical,
} from "lucide-react";
import { Logo } from "@/components/shared/brand";
import { Link, navigate, isActivePath, useHashRoute } from "@/lib/router";
import { useCartCount, useHydrated, useAuth } from "@/lib/stores";
import { useUI } from "@/lib/stores/ui";
import { categories, brands } from "@/lib/data/reference";
import { products, searchProducts, getMinPrice } from "@/lib/data/products";
import { formatNumberFa, toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "@/components/shared/category-icon";

/* ------------------------------------------------------------------ */
/* Desktop mini search with live dropdown                              */
/* ------------------------------------------------------------------ */

function HeaderSearch() {
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const [recent, setRecent] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("nf-recent-searches");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const results = q.trim().length >= 2 ? searchProducts(q).slice(0, 6) : [];

  const saveRecent = (term: string) => {
    try {
      const next = [term, ...recent.filter((r) => r !== term)].slice(0, 6);
      localStorage.setItem("nf-recent-searches", JSON.stringify(next));
      setRecent(next);
    } catch {}
  };

  return (
    <div className="relative w-full max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) {
            saveRecent(q.trim());
            navigate(`/products?q=${encodeURIComponent(q.trim())}`);
            setFocused(false);
          }
        }}
        role="search"
      >
        <div className="relative">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4.5 text-navy-400 pointer-events-none" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 180)}
            placeholder="جستجوی محصول، فرمول شیمیایی یا شماره CAS…"
            className="w-full h-11 pr-11 pl-16 rounded-2xl border border-input bg-navy-50/60 text-sm text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 focus:bg-white transition-all"
            aria-label="جستجوی محصولات"
          />
          <kbd className="absolute left-3 top-1/2 -translate-y-1/2 hidden lg:flex items-center rounded-md border border-navy-100 bg-white px-1.5 py-0.5 text-[10px] text-navy-400 font-semibold" dir="ltr">
            Enter
          </kbd>
        </div>
      </form>

      {/* Live dropdown */}
      {(focused && (q.trim().length >= 2 || recent.length > 0)) && (
        <div className="absolute top-full inset-x-0 mt-2 rounded-2xl border border-border bg-white shadow-xl overflow-hidden z-[60] nice-scrollbar max-h-[420px] overflow-y-auto">
          {q.trim().length >= 2 ? (
            <>
              <div className="px-4 py-2.5 text-xs font-bold text-navy-400 border-b border-border/60">
                {results.length > 0
                  ? `${toFa(results.length)} نتیجه برای «${q}»`
                  : `نتیجه‌ای برای «${q}» یافت نشد`}
              </div>
              {results.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-navy-50 transition-colors group"
                  onClick={() => setQ("")}
                >
                  <img src={p.image} alt="" className="size-11 rounded-lg object-cover border border-border" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-navy-900 line-clamp-1 group-hover:text-brand-700">{p.name}</p>
                    <p className="text-[11px] text-navy-400" dir="ltr">{p.englishName}</p>
                  </div>
                  <span className="text-sm font-extrabold text-brand-700 whitespace-nowrap">
                    {formatNumberFa(getMinPrice(p))}
                  </span>
                </Link>
              ))}
              {results.length > 0 && (
                <Link
                  href={`/products?q=${encodeURIComponent(q.trim())}`}
                  className="block px-4 py-3 text-center text-sm font-bold text-brand-700 bg-brand-50/60 hover:bg-brand-50 transition-colors"
                  onClick={() => setQ("")}
                >
                  مشاهده همه نتایج
                </Link>
              )}
            </>
          ) : (
            recent.length > 0 && (
              <div className="p-3">
                <p className="text-xs font-bold text-navy-400 mb-2 px-1">جستجوهای اخیر</p>
                <div className="flex flex-wrap gap-1.5">
                  {recent.map((r) => (
                    <button
                      key={r}
                      onClick={() => setQ(r)}
                      className="text-xs rounded-full border border-border px-3 py-1.5 text-navy-600 hover:border-brand-400 hover:text-brand-700 transition-colors"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mega menu                                                           */
/* ------------------------------------------------------------------ */

function getMenuProducts(categoryId: string | null) {
  if (!categoryId) return products.filter((p) => p.isFeatured).slice(0, 3);

  return products
    .filter((product) => product.categoryId === categoryId)
    .sort((a, b) =>
      Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
      Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller))
    )
    .slice(0, 3);
}

function MegaMenu() {
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const featured = getMenuProducts(activeCategory);

  function closeMenu() {
    setOpen(false);
    setActiveCategory(null);
  }

  useEffect(() => {
    if (!open) return;

    function onOutsidePress(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) closeMenu();
    }

    document.addEventListener("pointerdown", onOutsidePress);
    return () => document.removeEventListener("pointerdown", onOutsidePress);
  }, [open]);

  return (
    <div
      ref={menuRef}
      className="relative h-full"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !event.currentTarget.querySelector(":focus-visible")) {
          closeMenu();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          triggerRef.current?.focus();
          closeMenu();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "h-full flex items-center gap-1 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors",
          open ? "text-brand-700 bg-brand-50" : "text-navy-700 hover:text-brand-700 hover:bg-navy-50"
        )}
        aria-expanded={open}
        aria-controls="products-menu"
      >
        <LayoutGrid className="size-4" />
        محصولات
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div id="products-menu" className="absolute top-full right-0 w-[min(720px,92vw)] pt-2 z-50">
          <div className="rounded-2xl bg-white border border-border shadow-2xl overflow-hidden">
            <div className="flex max-h-[calc(100dvh-216px)]">
              {/* Categories */}
              <div className="min-w-0 flex-1 overflow-y-auto overscroll-contain nice-scrollbar p-6">
                <div className="grid grid-cols-1 gap-y-1">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      onMouseEnter={() => setActiveCategory(cat.id)}
                      onFocus={() => setActiveCategory(cat.id)}
                    >
                      <Link
                        onClick={closeMenu}
                        href={`/products?category=${cat.id}`}
                        className={cn(
                          "flex items-center gap-3 rounded-xl p-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700",
                          activeCategory === cat.id ? "bg-brand-100 text-brand-800" : "text-navy-900"
                        )}
                      >
                        <span
                          className={cn(
                            "size-9 rounded-lg flex items-center justify-center transition-colors shrink-0",
                            activeCategory === cat.id ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-600"
                          )}
                        >
                          <CategoryIcon name={cat.icon} className="size-4.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold">
                            {cat.name}
                          </span>
                          <span className="block text-[11px] text-navy-600 truncate">{cat.description}</span>
                        </span>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              {/* Side column */}
              <div className="min-w-0 flex-1 overflow-y-auto overscroll-contain nice-scrollbar bg-navy-50/70 p-6 border-s border-border">
                <p className="text-xs font-bold text-navy-400 mb-3">محصولات منتخب</p>
                <div className="min-h-[179px] space-y-2.5">
                  {featured.length === 0 && (
                    <p className="text-xs text-navy-600">در این دسته هنوز محصولی ثبت نشده است.</p>
                  )}
                  {featured.map((p) => (
                    <Link key={p.id} onClick={closeMenu} href={`/product/${p.slug}`} className="flex items-center gap-3 group">
                      <img src={p.image} alt="" className="size-12 rounded-lg object-cover border border-border" />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-bold text-navy-900 line-clamp-1 group-hover:text-brand-700">
                          {p.name}
                        </span>
                        <span className="text-xs font-extrabold text-brand-700">
                          {formatNumberFa(getMinPrice(p))} تومان
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="mt-5 pt-4 border-t border-border">
                  <p className="text-xs font-bold text-navy-400 mb-2.5">برندهای معتبر</p>
                  <div className="flex flex-wrap gap-1.5" dir="ltr">
                    {brands.slice(0, 6).map((b) => (
                      <Link
                        key={b.id}
                        onClick={closeMenu}
                        href={`/products?brand=${b.id}`}
                        className="text-[11px] font-bold text-navy-600 bg-white border border-border rounded-full px-2.5 py-1 hover:border-brand-400 hover:text-brand-700 transition-colors"
                      >
                        {b.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-navy-900 px-6 py-3 text-xs text-navy-200">
              برای دیدن محصولات منتخب هر دسته، نشانگر را روی نام آن ببرید.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Count badge                                                         */
/* ------------------------------------------------------------------ */

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -top-1.5 -left-1.5 min-w-[18px] h-[18px] rounded-full bg-brand-600 text-white text-[10px] font-extrabold flex items-center justify-center px-1 shadow-sm">
      {toFa(count)}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Main header                                                         */
/* ------------------------------------------------------------------ */

const navLinks = [
  { href: "/", label: "خانه", icon: Home },
  { href: "/products", label: "محصولات", icon: Search, mega: true },
  { href: "/formulations", label: "فرمولاسازی", icon: FlaskConical },
  { href: "/categories", label: "دسته‌بندی‌ها", icon: LayoutGrid },
  { href: "/blog", label: "مجله نوتروفام", icon: BookOpen },
  { href: "/about", label: "درباره ما", icon: Info },
  { href: "/contact", label: "تماس با ما", icon: Phone },
  { href: "/faq", label: "سوالات متداول", icon: HelpCircle },
];

export function Header() {
  const cartCount = useCartCount();
  const hydrated = useHydrated();
  const user = useAuth((s) => (hydrated ? s.user : null));
  const setMobileMenuOpen = useUI((s) => s.setMobileMenuOpen);
  const openAuthModal = useUI((s) => s.openAuthModal);
  const route = useHashRoute();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-border transition-shadow",
        scrolled && "shadow-lg shadow-navy-900/5"
      )}
    >
      {/* Top bar */}
      <div className="bg-navy-900 text-navy-200 text-xs hidden md:block">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-9 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5" dir="ltr">
              <Phone className="size-3.5 text-brand-400" />
              ۰۲۱-۹۱۰۰۸۸۷۷
            </span>
            <span className="flex items-center gap-1.5" dir="ltr">
              <Mail className="size-3.5 text-brand-400" />
              sales@neutrofam.com
            </span>
            <span className="flex items-center gap-1.5 text-navy-300">
              <Truck className="size-3.5 text-brand-400" />
              ارسال به سراسر ایران
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/track-order" className="hover:text-white transition-colors flex items-center gap-1">
              <PackageSearch className="size-3.5" />
              پیگیری سفارش
            </Link>
            <Link href="/blog" className="hover:text-white transition-colors flex items-center gap-1">
              <FileText className="size-3.5" />
              مجله دانش فنی
            </Link>
            <span className="text-brand-300 font-bold">شیمی در پسِ نوآوری</span>
          </div>
        </div>
      </div>

      {/* Main bar + nav */}
      <div>
        {/* Main bar */}
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="h-16 md:h-[4.5rem] flex items-center gap-3 md:gap-6">
            {/* Mobile hamburger */}
            <button
              className="lg:hidden size-10 flex items-center justify-center rounded-xl text-navy-700 hover:bg-navy-50"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="باز کردن منو"
            >
              <Menu className="size-5.5" />
            </button>

            <Logo className="lg:hidden" size="sm" />
            <Logo size="md" className="hidden lg:inline-flex" />

            {/* Desktop search */}
            <div className="hidden md:flex flex-1 justify-center">
              <HeaderSearch />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 md:gap-2 mr-auto md:mr-0">
              <Link
                href="/formulations"
                className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-brand-700 lg:hidden"
              >
                <FlaskConical className="size-5" />
                فرمولاسازی
              </Link>

              {/* Account — logged in: profile link; logged out: responsive login modal */}
              {user ? (
                <Link
                  href="/account"
                  className="hidden md:flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl hover:bg-navy-50 transition-colors min-w-[52px]"
                  aria-label="حساب کاربری"
                >
                  <User className="size-5 text-navy-700" />
                  <span className="text-[10px] font-bold text-navy-600 mt-0.5">
                    {user.name.split(" ")[0] || "حساب من"}
                  </span>
                </Link>
              ) : (
                <button
                  onClick={() => openAuthModal()}
                  className="hidden md:flex flex-col items-center justify-center px-2.5 py-1.5 rounded-xl hover:bg-navy-50 transition-colors min-w-[52px]"
                  aria-label="ورود به حساب کاربری"
                >
                  <User className="size-5 text-navy-700" />
                  <span className="text-[10px] font-bold text-navy-600 mt-0.5">ورود</span>
                </button>
              )}

              {/* Cart */}
              <Link
                href="/cart"
                className="relative size-10 flex items-center justify-center rounded-xl text-navy-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                aria-label="سبد خرید"
              >
                <ShoppingBag className="size-5" />
                {hydrated && <CountBadge count={cartCount} />}
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop nav row */}
        <nav className="hidden lg:block border-t border-border/70 bg-white/80" aria-label="منوی اصلی">
          <div className="max-w-7xl mx-auto px-4 lg:px-6">
            <ul className="flex items-center gap-1 h-12">
              {navLinks.map((item) =>
                item.mega ? (
                  <li key={item.href} className="h-full">
                    <MegaMenu />
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-bold transition-colors",
                        isActivePath(route.path, item.href.split("?")[0])
                          ? "text-brand-700 bg-brand-50"
                          : "text-navy-600 hover:text-brand-700 hover:bg-navy-50"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>
        </nav>
      </div>
    </header>
  );
}
