"use client";

import { useMemo, useState } from "react";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Building2,
  Truck,
  CreditCard,
  ShieldCheck,
  Check,
  Loader2,
  Save,
  Landmark,
  Pencil,
} from "lucide-react";
import { useCart, useAuth, useHydrated } from "@/lib/stores";
import { getProductById, getPackage } from "@/lib/data/products";
import { getKgPrice, formatWeightFa } from "@/lib/pricing";
import { provinces, shippingMethods, paymentMethods } from "@/lib/data/reference";
import { computeTotals } from "@/components/pages/cart-page";
import { MobileCartBar } from "@/components/shared/mobile-cart-bar";
import {
  formatNumberFa,
  isValidIranPhone,
  normalizePhone,
  isValidPostalCode,
  toEn,
  toFa,
  generateOrderCode,
} from "@/lib/format";
import { Breadcrumbs, EmptyState } from "@/components/shared/ui-bits";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";
import type { OrderItemPayload, BuyerInfo } from "@/lib/types";
import { AnimatePresence, motion } from "framer-motion";

interface FormState {
  name: string;
  phone: string;
  email: string;
  companyName: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
  note: string;
  saveAddress: boolean;
  invoiceRequest: boolean;
  shippingMethod: string;
  paymentMethod: "online";
  selectedAddressId: string;
}

export function CheckoutPage() {
  const hydrated = useHydrated();

  if (!hydrated) {
    return <div className="max-w-7xl mx-auto px-4 py-8"><div className="skeleton-shimmer h-64 rounded-2xl" /></div>;
  }

  return <CheckoutForm />;
}

function CheckoutForm() {
  const lines = useCart((s) => s.lines);
  const couponCode = useCart((s) => s.couponCode);
  const clearCart = useCart((s) => s.clearCart);
  const user = useAuth((s) => s.user);
  const addresses = useAuth((s) => s.addresses);
  const addAddress = useAuth((s) => s.addAddress);
  const buyerInfoByPhone = useAuth((s) => s.buyerInfoByPhone);
  const saveBuyerInfo = useAuth((s) => s.saveBuyerInfo);

  const totals = useMemo(() => computeTotals(lines, couponCode), [lines, couponCode]);

  /* Buyer info saved from a previous successful checkout (keyed by phone):
     the customer is asked for it only the first time — later checkouts
     show it as a read-only summary with an edit option. */
  const savedBuyer: BuyerInfo | undefined = user?.phone
    ? buyerInfoByPhone[user.phone]
    : undefined;
  const hasSavedBuyer = Boolean(savedBuyer);
  const [editingBuyer, setEditingBuyer] = useState(false);

  const [form, setForm] = useState<FormState>(() => ({
    name: savedBuyer?.name ?? user?.name ?? "",
    phone: savedBuyer?.phone ?? user?.phone ?? "",
    email: savedBuyer?.email ?? user?.email ?? "",
    companyName: savedBuyer?.companyName ?? user?.companyName ?? "",
    province: savedBuyer?.province ?? "",
    city: savedBuyer?.city ?? "",
    postalCode: savedBuyer?.postalCode ?? "",
    address: savedBuyer?.address ?? "",
    note: "",
    saveAddress: Boolean(user),
    invoiceRequest: false,
    shippingMethod: shippingMethods[0]?.id ?? "tipax",
    paymentMethod: "online",
    selectedAddressId: "",
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [gatewayPhase, setGatewayPhase] = useState<"paying" | "confirming">("paying");

  const shipping = shippingMethods.find((s) => s.id === form.shippingMethod) ?? shippingMethods[0];
  const freeShipping = form.shippingMethod === "tipax" || form.shippingMethod === "freight";
  const shippingCost = freeShipping ? 0 : shipping?.cost ?? 0;
  const grandTotal = totals.total + shippingCost;

  if (lines.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <EmptyState
          title="سبد خرید خالی است"
          description="برای تسویه حساب ابتدا محصولاتی به سبد اضافه کنید."
          action={
            <button
              onClick={() => navigate("/products")}
              className="h-11 px-6 rounded-xl bg-brand-600 text-white font-bold text-sm"
            >
              رفتن به فروشگاه
            </button>
          }
        />
      </div>
    );
  }

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const applySavedAddress = (id: string) => {
    const a = addresses.find((x) => x.id === id);
    if (!a) return;
    setForm((f) => ({
      ...f,
      selectedAddressId: id,
      name: a.receiverName,
      phone: a.phone,
      province: a.province,
      city: a.city,
      postalCode: a.postalCode,
      address: a.fullAddress,
    }));
    setErrors({});
    /* picking a saved address while the summary was collapsed opens the
       form so the customer sees what was applied */
    setEditingBuyer(true);
  };

  /* discard in-progress edits and restore the saved buyer info */
  const cancelBuyerEdit = () => {
    if (savedBuyer) {
      setForm((f) => ({
        ...f,
        name: savedBuyer.name,
        phone: savedBuyer.phone,
        email: savedBuyer.email ?? "",
        companyName: savedBuyer.companyName ?? "",
        province: savedBuyer.province,
        city: savedBuyer.city,
        postalCode: savedBuyer.postalCode ?? "",
        address: savedBuyer.address,
      }));
    }
    setErrors({});
    setEditingBuyer(false);
  };

  const validate = (): boolean => {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) errs.name = "نام و نام خانوادگی الزامی است";
    if (!isValidIranPhone(form.phone)) errs.phone = "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "ایمیل معتبر نیست";
    if (!form.province) errs.province = "استان را انتخاب کنید";
    if (!form.city.trim()) errs.city = "شهر را وارد کنید";
    if (!form.address.trim()) errs.address = "آدرس کامل الزامی است";
    if (form.postalCode && !isValidPostalCode(form.postalCode))
      errs.postalCode = "کد پستی باید ۱۰ رقم باشد";
    if (!form.shippingMethod) errs.shippingMethod = "روش ارسال را انتخاب کنید";
    if (!form.paymentMethod) errs.paymentMethod = "روش پرداخت را انتخاب کنید";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const buildItems = () => {
    const items: OrderItemPayload[] = [];
    for (const line of lines) {
      const product = getProductById(line.productId);
      if (!product) continue;

      if (line.unit === "kg" && line.formulation) {
        // formulation line: priced per kg, relationship preserved for the
        // server-side availability recheck and order history
        const kgPrice = getKgPrice(product);
        if (kgPrice === null) continue;
        items.push({
          productId: product.id,
          productName: product.name,
          englishName: product.englishName,
          packageId: line.packageId,
          packageLabel: `فرمولاسیون «${line.formulation.name}» — فروش بر اساس کیلوگرم`,
          qty: line.qty,
          unitPrice: kgPrice,
          image: product.image,
          unit: "kg" as const,
          formulation: line.formulation,
        });
        continue;
      }

      const pkg = getPackage(product, line.packageId);
      items.push({
        productId: product.id,
        productName: product.name,
        englishName: product.englishName,
        packageId: pkg.id,
        packageLabel: pkg.label,
        qty: line.qty,
        unitPrice: pkg.price,
        image: product.image,
      });
    }
    return items;
  };

  const createOrder = async (orderCode: string, items: ReturnType<typeof buildItems>) => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: orderCode,
        customerName: form.name.trim(),
        phone: normalizePhone(form.phone),
        email: form.email.trim() || undefined,
        companyName: form.companyName.trim() || undefined,
        province: form.province,
        city: form.city.trim(),
        address: form.address.trim(),
        postalCode: form.postalCode ? toEn(form.postalCode).replace(/\D/g, "") : undefined,
        note: form.note.trim() || undefined,
        invoiceRequest: form.invoiceRequest,
        shippingMethod: shipping?.name ?? form.shippingMethod,
        paymentMethod: "online",
        subtotal: totals.subtotal,
        discount: totals.discount,
        shippingCost,
        total: grandTotal,
        couponCode: totals.couponValid ? couponCode : undefined,
        items,
      }),
    });

    let data: { ok?: boolean; error?: string; detail?: string; order?: { code: string } } = {};
    try {
      data = await res.json();
    } catch {
      throw new Error(
        res.status >= 500
          ? "سرور سفارش در دسترس نیست. لطفاً سرویس را ری‌استارت کنید و دوباره تلاش کنید."
          : "پاسخ سرور نامعتبر است"
      );
    }

    if (!res.ok || !data.ok || !data.order?.code) {
      throw new Error(data.error || data.detail || "خطا در ثبت سفارش");
    }
    return data.order;
  };

  const scrollToSubmitError = () => {
    requestAnimationFrame(() => {
      document.querySelector("[data-submit-error]")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const submitOrder = async () => {
    if (submitting) return;
    setSubmitError("");
    if (!validate()) {
      /* if validation failed while the saved summary was collapsed, open
         the form so the errors are visible */
      if (hasSavedBuyer) setEditingBuyer(true);
      requestAnimationFrame(() => {
        document.querySelector("[data-checkout-error]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }

    const items = buildItems();
    if (items.length === 0) {
      setSubmitError("سبد خرید نامعتبر است — یکی از محصولات سبد پیدا نشد. سبد را بررسی کنید.");
      scrollToSubmitError();
      return;
    }

    setSubmitting(true);
    setGatewayPhase("paying");
    setGatewayOpen(true);

    try {
      // Simulated payment gateway step
      await new Promise((r) => setTimeout(r, 1800));
      setGatewayPhase("confirming");

      let order: { code: string } | null = null;
      let lastError = "خطا در ثبت سفارش";

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          order = await createOrder(generateOrderCode(), items);
          break;
        } catch (err) {
          lastError = err instanceof Error ? err.message : lastError;
          // Retry once on duplicate code / transient failure
          if (attempt === 0) await new Promise((r) => setTimeout(r, 350));
        }
      }

      if (!order) {
        throw new Error(lastError);
      }

      if (form.saveAddress && form.name.trim() && form.address.trim()) {
        addAddress({
          id: `addr-${Date.now()}`,
          title: form.city ? `آدرس ${form.city.trim()}` : "آدرس من",
          receiverName: form.name.trim(),
          phone: normalizePhone(form.phone),
          province: form.province,
          city: form.city.trim(),
          postalCode: form.postalCode ? toEn(form.postalCode).replace(/\D/g, "") : "",
          fullAddress: form.address.trim(),
          isDefault: addresses.length === 0,
        });
      }

      /* persist buyer info for future checkouts — it is asked only the
         first time; afterwards it prefills automatically */
      if (user) {
        const buyerPayload: BuyerInfo = {
          name: form.name.trim(),
          phone: normalizePhone(form.phone),
          email: form.email.trim() || undefined,
          companyName: form.companyName.trim() || undefined,
          province: form.province,
          city: form.city.trim(),
          postalCode: form.postalCode ? toEn(form.postalCode).replace(/\D/g, "") : undefined,
          address: form.address.trim(),
          updatedAt: new Date().toISOString(),
        };
        saveBuyerInfo(buyerPayload.phone, buyerPayload);
      }

      clearCart();
      setGatewayOpen(false);
      navigate(`/order-success?code=${encodeURIComponent(order.code)}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "خطا در ارتباط با سرور";
      setSubmitError(`پرداخت انجام نشد: ${message}`);
      scrollToSubmitError();
    } finally {
      setSubmitting(false);
      setGatewayOpen(false);
      setGatewayPhase("paying");
    }
  };

  const inputCls = (key: keyof FormState) =>
    cn(
      "w-full h-11 rounded-xl border px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all bg-white",
      errors[key] ? "border-rose-400" : "border-input"
    );

  /* per-order controls (note + toggles) — shared between the first-time
     form and the returning-customer summary view */
  const perOrderFields = (
    <>
      <div className="sm:col-span-3">
        <label className="text-xs font-bold text-navy-600 mb-1.5 block">توضیحات سفارش (اختیاری)</label>
        <textarea
          value={form.note}
          onChange={(e) => set("note", e.target.value)}
          rows={2}
          className="w-full rounded-xl border border-input px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40 resize-none"
          placeholder="مثلاً: تحویل ساعت کاری، هماهنگی قبل از ارسال با واحد انبار…"
        />
      </div>
      <label className="sm:col-span-3 flex items-center gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={form.saveAddress}
          onChange={(e) => set("saveAddress", e.target.checked)}
          className="size-4 rounded accent-[#0d9488]"
        />
        <span className="text-[13px] text-navy-600 flex items-center gap-1.5">
          <Save className="size-4 text-brand-600" />
          ذخیره این آدرس در حساب کاربری من
        </span>
      </label>
      <label className="sm:col-span-3 flex items-center gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={form.invoiceRequest}
          onChange={(e) => set("invoiceRequest", e.target.checked)}
          className="size-4 rounded accent-[#0d9488]"
        />
        <span className="text-[13px] text-navy-600 flex items-center gap-1.5">
          <Landmark className="size-4 text-brand-600" />
          درخواست فاکتور رسمی
        </span>
      </label>
    </>
  );

  const paymentButton = (
    <button
      type="button"
      onClick={submitOrder}
      disabled={submitting}
      aria-busy={submitting}
      className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 text-[13px] font-bold text-white transition-colors hover:bg-brand-700 disabled:opacity-70 min-[380px]:px-4 min-[380px]:text-sm lg:w-full"
    >
      {submitting ? (
        <>
          <Loader2 className="size-4.5 animate-spin" />
          در حال پردازش…
        </>
      ) : (
        <>
          <CreditCard className="hidden size-4.5 min-[380px]:block" />
          پرداخت و ثبت سفارش
        </>
      )}
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8">
      <MobileCartBar amount={grandTotal} caption="مبلغ قابل پرداخت">
        {paymentButton}
      </MobileCartBar>
      <Breadcrumbs
        items={[
          { label: "خانه", href: "/" },
          { label: "سبد خرید", href: "/cart" },
          { label: "تسویه حساب" },
        ]}
      />
      <h1 className="text-2xl font-extrabold text-navy-900 mb-6">تسویه حساب</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
        <div className="space-y-5">
          {/* Customer info */}
          <section className="rounded-2xl border border-border bg-white card-shadow p-5 md:p-6">
            <h2 className="font-extrabold text-navy-900 mb-1 flex items-center gap-2">
              <User className="size-4.5 text-brand-600" />
              اطلاعات خریدار
            </h2>
            <p className="text-[12px] text-navy-400 mb-4">
              {savedBuyer && !editingBuyer
                ? "از سفارش قبلی شما ذخیره شده و برای این سفارش استفاده می‌شود"
                : "اطلاعات تماس برای هماهنگی ارسال سفارش"}
            </p>

            {savedBuyer && editingBuyer && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5">
                <p className="text-[12px] font-bold leading-6 text-amber-800">
                  در حال ویرایش اطلاعات ذخیره‌شده؛ پس از ثبت سفارش، اطلاعات جدید ذخیره می‌شود.
                </p>
                <button
                  onClick={cancelBuyerEdit}
                  className="shrink-0 text-[12px] font-bold text-navy-500 underline underline-offset-4 transition-colors hover:text-navy-800"
                >
                  انصراف
                </button>
              </div>
            )}

            {savedBuyer && !editingBuyer ? (
              /* returning customer — saved contact info, nothing to fill in */
              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <p className="text-sm font-bold text-navy-900">{savedBuyer.name}</p>
                    <p className="flex items-center gap-1.5 text-[13px] text-navy-600" dir="ltr">
                      <Phone className="size-3.5 shrink-0 text-navy-300" />
                      {toFa(savedBuyer.phone)}
                    </p>
                    {savedBuyer.email && (
                      <p className="flex items-center gap-1.5 text-[13px] text-navy-600" dir="ltr">
                        <Mail className="size-3.5 shrink-0 text-navy-300" />
                        {savedBuyer.email}
                      </p>
                    )}
                    {savedBuyer.companyName && (
                      <p className="flex items-center gap-1.5 text-[13px] text-navy-600">
                        <Building2 className="size-3.5 shrink-0 text-navy-300" />
                        {savedBuyer.companyName}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => setEditingBuyer(true)}
                    className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 text-[12px] font-bold text-navy-600 transition-colors hover:border-brand-400 hover:text-brand-700"
                  >
                    <Pencil className="size-3.5" />
                    ویرایش
                  </button>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-navy-400">
                  <ShieldCheck className="size-3.5 shrink-0 text-brand-600" />
                  این اطلاعات فقط بار اول از شما پرسیده شده و برای سفارش‌های بعدی ذخیره می‌شود.
                </p>
              </div>
            ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-navy-600 mb-1.5 block">
                  نام و نام خانوادگی <span className="text-rose-500">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className={inputCls("name")}
                  placeholder="مثال: علی محمدی"
                />
                {errors.name && (
                  <p className="text-[11px] text-rose-600 mt-1" data-checkout-error>
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-navy-600 mb-1.5 block">
                  شماره موبایل <span className="text-rose-500">*</span>
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  inputMode="tel"
                  dir="ltr"
                  className={cn(inputCls("phone"), "text-left")}
                  placeholder="09xxxxxxxxx"
                />
                {errors.phone && (
                  <p className="text-[11px] text-rose-600 mt-1" data-checkout-error>
                    {errors.phone}
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-navy-600 mb-1.5 block">ایمیل (اختیاری)</label>
                <input
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  dir="ltr"
                  className={cn(inputCls("email"), "text-left")}
                  placeholder="you@company.com"
                />
                {errors.email && (
                  <p className="text-[11px] text-rose-600 mt-1" data-checkout-error>
                    {errors.email}
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-navy-600 mb-1.5 block">نام شرکت / کارخانه (اختیاری)</label>
                <input
                  value={form.companyName}
                  onChange={(e) => set("companyName", e.target.value)}
                  className={inputCls("companyName")}
                  placeholder="مثال: پاکشان شیمی"
                />
              </div>
            </div>
            )}
          </section>

          {/* Saved addresses */}
          {addresses.length > 0 && (
            <section className="rounded-2xl border border-border bg-white card-shadow p-5 md:p-6">
              <h2 className="font-extrabold text-navy-900 mb-4 flex items-center gap-2">
                <MapPin className="size-4.5 text-brand-600" />
                آدرس‌های ذخیره‌شده
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {addresses.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => applySavedAddress(a.id)}
                    className={cn(
                      "text-start rounded-xl border p-4 transition-all",
                      form.selectedAddressId === a.id
                        ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                        : "border-border hover:border-brand-400"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-navy-900 text-sm">{a.title}</p>
                      {form.selectedAddressId === a.id && (
                        <span className="size-5 rounded-full bg-brand-600 text-white flex items-center justify-center">
                          <Check className="size-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-navy-500 leading-6 mt-1.5 line-clamp-2">
                      {a.province}، {a.city}، {a.fullAddress}
                    </p>
                    <p className="text-[11px] text-navy-400 mt-1" dir="ltr">{a.phone}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Shipping address */}
          <section className="rounded-2xl border border-border bg-white card-shadow p-5 md:p-6">
            <h2 className="font-extrabold text-navy-900 mb-1 flex items-center gap-2">
              <Truck className="size-4.5 text-brand-600" />
              آدرس تحویل
            </h2>
            <p className="text-[12px] text-navy-400 mb-4">
              {savedBuyer && !editingBuyer
                ? "آدرس تحویل از سفارش قبلی شما ذخیره شده است"
                : "محصولات به این آدرس ارسال می‌شود"}
            </p>
            {savedBuyer && !editingBuyer ? (
              <div className="grid sm:grid-cols-3 gap-4">
                {/* returning customer — saved delivery address, nothing to fill in */}
                <div className="sm:col-span-3 rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1.5">
                      <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-bold text-navy-900">
                        <MapPin className="size-4 shrink-0 text-brand-600" />
                        {savedBuyer.province}، {savedBuyer.city}
                        {savedBuyer.postalCode ? ` — کد پستی ${toFa(savedBuyer.postalCode)}` : ""}
                      </p>
                      <p className="text-[13px] leading-6 text-navy-600">{savedBuyer.address}</p>
                    </div>
                    <button
                      onClick={() => setEditingBuyer(true)}
                      className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 text-[12px] font-bold text-navy-600 transition-colors hover:border-brand-400 hover:text-brand-700"
                    >
                      <Pencil className="size-3.5" />
                      ویرایش آدرس
                    </button>
                  </div>
                </div>
                {perOrderFields}
              </div>
            ) : (
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-navy-600 mb-1.5 block">
                  استان <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.province}
                  onChange={(e) => set("province", e.target.value)}
                  className={cn(inputCls("province"), "cursor-pointer appearance-none")}
                >
                  <option value="">انتخاب استان…</option>
                  {provinces.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                {errors.province && (
                  <p className="text-[11px] text-rose-600 mt-1" data-checkout-error>
                    {errors.province}
                  </p>
                )}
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
                {errors.city && (
                  <p className="text-[11px] text-rose-600 mt-1" data-checkout-error>
                    {errors.city}
                  </p>
                )}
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
                {errors.postalCode && (
                  <p className="text-[11px] text-rose-600 mt-1" data-checkout-error>
                    {errors.postalCode}
                  </p>
                )}
              </div>
              <div className="sm:col-span-3">
                <label className="text-xs font-bold text-navy-600 mb-1.5 block">
                  آدرس کامل <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                  rows={2}
                  className={cn(
                    "w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40 resize-none",
                    errors.address ? "border-rose-400" : "border-input"
                  )}
                  placeholder="خیابان، کوچه، پلاک، واحد…"
                />
                {errors.address && (
                  <p className="text-[11px] text-rose-600 mt-1" data-checkout-error>
                    {errors.address}
                  </p>
                )}
              </div>
              {perOrderFields}
            </div>
            )}
          </section>

          {/* Shipping method */}
          <section className="rounded-2xl border border-border bg-white card-shadow p-5 md:p-6">
            <h2 className="font-extrabold text-navy-900 mb-4 flex items-center gap-2">
              <Truck className="size-4.5 text-brand-600" />
              روش ارسال
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {shippingMethods.map((m) => (
                <button
                  key={m.id}
                  onClick={() => set("shippingMethod", m.id)}
                  className={cn(
                    "text-start rounded-xl border p-4 transition-all relative",
                    form.shippingMethod === m.id
                      ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                      : "border-border hover:border-brand-400"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-navy-900 text-sm">{m.name}</p>
                    <p className="text-[12px] font-extrabold text-brand-700">
                      {m.cost === 0 ? "پس‌کرایه" : `${formatNumberFa(m.cost)} تومان`}
                    </p>
                  </div>
                  <p className="text-[12px] text-navy-500 leading-6 mt-1">{m.description}</p>
                  <p className="text-[11px] text-navy-400 mt-1">زمان تحویل: {m.eta}</p>
                </button>
              ))}
            </div>
          </section>

          {/* Payment */}
          <section className="rounded-2xl border border-border bg-white card-shadow p-5 md:p-6">
            <h2 className="font-extrabold text-navy-900 mb-4 flex items-center gap-2">
              <CreditCard className="size-4.5 text-brand-600" />
              روش پرداخت
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {paymentMethods.map((m) => (
                <button
                  key={m.id}
                  onClick={() => set("paymentMethod", m.id)}
                  className={cn(
                    "text-start rounded-xl border p-4 transition-all",
                    form.paymentMethod === m.id
                      ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                      : "border-border hover:border-brand-400"
                  )}
                >
                  <p className="font-bold text-navy-900 text-sm flex items-center gap-2">
                    <CreditCard className="size-4 text-navy-400" />
                    {m.name}
                  </p>
                  <p className="text-[12px] text-navy-500 leading-6 mt-1">{m.description}</p>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Summary sidebar */}
        <aside className="lg:sticky lg:top-36 space-y-4">
          <div className="rounded-2xl border border-border bg-white card-shadow p-5">
            <h2 className="font-extrabold text-navy-900 mb-4">سفارش شما</h2>
            <ul className="space-y-3 max-h-56 overflow-y-auto nice-scrollbar -mx-1 px-1">
              {lines.map((line) => {
                const product = getProductById(line.productId);
                if (!product) return null;

                if (line.unit === "kg" && line.formulation) {
                  const kgPrice = getKgPrice(product);
                  return (
                    <li key={`${line.productId}-${line.packageId}`} className="flex items-center gap-3">
                      <img src={product.image} alt="" className="size-12 rounded-lg object-cover border border-border shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[12.5px] font-bold text-navy-900 line-clamp-1">{product.name}</p>
                        <p className="text-[11px] text-brand-700">
                          {line.formulation.name} • {formatWeightFa(line.qty)}
                        </p>
                      </div>
                      <p className="text-[12px] font-extrabold text-navy-800 whitespace-nowrap">
                        {formatNumberFa(Math.round((kgPrice ?? 0) * line.qty))}
                      </p>
                    </li>
                  );
                }

                const pkg = getPackage(product, line.packageId);
                return (
                  <li key={`${line.productId}-${line.packageId}`} className="flex items-center gap-3">
                    <img src={product.image} alt="" className="size-12 rounded-lg object-cover border border-border shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] font-bold text-navy-900 line-clamp-1">{product.name}</p>
                      <p className="text-[11px] text-navy-400">{pkg.label} × {line.qty.toLocaleString("fa-IR")}</p>
                    </div>
                    <p className="text-[12px] font-extrabold text-navy-800 whitespace-nowrap">
                      {formatNumberFa(pkg.price * line.qty)}
                    </p>
                  </li>
                );
              })}
            </ul>

            <dl className="space-y-3 text-sm border-t border-dashed border-border pt-4 mt-4">
              <div className="flex items-center justify-between">
                <dt className="text-navy-500">جمع کالاها</dt>
                <dd className="font-bold text-navy-900">{formatNumberFa(totals.subtotal)} تومان</dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex items-center justify-between text-brand-700">
                  <dt>تخفیف کد {couponCode}</dt>
                  <dd className="font-bold">−{formatNumberFa(totals.discount)} تومان</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-navy-500">هزینه ارسال</dt>
                <dd className="font-bold text-navy-900">
                  {shippingCost === 0 ? "پس‌کرایه" : `${formatNumberFa(shippingCost)} تومان`}
                </dd>
              </div>
              <div className="border-t border-dashed border-border pt-3 flex items-center justify-between">
                <dt className="font-extrabold text-navy-900">مبلغ قابل پرداخت</dt>
                <dd className="font-extrabold text-lg text-brand-700">
                  {formatNumberFa(grandTotal)} تومان
                </dd>
              </div>
            </dl>

            <div data-submit-error aria-live="polite">
              {submitError && (
                <p className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] font-bold leading-6 text-rose-700">
                  {submitError}
                </p>
              )}
            </div>
            <div className="hidden lg:block mt-5">{paymentButton}</div>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-navy-400 mt-3">
              <ShieldCheck className="size-3.5 text-brand-500" />
              اطلاعات شما به صورت امن پردازش می‌شود
            </p>
          </div>
        </aside>
      </div>

      {/* Mock payment gateway modal */}
      <AnimatePresence>
        {gatewayOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-[min(420px,94vw)] rounded-3xl bg-white p-7 text-center"
            >
              <div className="size-16 rounded-2xl bg-navy-900 flex items-center justify-center mx-auto mb-4">
                <Landmark className="size-8 text-brand-300" />
              </div>
              <h3 className="font-extrabold text-navy-900">درگاه پرداخت امن</h3>
              <p className="text-sm text-navy-500 mt-2 leading-7">
                {gatewayPhase === "paying"
                  ? "در حال اتصال به درگاه بانکی شبیه‌سازی‌شده…"
                  : "پرداخت تأیید شد؛ در حال ثبت سفارش…"}
                <br />
                لطفاً صفحه را نبندید.
              </p>
              <div className="mt-5 h-2 rounded-full bg-navy-100 overflow-hidden">
                <motion.div
                  key={gatewayPhase}
                  initial={{ width: "5%" }}
                  animate={{ width: gatewayPhase === "paying" ? "70%" : "100%" }}
                  transition={{ duration: gatewayPhase === "paying" ? 1.6 : 0.7, ease: "easeInOut" }}
                  className="h-full bg-brand-600 rounded-full"
                />
              </div>
              <p className="text-[11px] text-navy-300 mt-3">
                مبلغ: {formatNumberFa(grandTotal)} تومان
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
