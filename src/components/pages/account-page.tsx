"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  PackageSearch,
  MapPin,
  Heart,
  Settings,
  Plus,
  Trash2,
  Check,
  Package,
  ArrowLeft,
  ClipboardList,
} from "lucide-react";
import { useAuth, useHydrated, useWishlist } from "@/lib/stores";
import { navigate, Link, useHashRoute, isActivePath } from "@/lib/router";
import { formatDateTimeFa, formatNumberFa, orderStatusFlow, orderStatusLabels, normalizePhone, isValidIranPhone, isValidPostalCode, toEn } from "@/lib/format";
import { provinces } from "@/lib/data/reference";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";
import { getProductById } from "@/lib/data/products";
import type { Address } from "@/lib/types";

const tabs = [
  { id: "", label: "پیشخوان", icon: LayoutDashboard },
  { id: "orders", label: "سفارش‌های من", icon: PackageSearch },
  { id: "addresses", label: "آدرس‌ها", icon: MapPin },
  { id: "wishlist", label: "علاقه‌مندی‌ها", icon: Heart },
  { id: "settings", label: "تنظیمات", icon: Settings },
];

interface OrderLike {
  code: string;
  total: number;
  status: string;
  createdAt: string;
  items: { productName: string; packageLabel: string; qty: number }[];
}

/* Fetch customer orders by phone; null while loading */
function useCustomerOrders(phone: string | undefined): OrderLike[] | null {
  const [orders, setOrders] = useState<OrderLike[] | null>(null);
  useEffect(() => {
    if (!phone) return;
    let cancelled = false;
    fetch(`/api/orders?phone=${encodeURIComponent(phone)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setOrders(d.ok ? d.orders : []);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      });
    return () => {
      cancelled = true;
    };
  }, [phone]);
  return orders;
}

export function AccountPage() {
  const route = useHashRoute();
  const active = route.path.replace("/account", "").replace(/^\//, "");
  const hydrated = useHydrated();
  const user = useAuth((s) => (hydrated ? s.user : null));
  const addresses = useAuth((s) => s.addresses);
  const addAddress = useAuth((s) => s.addAddress);
  const removeAddress = useAuth((s) => s.removeAddress);
  const setDefaultAddress = useAuth((s) => s.setDefaultAddress);
  const updateUser = useAuth((s) => s.updateUser);
  const wishlistIds = useWishlist((s) => s.ids);

  const orders = useCustomerOrders(hydrated && user ? user.phone : undefined);
  const loadingOrders = orders === null;

  if (!hydrated || !user) {
    return <div className="max-w-7xl mx-auto px-4 py-8"><div className="skeleton-shimmer h-64 rounded-2xl" /></div>;
  }

  const wishlistProducts = wishlistIds
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      {/* Greeting */}
      <div className="rounded-3xl bg-brand-gradient text-white p-6 md:p-8 relative overflow-hidden mb-6">
        <div className="absolute inset-0 bg-molecular-dots-light opacity-40" aria-hidden />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="size-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-2xl font-extrabold">
              {user.name.charAt(0)}
            </span>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold">سلام، {user.name}</h1>
              <p className="text-navy-200 text-[13px] mt-1 flex items-center gap-2">
                <span dir="ltr">{toEn(user.phone).replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3").replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])}</span>
                <span className="size-1 rounded-full bg-navy-300" />
                {user.customerType === "wholesale" ? "مشتری صنعتی" : "خرید تکی"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/products"
              className="h-11 px-5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/15 text-white font-bold text-sm flex items-center gap-2 transition-colors"
            >
              <Package className="size-4" />
              فروشگاه
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto no-scrollbar gap-1.5 mb-6">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`/account${t.id ? `/${t.id}` : ""}`}
            className={cn(
              "flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold whitespace-nowrap transition-colors border",
              isActivePath(active, t.id) || (!active && !t.id)
                ? "bg-navy-900 text-white border-navy-900"
                : "bg-white text-navy-600 border-border hover:border-brand-400"
            )}
          >
            <t.icon className="size-4" />
            {t.label}
          </Link>
        ))}
      </div>

      {/* Tab content */}
      {(!active || active === "") && <OverviewTab orders={orders ?? []} />}
      {active === "orders" && <OrdersTab orders={orders ?? []} loading={loadingOrders} />}
      {active === "addresses" && (
        <AddressesTab
          addresses={addresses}
          onAdd={(a) => {
            addAddress(a);
          }}
          onRemove={(id) => {
            removeAddress(id);
          }}
          onSetDefault={(id) => setDefaultAddress(id)}
        />
      )}
      {active === "wishlist" && <WishlistTab products={wishlistProducts} />}
      {active === "settings" && (
        <SettingsTab
          user={user}
          onSave={(patch) => {
            updateUser(patch);
          }}
        />
      )}
    </div>
  );
}

/* ---------------- Overview ---------------- */
function OverviewTab({ orders }: { orders: OrderLike[] }) {
  const stats = [
    { label: "سفارش‌ها", value: orders.length, icon: ClipboardList, href: "/account/orders" },
    { label: "علاقه‌مندی‌ها", value: useWishlist.getState().ids.length, icon: Heart, href: "/account/wishlist" },
    { label: "آدرس‌های ذخیره", value: useAuth.getState().addresses.length, icon: MapPin, href: "/account/addresses" },
  ];
  return (
    <div className="grid lg:grid-cols-3 gap-5">
      {/* Stats */}
      <div className="lg:col-span-1 space-y-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="flex items-center justify-between rounded-2xl border border-border bg-white card-shadow p-5 hover:border-brand-400 transition-colors group"
          >
            <span className="flex items-center gap-3">
              <span className="size-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <s.icon className="size-5" />
              </span>
              <span className="font-bold text-navy-800 text-sm">{s.label}</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="text-xl font-extrabold text-navy-900">{formatNumberFa(s.value)}</span>
              <ArrowLeft className="size-4 text-navy-300 group-hover:text-brand-600 transition-colors" />
            </span>
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <div className="lg:col-span-2 rounded-2xl border border-border bg-white card-shadow p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-extrabold text-navy-900">آخرین سفارش‌ها</h2>
          <Link href="/account/orders" className="text-[13px] font-bold text-brand-700 hover:text-brand-600">
            مشاهده همه ←
          </Link>
        </div>
        {orders.length === 0 ? (
          <EmptyState
            className="py-10"
            title="هنوز سفارشی ثبت نکرده‌اید"
            description="اولین سفارش خود را از فروشگاه ثبت کنید."
            icon={<PackageSearch className="size-8" />}
          />
        ) : (
          <ul className="space-y-3">
            {orders.slice(0, 4).map((o) => (
              <li key={o.code} className="flex items-center justify-between rounded-xl border border-border p-3.5">
                <div>
                  <p className="text-sm font-extrabold text-navy-900" dir="ltr">{o.code}</p>
                  <p className="text-[11px] text-navy-400 mt-0.5">{formatDateTimeFa(o.createdAt)}</p>
                </div>
                <div className="text-left">
                  <p className="text-[13px] font-extrabold text-navy-900">{formatNumberFa(o.total)} تومان</p>
                  <p className="text-[11px] font-bold text-brand-700 mt-0.5">{orderStatusLabels[o.status]}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ---------------- Orders ---------------- */
function OrdersTab({ orders, loading }: { orders: OrderLike[]; loading: boolean }) {
  if (loading) return <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="skeleton-shimmer h-24 rounded-2xl" />)}</div>;
  if (orders.length === 0) {
    return (
      <EmptyState
        title="سفارشی یافت نشد"
        description="پس از ثبت اولین سفارش، اینجا لیست می‌شود."
        icon={<PackageSearch className="size-9" />}
        action={
          <Link href="/products" className="h-11 px-6 rounded-xl bg-brand-600 text-white font-bold text-sm flex items-center gap-2">
            رفتن به فروشگاه
            <ArrowLeft className="size-4" />
          </Link>
        }
      />
    );
  }
  return (
    <div className="space-y-4">
      {orders.map((o) => {
        const idx = orderStatusFlow.indexOf(o.status as (typeof orderStatusFlow)[number]);
        return (
          <div key={o.code} className="rounded-2xl border border-border bg-white card-shadow overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-border bg-navy-50/50">
              <div className="flex items-center gap-3">
                <span className="size-9 rounded-lg bg-navy-900 text-brand-300 flex items-center justify-center">
                  <PackageSearch className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-navy-900" dir="ltr">{o.code}</p>
                  <p className="text-[11px] text-navy-400">{formatDateTimeFa(o.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-[12px] font-bold px-3 py-1.5">
                  {orderStatusLabels[o.status]}
                </span>
                <span className="text-sm font-extrabold text-navy-900">{formatNumberFa(o.total)} تومان</span>
              </div>
            </div>
            <ul className="px-5 py-3 space-y-1.5">
              {o.items?.slice(0, 3).map((it, i) => (
                <li key={i} className="text-[12.5px] text-navy-600">
                  {it.productName} — {it.packageLabel} × {formatNumberFa(it.qty)}
                </li>
              ))}
              {(o.items?.length ?? 0) > 3 && (
                <li className="text-[12px] text-navy-400 font-bold">
                  و {(o.items.length - 3).toLocaleString("fa-IR")} قلم دیگر…
                </li>
              )}
            </ul>
            <div className="px-5 py-3 border-t border-border flex items-center justify-between">
              <div className="h-1.5 rounded-full bg-navy-100 flex-1 mr-4 max-w-[220px] overflow-hidden">
                <div
                  className="h-full bg-brand-600 rounded-full"
                  style={{ width: `${Math.max(0, (idx / 3) * 100)}%` }}
                />
              </div>
              <Link href="/track-order" className="text-[13px] font-bold text-brand-700 hover:text-brand-600">
                پیگیری ←
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Addresses ---------------- */
function AddressesTab({
  addresses,
  onAdd,
  onRemove,
  onSetDefault,
}: {
  addresses: Address[];
  onAdd: (a: Address) => void;
  onRemove: (id: string) => void;
  onSetDefault: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    receiverName: "",
    phone: "",
    province: "",
    city: "",
    postalCode: "",
    fullAddress: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "عنوان آدرس الزامی است";
    if (!form.receiverName.trim()) errs.receiverName = "نام گیرنده الزامی است";
    if (!isValidIranPhone(form.phone)) errs.phone = "شماره موبایل معتبر نیست";
    if (!form.province) errs.province = "استان الزامی است";
    if (!form.city.trim()) errs.city = "شهر الزامی است";
    if (!form.fullAddress.trim()) errs.fullAddress = "آدرس کامل الزامی است";
    if (form.postalCode && !isValidPostalCode(form.postalCode)) errs.postalCode = "کد پستی باید ۱۰ رقم باشد";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onAdd({
      id: `addr-${Date.now()}`,
      ...form,
      postalCode: form.postalCode ? toEn(form.postalCode) : "",
      phone: normalizePhone(form.phone),
      isDefault: addresses.length === 0,
    });
    setForm({ title: "", receiverName: "", phone: "", province: "", city: "", postalCode: "", fullAddress: "" });
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-extrabold text-navy-900">آدرس‌های ذخیره‌شده</h2>
        <button
          onClick={() => setOpen((v) => !v)}
          className="h-11 px-4 rounded-xl bg-navy-900 text-white text-sm font-bold flex items-center gap-2 hover:bg-navy-800 transition-colors"
        >
          {open ? "انصراف" : <><Plus className="size-4" /> افزودن آدرس</>}
        </button>
      </div>

      {open && (
        <div className="rounded-2xl border border-brand-300 bg-brand-50/40 p-5 grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">عنوان آدرس *</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className={cn("w-full h-11 rounded-xl border px-3.5 text-sm bg-white", errors.title ? "border-rose-400" : "border-input")}
              placeholder="مثال: انبار کارخانه"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">نام گیرنده *</label>
            <input
              value={form.receiverName}
              onChange={(e) => setForm((f) => ({ ...f, receiverName: e.target.value }))}
              className={cn("w-full h-11 rounded-xl border px-3.5 text-sm bg-white", errors.receiverName ? "border-rose-400" : "border-input")}
            />
          </div>
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">موبایل *</label>
            <input
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              dir="ltr"
              className={cn("w-full h-11 rounded-xl border px-3.5 text-sm text-left bg-white", errors.phone ? "border-rose-400" : "border-input")}
              placeholder="09xxxxxxxxx"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-navy-600 mb-1.5 block">استان *</label>
              <select
                value={form.province}
                onChange={(e) => setForm((f) => ({ ...f, province: e.target.value }))}
                className={cn("w-full h-11 rounded-xl border px-2 text-sm bg-white cursor-pointer", errors.province ? "border-rose-400" : "border-input")}
              >
                <option value="">انتخاب…</option>
                {provinces.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-navy-600 mb-1.5 block">شهر *</label>
              <input
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                className={cn("w-full h-11 rounded-xl border px-3.5 text-sm bg-white", errors.city ? "border-rose-400" : "border-input")}
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">کد پستی</label>
            <input
              value={form.postalCode}
              onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
              dir="ltr"
              className={cn("w-full h-11 rounded-xl border px-3.5 text-sm text-left bg-white", errors.postalCode ? "border-rose-400" : "border-input")}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">آدرس کامل *</label>
            <textarea
              value={form.fullAddress}
              onChange={(e) => setForm((f) => ({ ...f, fullAddress: e.target.value }))}
              rows={2}
              className={cn("w-full rounded-xl border px-3.5 py-2.5 text-sm bg-white resize-none", errors.fullAddress ? "border-rose-400" : "border-input")}
            />
          </div>
          <div className="sm:col-span-2">
            <button
              onClick={submit}
              className="h-11 px-6 rounded-xl bg-brand-600 text-white text-sm font-bold flex items-center gap-2 hover:bg-brand-700 transition-colors"
            >
              <Check className="size-4" />
              ذخیره آدرس
            </button>
          </div>
        </div>
      )}

      {addresses.length === 0 && !open ? (
        <EmptyState title="آدرسی ذخیره نشده" description="برای ارسال سریع‌تر سفارش‌ها، آدرس‌های پرکاربرد را ذخیره کنید." icon={<MapPin className="size-8" />} />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {addresses.map((a) => (
            <div key={a.id} className={cn("rounded-2xl border bg-white card-shadow p-5", a.isDefault ? "border-brand-500" : "border-border")}>
              <div className="flex items-center justify-between mb-3">
                <p className="font-bold text-navy-900 text-sm">{a.title}</p>
                <div className="flex items-center gap-1">
                  {!a.isDefault && (
                    <button
                      onClick={() => onSetDefault(a.id)}
                      className="text-[11px] font-bold text-brand-700 hover:underline"
                    >
                      پیش‌فرض
                    </button>
                  )}
                  {a.isDefault && (
                    <span className="rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-[10px] font-bold px-2 py-0.5">
                      پیش‌فرض
                    </span>
                  )}
                  <button
                    onClick={() => onRemove(a.id)}
                    className="size-8 rounded-lg text-navy-300 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center"
                    aria-label="حذف آدرس"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <p className="text-[13px] text-navy-600 leading-7">
                {a.province}، {a.city}، {a.fullAddress}
              </p>
              <div className="flex items-center gap-4 mt-3 text-[12px] text-navy-400">
                <span>گیرنده: {a.receiverName}</span>
                <span dir="ltr">{a.phone}</span>
              </div>
              {a.postalCode && <p className="text-[12px] text-navy-400 mt-1" dir="ltr">کد پستی: {a.postalCode}</p>}
            </div>
          ))}
        </div>
      )}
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

/* ---------------- Settings ---------------- */
function SettingsTab({
  user,
  onSave,
}: {
  user: NonNullable<ReturnType<typeof useAuth.getState>["user"]>;
  onSave: (patch: { name: string; email?: string; companyName?: string }) => void;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email ?? "");
  const [companyName, setCompanyName] = useState(user.companyName ?? "");

  return (
    <div className="max-w-2xl">
      <h2 className="font-extrabold text-navy-900 mb-5">تنظیمات حساب</h2>
      <div className="rounded-2xl border border-border bg-white card-shadow p-5 space-y-4">
        <div>
          <label className="text-xs font-bold text-navy-600 mb-1.5 block">نام و نام خانوادگی</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 rounded-xl border border-input px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">ایمیل</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
              className="w-full h-11 rounded-xl border border-input px-3.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">نام شرکت / کارخانه</label>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full h-11 rounded-xl border border-input px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>
        </div>
        <div className="rounded-xl bg-navy-50 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[12px] font-bold text-navy-700">شماره موبایل</p>
            <p className="text-sm font-extrabold text-navy-900 mt-0.5" dir="ltr">{user.phone}</p>
          </div>
          <span className="text-[11px] text-navy-400">غیرقابل تغییر</span>
        </div>
        <button
          onClick={() => onSave({ name: name.trim(), email: email.trim() || undefined, companyName: companyName.trim() || undefined })}
          className="h-11 px-6 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors"
        >
          ذخیره تغییرات
        </button>
      </div>

      <div className="mt-6 rounded-2xl border border-rose-100 bg-rose-50/50 p-5">
        <p className="text-sm font-bold text-rose-900 mb-1">خروج از حساب</p>
        <p className="text-[12px] text-rose-700/80 mb-3">
          با خروج، سبد خرید پنهان می‌شود و با ورود دوباره به همین حساب در این مرورگر برمی‌گردد.
        </p>
        <button
          onClick={() => {
            navigate("/");
            useAuth.getState().logout();
          }}
          className="flex h-11 items-center gap-2 rounded-xl border border-rose-200 px-5 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-50"
        >
          <LogOut className="size-4.5" />
          خروج از حساب
        </button>
      </div>
    </div>
  );
}
