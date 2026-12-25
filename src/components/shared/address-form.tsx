"use client";

import { useState } from "react";
import { Check, MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/lib/stores";
import { normalizePhone, isValidIranPhone, isValidPostalCode, toEn } from "@/lib/format";
import { provinces } from "@/lib/data/reference";
import { cn } from "@/lib/utils";
import { AddressMapPicker, type MapPickResult } from "@/components/shared/address-map-picker";
import type { Address } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Shared add-address form: title, receiver phone, province / city,    */
/* postal code and full address.                                       */
/*                                                                     */
/* The receiver NAME is intentionally NOT collected anymore — it falls */
/* back to the logged-in account name.                                 */
/*                                                                     */
/* The address can be entered BOTH ways, in any combination:           */
/*   - manually, by typing into the fields;                            */
/*   - by picking the spot on the map — province, city, postal code    */
/*     and the full-address field fill themselves (and stay editable). */
/*                                                                     */
/* Two hosts render this card:                                        */
/*   - the standalone /address/new page (AddressFormPage), which       */
/*     navigates back to ?redirect= after saving;                     */
/*   - the checkout add-address modal, which stays on /checkout and    */
/*     pre-selects the freshly saved address.                          */
/* ------------------------------------------------------------------ */

interface AddressFormValues {
  title: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  fullAddress: string;
}

export function AddressFormCard({
  onSaved,
  onCancel,
  submitLabel = "ذخیره آدرس",
}: {
  /** called with the freshly stored address; the parent decides what to
      do next (close the modal / navigate back with ?select=) */
  onSaved: (address: Address) => void;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const user = useAuth((s) => s.user);
  const addresses = useAuth((s) => s.addresses);
  const addAddress = useAuth((s) => s.addAddress);

  const [form, setForm] = useState<AddressFormValues>(() => ({
    title: "آدرس محل کار",
    phone: user?.phone ?? "",
    province: "",
    city: "",
    postalCode: "",
    fullAddress: "",
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof AddressFormValues, string>>>({});

  /* the optional map panel stays closed until the user asks for it */
  const [mapOpen, setMapOpen] = useState(false);

  const set = <K extends keyof AddressFormValues>(key: K, value: AddressFormValues[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  /* a spot picked on the map fills the matching fields — anything the
     geocoder did not return (or, for province, a name outside the known
     list) keeps its current value, and every field stays editable */
  const applyMapPick = (result: MapPickResult) => {
    setForm((f) => ({
      ...f,
      province: result.province && provinces.includes(result.province) ? result.province : f.province,
      city: result.city ?? f.city,
      postalCode: result.postalCode ?? f.postalCode,
      fullAddress: result.fullAddress ?? f.fullAddress,
    }));
    setErrors((e) => ({
      ...e,
      province: undefined,
      city: undefined,
      postalCode: undefined,
      fullAddress: undefined,
    }));
  };

  const submit = () => {
    const errs: Partial<Record<keyof AddressFormValues, string>> = {};
    if (!form.title.trim()) errs.title = "عنوان آدرس الزامی است";
    if (!isValidIranPhone(form.phone)) errs.phone = "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)";
    if (!form.province) errs.province = "استان را انتخاب کنید";
    if (!form.city.trim()) errs.city = "شهر را وارد کنید";
    if (!form.fullAddress.trim()) errs.fullAddress = "آدرس کامل الزامی است";
    if (form.postalCode && !isValidPostalCode(form.postalCode)) errs.postalCode = "کد پستی باید ۱۰ رقم باشد";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const address: Address = {
      id: `addr-${Date.now()}`,
      title: form.title.trim(),
      /* the receiver name field is gone — reuse the logged-in account
         name so the saved cards keep displaying a sensible receiver */
      receiverName: user?.name?.trim() ?? "",
      phone: normalizePhone(form.phone),
      province: form.province,
      city: form.city.trim(),
      postalCode: form.postalCode ? toEn(form.postalCode).replace(/\D/g, "") : "",
      fullAddress: form.fullAddress.trim(),
      isDefault: addresses.length === 0,
    };

    addAddress(address);
    onSaved(address);
  };

  const inputCls = (key: keyof AddressFormValues) =>
    cn(
      "w-full h-11 rounded-xl border px-3.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all",
      errors[key] ? "border-rose-400" : "border-input"
    );

  return (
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
      <div className="sm:col-span-2 rounded-2xl border border-border bg-navy-50/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-navy-800">
            <MapPin className="size-4 text-brand-600" />
            انتخاب آدرس از روی نقشه (اختیاری)
          </p>
          <button
            type="button"
            onClick={() => setMapOpen((v) => !v)}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3.5 text-[12px] font-bold text-brand-800 transition-colors hover:bg-brand-50"
            aria-expanded={mapOpen}
          >
            {mapOpen ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
            {mapOpen ? "بستن نقشه" : "انتخاب از نقشه"}
          </button>
        </div>
        <p className="text-[11.5px] text-navy-500 leading-6 mb-3">
          آدرس را هم می‌توانید دستی تایپ کنید و هم با کلیک روی نقشه انتخاب کنید؛ با انتخاب روی نقشه، فیلدهای استان، شهر، کد پستی و آدرس کامل خودکار پر می‌شوند و در صورت نیاز قابل ویرایش باقی می‌مانند.
        </p>
        {mapOpen && <AddressMapPicker onPick={applyMapPick} />}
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
          {submitLabel}
        </button>
        {onCancel && (
          <button
            onClick={onCancel}
            className="h-11 px-5 rounded-xl border border-border text-navy-600 text-sm font-bold hover:border-navy-400 transition-colors"
          >
            انصراف
          </button>
        )}
      </div>
    </div>
  );
}
