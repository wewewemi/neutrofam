"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  PackageSearch,
  MapPin,
  Heart,
  Building2,
  Check,
  Mail,
  Smartphone,
  ArrowLeft,
  ChevronLeft,
  ShoppingCart,
  Store,
  UserRound,
} from "lucide-react";
import { useAuth, useCartCount, useHydrated, useWishlist } from "@/lib/stores";
import { navigate, Link, useHashRoute } from "@/lib/router";
import { formatNumberFa, toEn, toFa } from "@/lib/format";
import { AddressSection } from "@/components/shared/address-section";
import { OrdersTab, useCustomerOrders } from "@/components/pages/account-orders";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";
import { getProductById } from "@/lib/data/products";

const tabs = [
  { id: "", label: "پیشخوان", icon: LayoutDashboard },
  { id: "orders", label: "سفارش‌های من", shortLabel: "سفارش‌ها", icon: PackageSearch },
  { id: "addresses", label: "آدرس‌ها", icon: MapPin },
  { id: "wishlist", label: "علاقه‌مندی‌ها", shortLabel: "علاقه‌مندی", icon: Heart },
  { id: "settings", label: "حساب کاربری", icon: UserRound },
];

export function AccountPage() {
  const route = useHashRoute();
  const active = route.path.replace("/account", "").replace(/^\//, "");
  const hydrated = useHydrated();
  const user = useAuth((s) => (hydrated ? s.user : null));
  const updateUser = useAuth((s) => s.updateUser);
  const wishlistIds = useWishlist((s) => s.ids);

  const requestedPage = Number(route.query.get("page"));
  const page = active === "orders" && Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const history = useCustomerOrders(user?.phone, page);

  if (!hydrated || !user) {
    return <div className="max-w-7xl mx-auto px-4 py-8"><div className="skeleton-shimmer h-64 rounded-2xl" /></div>;
  }

  const wishlistProducts = wishlistIds
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="mx-auto grid max-w-7xl gap-5 px-3 py-5 sm:px-5 lg:grid-cols-[252px_minmax(0,1fr)] lg:gap-7 lg:px-6 lg:py-8">
      <aside className="self-start rounded-2xl border border-border bg-white card-shadow lg:sticky lg:top-44">
        <div className="flex items-center gap-3 border-b border-border p-4 lg:flex-col lg:py-7 lg:text-center">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-100 text-xl font-black text-brand-800 ring-4 ring-brand-50 lg:size-16 lg:text-3xl">
            {user.name.trim().charAt(0) || <UserRound className="size-6" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="break-words font-extrabold text-navy-900">{user.name || "حساب کاربری"}</p>
            <bdi dir="ltr" className="mt-1 block text-right lg:text-center text-xs font-medium text-navy-600">
              {toFa(toEn(user.phone).replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3"))}
            </bdi>
          </div>
          <span className="shrink-0 rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-bold text-navy-700">
            {user.customerType === "wholesale" ? "مشتری صنعتی" : "خرید تکی"}
          </span>
        </div>
        <nav aria-label="حساب کاربری" className="grid grid-cols-5 gap-0.5 p-1.5 sm:p-3 lg:grid-cols-1 lg:gap-2">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              href={tab.id ? `/account/${tab.id}` : "/account"}
              ariaLabel={tab.label}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1.5 rounded-xl text-[10px] font-bold transition-colors max-[350px]:text-[9px] sm:text-xs lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-sm",
                active === tab.id ? "bg-brand-700 text-white" : "text-navy-600 hover:bg-brand-50 hover:text-brand-800"
              )}
            >
              <tab.icon className="size-5" aria-hidden />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="whitespace-nowrap sm:hidden">{tab.shortLabel ?? tab.label}</span>
              {active === tab.id && <ChevronLeft className="ms-auto hidden size-4 lg:block" aria-hidden />}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        {!active && <OverviewTab history={history} wishlistCount={wishlistProducts.length} />}
        {active === "orders" && <OrdersTab history={history} page={page} />}
        {active === "addresses" && <AddressSection />}
        {active === "wishlist" && <WishlistTab products={wishlistProducts} />}
        {active === "settings" && <ProfileTab key={user.id} user={user} onSave={updateUser} />}
      </div>
    </div>
  );
}

function OverviewTab({ history, wishlistCount }: {
  history: ReturnType<typeof useCustomerOrders>;
  wishlistCount: number;
}) {
  const { result, error } = history;
  const cartCount = useCartCount();
  const addresses = useAuth((state) => state.addresses);
  const primaryAddress = addresses.find((address) => address.isDefault) ?? addresses[0];
  const shortcuts = [
    {
      label: "سفارش‌های من",
      summary: result ? `${formatNumberFa(result.totalCount)} سفارش` : error ? "مشاهده سفارش‌ها" : "در حال دریافت…",
      icon: PackageSearch,
      href: "/account/orders",
    },
    {
      label: "سبد خرید",
      summary: cartCount ? `${formatNumberFa(cartCount)} قلم در سبد` : "سبد خالی است",
      icon: ShoppingCart,
      href: "/cart",
    },
    {
      label: "آدرس‌ها",
      summary: primaryAddress ? `${primaryAddress.title}، ${primaryAddress.city}` : "افزودن آدرس",
      icon: MapPin,
      href: "/account/addresses",
    },
    {
      label: "علاقه‌مندی‌ها",
      summary: wishlistCount ? `${formatNumberFa(wishlistCount)} محصول` : "لیست خالی است",
      icon: Heart,
      href: "/account/wishlist",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between px-1">
        <h1 className="text-xl font-black text-navy-900 md:text-2xl">پیشخوان</h1>
        <Link href="/products" className="flex min-h-10 items-center gap-2 text-sm font-bold text-brand-700 hover:text-brand-900">
          <Store className="size-5" aria-hidden />
          فروشگاه
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        {shortcuts.map(({ label, summary, icon: Icon, href }) => (
          <Link
            key={href}
            href={href}
            className="group flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-white p-3.5 transition-colors hover:border-brand-400 sm:gap-6 sm:p-6"
          >
            <span className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700 sm:size-12">
                <Icon className="size-5 sm:size-6" aria-hidden />
              </span>
              <ChevronLeft className="size-5 text-navy-400 group-hover:text-brand-700" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold text-navy-900 sm:text-base">{label}</span>
              <span className="mt-1 block truncate text-xs text-navy-600 sm:text-sm">{summary}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Wishlist ---------------- */
function WishlistTab({ products }: { products: NonNullable<ReturnType<typeof getProductById>>[] }) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="لیست علاقه‌مندی‌ها خالی است"
        description="محصولات مورد علاقه خود را با آیکون قلب ذخیره کنید."
        icon={<Heart className="size-9" />}
        action={
          <Link href="/products" className="h-11 px-6 rounded-xl bg-brand-600 text-white font-bold text-sm flex items-center gap-2">
            مشاهده محصولات
            <ArrowLeft className="size-4" />
          </Link>
        }
      />
    );
  }
  return (
    <div>
      <h2 className="font-extrabold text-navy-900 mb-5">
        علاقه‌مندی‌ها ({formatNumberFa(products.length)} محصول)
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}

function ProfileTab({
  user,
  onSave,
}: {
  user: NonNullable<ReturnType<typeof useAuth.getState>["user"]>;
  onSave: (patch: { name: string; email?: string; companyName?: string }) => void;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email ?? "");
  const [companyName, setCompanyName] = useState(user.companyName ?? "");
  const [saved, setSaved] = useState(false);
  const inputStyle = "h-12 w-full rounded-xl border border-input bg-white ps-11 pe-3 text-sm text-navy-900 outline-none transition-colors focus:border-brand-600 focus:ring-2 focus:ring-brand-100";

  return (
    <section className="space-y-5">
      <h1 className="text-xl font-black text-navy-900 md:text-2xl">حساب کاربری</h1>
      <form
        className="overflow-hidden rounded-2xl border border-border bg-white"
        onChange={() => setSaved(false)}
        onSubmit={(event) => {
          event.preventDefault();
          onSave({ name: name.trim(), email: email.trim() || undefined, companyName: companyName.trim() || undefined });
          setSaved(true);
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-brand-50/60 px-4 py-4 sm:px-7">
          <h2 className="flex items-center gap-2 font-extrabold text-navy-900">
            <UserRound className="size-5 text-brand-700" aria-hidden />
            اطلاعات شخصی
          </h2>
        </div>

        <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-7">
          <label className="min-w-0">
            <span className="mb-2 block text-sm font-bold text-navy-800">نام و نام خانوادگی</span>
            <span className="relative block">
              <UserRound className="absolute start-4 top-4 size-4 text-navy-500" aria-hidden />
              <input
                required
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputStyle}
              />
            </span>
          </label>
          <label className="min-w-0">
            <span className="mb-2 block text-sm font-bold text-navy-800">شماره تماس</span>
            <span className="relative block">
              <Smartphone className="absolute right-4 top-4 size-4 text-navy-500" aria-hidden />
              <input
                type="tel"
                dir="ltr"
                readOnly
                value={toFa(user.phone)}
                className="h-12 w-full rounded-xl border border-border bg-navy-50 pl-3 pr-11 text-right text-sm font-bold text-navy-900"
              />
            </span>
          </label>
          <label className="min-w-0">
            <span className="mb-2 block text-sm font-bold text-navy-800">ایمیل</span>
            <span className="relative block">
              <Mail className="absolute left-4 top-4 size-4 text-navy-500" aria-hidden />
              <input
                type="email"
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputStyle}
              />
            </span>
          </label>
          <label className="min-w-0">
            <span className="mb-2 block text-sm font-bold text-navy-800">نام شرکت یا کارخانه</span>
            <span className="relative block">
              <Building2 className="absolute start-4 top-4 size-4 text-navy-500" aria-hidden />
              <input
                autoComplete="organization"
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                className={inputStyle}
              />
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border px-4 py-4 sm:px-7">
          <button
            type="submit"
            disabled={!name.trim()}
            className="h-11 rounded-xl bg-brand-700 px-6 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-50"
          >
            ذخیره تغییرات
          </button>
          <span role="status" className="flex items-center gap-1 text-xs font-bold text-brand-800">
            {saved && <><Check className="size-4" aria-hidden /> تغییرات ذخیره شد</>}
          </span>
        </div>
      </form>

      <div className="flex justify-end px-1">
        <button
          type="button"
          onClick={() => {
            navigate("/");
            useAuth.getState().logout();
          }}
          className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold text-rose-700 hover:bg-rose-50"
        >
          <LogOut className="size-4" aria-hidden />
          خروج از حساب
        </button>
      </div>
    </section>
  );
}
