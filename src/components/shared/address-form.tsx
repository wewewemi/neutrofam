"use client";

import { useState } from "react";
import { Check, MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/lib/stores";
import { requireLogin } from "@/lib/auth-guard";
import { normalizePhone, isValidPostalCode, toEn } from "@/lib/format";
import { provinces } from "@/lib/data/reference";
import { cn } from "@/lib/utils";
import { AddressMapPicker, type MapPickResult } from "@/components/shared/address-map-picker";
import type { Address } from "@/lib/types";

interface AddressFormValues {
  plate: string;
  unit: string;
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
    plate: "",
    unit: "",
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

  const applyMapPick = (result: MapPickResult) => {
    const province = result.province && provinces.includes(result.province) ? result.province : undefined;
    setForm((f) => ({
      ...f,
      province: province ?? f.province,
      city: result.city ?? f.city,
      fullAddress: result.fullAddress ?? f.fullAddress,
    }));
    setErrors((e) => ({
      ...e,
      province: province ? undefined : e.province,
      city: result.city ? undefined : e.city,
      fullAddress: undefined,
    }));
  };
  const submit = () => {
    const errs: Partial<Record<keyof AddressFormValues, string>> = {};
    if (!form.province) errs.province = "استان را انتخاب کنید";
    if (!form.city.trim()) errs.city = "شهر را وارد کنید";
    if (!form.fullAddress.trim()) errs.fullAddress = "نشانی کامل را بنویسید";
    if (!form.postalCode.trim()) errs.postalCode = "کد پستی را وارد کنید";
    else if (!isValidPostalCode(form.postalCode)) errs.postalCode = "کد پستی ۱۰ رقمی را وارد کنید";
    if (!form.plate.trim()) errs.plate = "شمارهٔ پلاک را وارد کنید";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (!user) {
      requireLogin();
      return;
    }

    const address: Address = {
      id: `addr-${Date.now()}`,
      title: form.city.trim(),
      /* the receiver name field is gone — reuse the logged-in account
         name so the saved cards keep displaying a sensible receiver */
      receiverName: user.name.trim(),
      phone: normalizePhone(user.phone),
      province: form.province,
      city: form.city.trim(),
      postalCode: toEn(form.postalCode).replace(/\s/g, ""),
      fullAddress: [
        form.fullAddress.trim(),
        `پلاک ${form.plate.trim()}`,
        form.unit.trim() && `واحد ${form.unit.trim()}`,
      ].filter(Boolean).join("، "),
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
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="address-province" className="text-xs font-bold text-navy-600 mb-1.5 block">
            استان <span className="text-rose-500">*</span>
          </label>
          <select
            id="address-province"
            value={form.province}
            onChange={(e) => set("province", e.target.value)}
            className={cn(inputCls("province"), "cursor-pointer px-2")}
          >
            <option value="">انتخاب استان</option>
            {provinces.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          {errors.province && <p className="text-[11px] text-rose-600 mt-1">{errors.province}</p>}
        </div>
        <div>
          <label htmlFor="address-city" className="text-xs font-bold text-navy-600 mb-1.5 block">
            شهر <span className="text-rose-500">*</span>
          </label>
          <input
            id="address-city"
            value={form.city}
            onChange={(e) => set("city", e.target.value)}
            className={inputCls("city")}
            placeholder="مثال: تهران"
          />
          {errors.city && <p className="text-[11px] text-rose-600 mt-1">{errors.city}</p>}
        </div>
      </div>
      <div>
        <button
          type="button"
          onClick={() => setMapOpen((v) => !v)}
          className="flex h-10 w-full items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3.5 text-xs font-bold text-brand-800 hover:bg-brand-100"
          aria-expanded={mapOpen}
        >
          <MapPin className="size-4" />
          {mapOpen ? "بستن نقشه" : "انتخاب آدرس از روی نقشه"}
          {mapOpen ? <ChevronUp className="ms-auto size-4" /> : <ChevronDown className="ms-auto size-4" />}
        </button>
        {mapOpen && <div className="mt-3"><AddressMapPicker onPick={applyMapPick} /></div>}
      </div>
      <div>
        <label htmlFor="address-full" className="text-xs font-bold text-navy-600 mb-1.5 block">
          آدرس <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="address-full"
          value={form.fullAddress}
          onChange={(e) => set("fullAddress", e.target.value)}
          rows={2}
          className={cn(
            "w-full rounded-xl border px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40 resize-y",
            errors.fullAddress ? "border-rose-400" : "border-input"
          )}
          placeholder="نام خیابان، کوچه و نشانی دقیق"
        />
        {errors.fullAddress && <p className="text-[11px] text-rose-600 mt-1">{errors.fullAddress}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 sm:col-span-1">
          <label htmlFor="address-postal" className="text-xs font-bold text-navy-600 mb-1.5 block">کد پستی <span className="text-rose-500">*</span></label>
          <input
            id="address-postal"
            required
            aria-invalid={Boolean(errors.postalCode)}
            aria-describedby={errors.postalCode ? "address-postal-error" : undefined}
            value={form.postalCode}
            onChange={(e) => set("postalCode", e.target.value)}
            inputMode="numeric"
            dir="ltr"
            className={cn(inputCls("postalCode"), "text-left")}
            placeholder="کد پستی ۱۰ رقمی"
          />
          {errors.postalCode && <p id="address-postal-error" className="text-[11px] text-rose-600 mt-1">{errors.postalCode}</p>}
        </div>
        <div>
          <label htmlFor="address-plate" className="text-xs font-bold text-navy-600 mb-1.5 block">پلاک <span className="text-rose-500">*</span></label>
          <input
            id="address-plate"
            required
            aria-invalid={Boolean(errors.plate)}
            aria-describedby={errors.plate ? "address-plate-error" : undefined}
            value={form.plate}
            onChange={(e) => set("plate", e.target.value)}
            className={inputCls("plate")}
          />
          {errors.plate && <p id="address-plate-error" className="text-[11px] text-rose-600 mt-1">{errors.plate}</p>}
        </div>
        <div>
          <label htmlFor="address-unit" className="text-xs font-bold text-navy-600 mb-1.5 block">واحد</label>
          <input
            id="address-unit"
            value={form.unit}
            onChange={(e) => set("unit", e.target.value)}
            className={inputCls("unit")}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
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
