"use client";

import { useState } from "react";
import { MapPin, Check, ArrowRight } from "lucide-react";
import { useAuth, useHydrated } from "@/lib/stores";
import { navigate, goBack } from "@/lib/router";
import { normalizePhone, isValidIranPhone, isValidPostalCode, toEn } from "@/lib/format";
import { provinces } from "@/lib/data/reference";
import { Breadcrumbs } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Add-address page — opened from checkout ("افزودن آدرس جدید") or     */
/* from the account addresses tab. Saves into the persisted addresses  */
/* store and returns to the caller (default: account addresses list).  */
/* ------------------------------------------------------------------ */

interface AddressForm {
  title: string;
  receiverName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  fullAddress: string;
}

const emptyForm: AddressForm = {
  title: "",
  receiverName: "",
  phone: "",
  province: "",
  city: "",
  postalCode: "",
  fullAddress: "",
};

export function AddressFormPage() {
  const hydrated = useHydrated();
  const user = useAuth((s) => (hydrated ? s.user : null));
  const addresses = useAuth((s) => s.addresses);
  const addAddress = useAuth((s) => s.addAddress);

  /* ?redirect= keeps the caller in the loop (checkout returns here after
     saving); only same-app hash paths are accepted */
  const rawRedirect = typeof window !== "undefined"
    ? new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("redirect")
    : null;
  const redirectTo =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/account/addresses";

  const [form, setForm] = useState<AddressForm>(() => ({
    ...emptyForm,
    title: "آدرس محل کار",
    receiverName: user?.name ?? "",
    phone: user?.phone ?? "",
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof AddressForm, string>>>({});

  const set = <K extends keyof AddressForm>(key: K, value: AddressForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = () => {
    const errs: Partial<Record<keyof AddressForm, string>> = {};
    if (!form.title.trim()) errs.title = "عنوان آدرس الزامی است";
    if (!form.receiverName.trim()) errs.receiverName = "نام گیرنده الزامی است";
    if (!isValidIranPhone(form.phone)) errs.phone = "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)";
    if (!form.province) errs.province = "استان را انتخاب کنید";
    if (!form.city.trim()) errs.city = "شهر را وارد کنید";
    if (!form.fullAddress.trim()) errs.fullAddress = "آدرس کامل الزامی است";
    if (form.postalCode && !isValidPostalCode(form.postalCode)) errs.postalCode = "کد پستی باید ۱۰ رقم باشد";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const id = `addr-${Date.now()}`;
    addAddress({
      id,
      title: form.title.trim(),
      receiverName: form.receiverName.trim(),
      phone: normalizePhone(form.phone),
      province: form.province,
      city: form.city.trim(),
      postalCode: form.postalCode ? toEn(form.postalCode).replace(/\D/g, "") : "",
      fullAddress: form.fullAddress.trim(),
      isDefault: addresses.length === 0,
    });

    /* hand the freshly added address back to the caller: checkout reads
       ?select= and pre-selects it */
    const glue = redirectTo.includes("?") ? "&" : "?";
    navigate(`${redirectTo}${glue}select=${encodeURIComponent(id)}`);
  };

  if (!hydrated) {
    return <div className="max-w-7xl mx-auto px-4 py-8"><div className="skeleton-shimmer h-64 rounded-2xl" /></div>;
  }

  const inputCls = (key: keyof AddressForm) =>
    cn(
      "w-full h-11 rounded-xl border px-3.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all",
      errors[key] ? "border-rose-400" : "border-input"
    );

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <Breadcrumbs
        items={[
          { label: "خانه", href: "/" },
          redirectTo === "/checkout" ? { label: "تسویه حساب", href: "/checkout" } : { label: "آدرس‌های من", href: "/account/addresses" },
          { label: "افزودن آدرس جدید" },
        ]}
      />
      <div className="flex items-center justify-between gap-3 mb-5">
        <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 flex items-center gap-2">
          <MapPin className="size-5 text-brand-600" />
          افزودن آدرس جدید
        </h1>
        <button
          onClick={() => goBack()}
          className="flex h-10 items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 text-[12px] font-bold text-navy-600 transition-colors hover:border-navy-300"
        >
          <ArrowRight className="size-3.5" />
          بازگشت
        </button>
      </div>
      <p className="text-[12.5px] text-navy-500 leading-6 -mt-3 mb-5">
        آدرس ذخیره‌شده در مرحله تسویه حساب به‌صورت یک انتخاب آماده نمایش داده می‌شود و لازم نیست هر بار تایپ شود.
      </p>

      <div className="rounded-2xl border border-border bg-white card-shadow p-5 md:p-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">
              عنوان آدرس <span className="text-rose-500">*</span>
            </label>
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              className={inputCls("title")}
              placeholder="مثال: انبار کارخانه، دفتر مرکزی…"
            />
            {errors.title && <p className="text-[11px] text-rose-600 mt-1">{errors.title}</p>}
          </div>
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">
              نام گیرنده <span className="text-rose-500">*</span>
            </label>
            <input
              value={form.receiverName}
              onChange={(e) => set("receiverName", e.target.value)}
              className={inputCls("receiverName")}
              placeholder="مثال: علی محمدی"
            />
            {errors.receiverName && <p className="text-[11px] text-rose-600 mt-1">{errors.receiverName}</p>}
          </div>
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">
              شماره موبایل گیرنده <span className="text-rose-500">*</span>
            </label>
            <input
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              inputMode="tel"
              dir="ltr"
              className={cn(inputCls("phone"), "text-left")}
              placeholder="09xxxxxxxxx"
            />
            {errors.phone && <p className="text-[11px] text-rose-600 mt-1">{errors.phone}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-navy-600 mb-1.5 block">
                استان <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.province}
                onChange={(e) => set("province", e.target.value)}
                className={cn(inputCls("province"), "cursor-pointer appearance-none px-2")}
              >
                <option value="">انتخاب استان…</option>
                {provinces.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {errors.province && <p className="text-[11px] text-rose-600 mt-1">{errors.province}</p>}
            </div>
            <div>
              <label className="text-xs font-bold text-navy-600 mb-1.5 block">
                شهر <span className="text-rose-500">*</span>
              </label>
              <input
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                className={inputCls("city")}
                placeholder="مثال: تهران"
              />
              {errors.city && <p className="text-[11px] text-rose-600 mt-1">{errors.city}</p>}
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">کد پستی</label>
            <input
              value={form.postalCode}
              onChange={(e) => set("postalCode", e.target.value)}
              inputMode="numeric"
              dir="ltr"
              className={cn(inputCls("postalCode"), "text-left")}
              placeholder="1234567890"
            />
            {errors.postalCode && <p className="text-[11px] text-rose-600 mt-1">{errors.postalCode}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">
              آدرس کامل <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={form.fullAddress}
              onChange={(e) => set("fullAddress", e.target.value)}
              rows={2}
              className={cn(
                "w-full rounded-xl border px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40 resize-none",
                errors.fullAddress ? "border-rose-400" : "border-input"
              )}
              placeholder="خیابان، کوچه، پلاک، واحد…"
            />
            {errors.fullAddress && <p className="text-[11px] text-rose-600 mt-1">{errors.fullAddress}</p>}
          </div>
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <button
              onClick={submit}
              className="h-11 px-6 rounded-xl bg-brand-600 text-white text-sm font-bold flex items-center gap-2 hover:bg-brand-700 transition-colors"
            >
              <Check className="size-4" />
              ذخیره آدرس
            </button>
            <button
              onClick={() => navigate(redirectTo)}
              className="h-11 px-5 rounded-xl border border-border text-navy-600 text-sm font-bold hover:border-navy-400 transition-colors"
            >
              انصراف
            </button>
          </div>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-navy-400 mt-4">
        <MapPin className="size-3.5 shrink-0 text-brand-600" />
        پس از ذخیره، این آدرس در فهرست «آدرس‌های من» هم قابل مدیریت است.
      </p>
    </div>
  );
}
