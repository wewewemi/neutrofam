"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ChevronLeft, Check, PackageSearch, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Link } from "@/lib/router";
import { formatDateFa, formatDateTimeFa, formatNumberFa, formatPriceFa, orderStatusFlow, orderStatusLabels, toFa } from "@/lib/format";
import { formatWeightFa } from "@/lib/pricing";
import { paymentMethods, shippingMethods } from "@/lib/data/reference";
import { EmptyState } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";
import type { OrderItemPayload } from "@/lib/types";

interface SavedOrder {
  code: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  customerName: string;
  phone: string;
  email?: string | null;
  companyName?: string | null;
  province: string;
  city: string;
  address: string;
  postalCode?: string | null;
  note?: string | null;
  invoiceRequest?: boolean;
  shippingMethod: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  couponCode?: string | null;
  items: OrderItemPayload[];
}

interface OrderPage {
  orders: SavedOrder[];
  totalCount: number;
  pageSize: number;
}

export function useCustomerOrders(phone: string | undefined, page: number) {
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<{ key: string; result: OrderPage | null } | null>(null);
  const key = `${phone}:${page}:${attempt}`;

  useEffect(() => {
    if (!phone) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ phone, page: String(page) });
    fetch(`/api/orders?${params}`, { signal: controller.signal, cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.ok || !Array.isArray(data.orders)) throw new Error();
        if (!controller.signal.aborted) {
          setResponse({
            key,
            result: {
              orders: data.orders,
              totalCount: data.totalCount ?? data.orders.length,
              pageSize: data.pageSize ?? 20,
            },
          });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setResponse({ key, result: null });
      });
    return () => controller.abort();
  }, [phone, page, key]);

  const current = response?.key === key ? response : null;
  return {
    result: current?.result ?? null,
    error: current?.result === null,
    retry: () => setAttempt((value) => value + 1),
  };
}

export function OrdersTab({
  history,
  page,
}: {
  history: ReturnType<typeof useCustomerOrders>;
  page: number;
}) {
  const { result, error, retry } = history;
  if (error) {
    return (
      <EmptyState
        title="سفارش‌ها بارگذاری نشدند"
        description="اتصال اینترنت را بررسی کنید و دوباره تلاش کنید."
        icon={<PackageSearch className="size-9" />}
        action={
          <button type="button" onClick={retry} className="rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white">
            تلاش مجدد
          </button>
        }
      />
    );
  }
  if (!result) {
    return (
      <div className="space-y-3" role="status" aria-label="در حال دریافت سفارش‌ها">
        <div className="skeleton-shimmer h-40 rounded-2xl" />
        <div className="skeleton-shimmer h-24 rounded-2xl" />
      </div>
    );
  }
  const { orders, totalCount, pageSize } = result;
  const pages = Math.ceil(totalCount / pageSize);
  if (!totalCount) {
    return (
      <EmptyState
        title="هنوز سفارشی ثبت نکرده‌اید"
        description="پس از اولین خرید، جزئیات سفارش و وضعیت ارسال را اینجا می‌بینید."
        icon={<PackageSearch className="size-9" />}
        action={
          <Link href="/products" className="flex h-11 items-center gap-2 rounded-xl bg-brand-700 px-6 text-sm font-bold text-white">
            رفتن به فروشگاه
            <ArrowLeft className="size-4" />
          </Link>
        }
      />
    );
  }

  return (
    <section className="space-y-5" aria-label="سفارش‌های من">
      <h1 className="flex items-center gap-3 text-xl font-black text-navy-900 md:text-2xl">
        سفارش‌های من
        <span className="rounded-full bg-brand-100 px-2.5 py-1 text-xs font-bold text-brand-800">{formatNumberFa(totalCount)}</span>
      </h1>
      {orders.length === 0 ? (
        <Link href="/account/orders" className="text-sm font-bold text-brand-700">بازگشت به اولین صفحه سفارش‌ها</Link>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-white">
          <div className="hidden grid-cols-[1fr_1fr_1fr_1fr_auto] gap-3 border-b border-border bg-navy-50/60 px-5 py-3 text-xs font-bold text-navy-600 sm:grid">
            <span>کد سفارش</span>
            <span>تاریخ ثبت</span>
            <span>وضعیت</span>
            <span className="text-end">مبلغ نهایی</span>
            <span className="w-4" />
          </div>
          <ul className="divide-y divide-border">
            {orders.map((order) => (
              <li key={order.code}><OrderRow order={order} /></li>
            ))}
          </ul>
        </div>
      )}
      {pages > 1 && (
        <nav className="flex flex-wrap items-center justify-center gap-4 text-sm" aria-label="صفحه‌های سفارش‌ها">
          {page > 1 && <Link href={`/account/orders?page=${page - 1}`} className="font-bold text-brand-700">صفحه قبل</Link>}
          <span className="text-navy-600">صفحه {toFa(page)} از {toFa(pages)}</span>
          {page < pages && <Link href={`/account/orders?page=${page + 1}`} className="font-bold text-brand-700">صفحه بعد</Link>}
        </nav>
      )}
    </section>
  );
}

function OrderProgress({ status }: { status: string }) {
  const statusIndex = orderStatusFlow.findIndex((step) => step === status);
  if (statusIndex < 0) return null;

  return (
    <ol className="grid grid-cols-4 text-center" aria-label="مراحل سفارش">
      {orderStatusFlow.map((step, index) => {
        const reached = index <= statusIndex;
        return (
          <li key={step} aria-current={index === statusIndex ? "step" : undefined} className={cn(
            "flex flex-col items-center gap-2 text-[11px] font-bold leading-5 sm:text-xs",
            reached ? "text-brand-800" : "text-navy-500"
          )}>
            <span className="relative flex w-full items-center justify-center">
              {index > 0 && (
                <span aria-hidden className={cn(
                  "absolute left-1/2 h-0.5 w-full",
                  reached ? "bg-brand-400" : "bg-navy-100"
                )} />
              )}
              <span className={cn("relative z-10 grid size-7 place-items-center rounded-full", reached ? "bg-brand-600 text-white" : "bg-navy-50 text-navy-500")}>
                {reached ? <Check className="size-4" aria-hidden /> : toFa(index + 1)}
              </span>
            </span>
            {orderStatusLabels[step]}
          </li>
        );
      })}
    </ol>
  );
}

function OrderRow({ order }: { order: SavedOrder }) {
  const status = orderStatusLabels[order.status] ?? "وضعیت نامشخص";
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 px-4 py-3 text-start hover:bg-brand-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 sm:grid-cols-[1fr_1fr_1fr_1fr_auto] sm:gap-3 sm:px-5 sm:py-4"
        >
          <bdi dir="ltr" className="text-right text-sm font-extrabold text-navy-900">{order.code}</bdi>
          <span className="text-end text-xs text-navy-600 sm:text-start">{formatDateFa(order.createdAt)}</span>
          <span className={cn("flex items-center gap-1.5 text-xs font-bold", order.status === "cancelled" ? "text-rose-700" : "text-brand-800")}>
            <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden />
            {status}
          </span>
          <span className="flex items-center justify-end gap-1 text-xs font-bold text-navy-900 sm:text-sm">
            {formatPriceFa(order.total)}
            <ChevronLeft className="size-4 text-navy-400 sm:hidden" aria-hidden />
          </span>
          <ChevronLeft className="hidden size-4 text-navy-400 sm:block" aria-hidden />
        </button>
      </DialogTrigger>
      <DialogContent
        dir="rtl"
        showCloseButton={false}
        aria-describedby={undefined}
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl bg-white p-0 sm:max-w-3xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
          <div>
            <DialogTitle className="text-base font-extrabold text-navy-900">
              سفارش <bdi dir="ltr">{order.code}</bdi>
            </DialogTitle>
            <p className="mt-1 text-xs text-navy-600">{formatDateTimeFa(order.createdAt)} · {status}</p>
          </div>
          <DialogClose aria-label="بستن جزئیات" className="grid size-10 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-700 hover:bg-navy-100">
            <X className="size-5" aria-hidden />
          </DialogClose>
        </div>
        <OrderDetails order={order} />
      </DialogContent>
    </Dialog>
  );
}

function OrderDetails({ order }: { order: SavedOrder }) {
  const items = Array.isArray(order.items) ? order.items : [];
  return (
    <div className="nice-scrollbar min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
      <div className="space-y-5">
        <OrderProgress status={order.status} />

        <div>
          <h3 className="mb-2 text-sm font-extrabold text-navy-900">اقلام سفارش</h3>
          {items.length > 0 ? (
            <ul className="divide-y divide-border rounded-xl border border-border px-3 sm:px-5">
              {items.map((item, index) => (
                <li key={`${item.productId}-${item.packageId}-${index}`} className="grid grid-cols-2 items-start gap-3 py-4 md:grid-cols-[minmax(0,1fr)_auto_auto_auto] md:items-center md:gap-5">
                  <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
                    {item.image && <img src={item.image} alt="" className="size-12 shrink-0 rounded-lg border border-border object-cover" loading="lazy" />}
                    <div className="min-w-0">
                      <p className="text-sm font-bold leading-6 text-navy-900 [overflow-wrap:anywhere]">{item.productName}</p>
                      <p className="text-xs leading-6 text-navy-600">
                        {item.formulation ? `فرمولاسیون «${item.formulation.name}» • ${formatWeightFa(item.formulation.requestedQty)}` : item.packageLabel}
                      </p>
                    </div>
                  </div>
                  <div className="text-xs text-navy-500">
                    مقدار
                    <p className="mt-1 font-bold text-navy-800">{item.unit === "kg" ? formatWeightFa(item.qty) : `${formatNumberFa(item.qty)} بسته`}</p>
                  </div>
                  <div className="text-xs text-navy-500">
                    {item.unit === "kg" ? "قیمت هر کیلو" : "قیمت هر بسته"}
                    <p className="mt-1 font-bold text-navy-800">{formatPriceFa(item.unitPrice)}</p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-2 text-xs text-navy-500 md:col-span-1 md:block md:text-left">
                    مبلغ ردیف
                    <p className="font-extrabold text-navy-900 sm:mt-1">{formatPriceFa(Math.round(item.qty * item.unitPrice))}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-navy-600">فهرست کالاهای این سفارش در دسترس نیست.</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-4 text-[13px] leading-7 text-navy-700 [overflow-wrap:anywhere]">
            <div>
              <h3 className="font-extrabold text-navy-900">اطلاعات خریدار</h3>
              <p>{order.customerName} <bdi dir="ltr">{toFa(order.phone)}</bdi></p>
              {order.companyName && <p>{order.companyName}</p>}
              {order.email && <bdi dir="ltr">{order.email}</bdi>}
            </div>
            <div>
              <h3 className="font-extrabold text-navy-900">آدرس تحویل</h3>
              <p>{[order.province, order.city, order.address].filter(Boolean).join("، ")}</p>
              {order.postalCode && <p>کد پستی {toFa(order.postalCode)}</p>}
              <p>روش ارسال: {shippingMethods.find((m) => m.id === order.shippingMethod)?.name ?? order.shippingMethod}</p>
              {order.note && <p>یادداشت سفارش: {order.note}</p>}
            </div>
          </div>
          <div className="rounded-xl bg-navy-50/70 p-4 text-sm">
            <h3 className="mb-3 font-extrabold text-navy-900">جزئیات پرداخت</h3>
            <dl className="space-y-3 text-[13px] text-navy-700">
              <div className="flex justify-between gap-2"><dt>جمع کالاها</dt><dd>{formatPriceFa(order.subtotal)}</dd></div>
              <div className="flex justify-between gap-2">
                <dt>تخفیف {order.couponCode && <bdi dir="ltr">{order.couponCode}</bdi>}</dt>
                <dd>{formatPriceFa(order.discount)}</dd>
              </div>
              <div className="flex justify-between gap-2"><dt>هزینه ارسال</dt><dd>{formatPriceFa(order.shippingCost)}</dd></div>
              <div className="flex justify-between gap-2"><dt>روش پرداخت</dt><dd>{paymentMethods.find((m) => m.id === order.paymentMethod)?.name ?? order.paymentMethod}</dd></div>
              {order.invoiceRequest && <div className="flex justify-between gap-2"><dt>فاکتور رسمی</dt><dd>درخواست شده</dd></div>}
              <div className="flex justify-between gap-2 border-t border-border pt-3 font-extrabold text-brand-800">
                <dt>مبلغ نهایی</dt><dd>{formatPriceFa(order.total)}</dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          {order.updatedAt && <p className="text-xs text-navy-500">آخرین به‌روزرسانی {formatDateTimeFa(order.updatedAt)}</p>}
          <Link href={`/track-order?code=${encodeURIComponent(order.code)}`} className="flex items-center gap-1 text-sm font-bold text-brand-700">
            پیگیری سفارش
            <ArrowLeft className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
