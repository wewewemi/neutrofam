"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ChevronDown, Check, PackageSearch } from "lucide-react";
import { Link } from "@/lib/router";
import { formatDateTimeFa, formatNumberFa, formatPriceFa, orderStatusFlow, orderStatusLabels, toFa } from "@/lib/format";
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
        title="دریافت سفارش‌ها ممکن نشد"
        description="دوباره تلاش کنید."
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
        description="پس از ثبت سفارش، جزئیات آن در این بخش نمایش داده می‌شود."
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
    <section className="space-y-4" aria-label="سفارش‌های من">
      <h2 className="font-extrabold text-navy-900">سفارش‌های من ({formatNumberFa(totalCount)})</h2>
      {orders.length === 0 && <Link href="/account/orders" className="text-sm font-bold text-brand-700">بازگشت به اولین صفحه سفارش‌ها</Link>}
      {orders.map((order, index) => (
        <OrderCard key={order.code} order={order} initiallyOpen={index === 0} />
      ))}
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

function OrderCard({ order, initiallyOpen }: { order: SavedOrder; initiallyOpen: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  const statusIndex = orderStatusFlow.findIndex((status) => status === order.status);
  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-white card-shadow">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`order-${order.code}`}
        onClick={() => setOpen(!open)}
        className="grid w-full grid-cols-2 items-center gap-3 bg-navy-50/60 p-4 text-start hover:bg-navy-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 sm:flex sm:justify-between sm:p-5"
      >
        <span className="min-w-0">
          <bdi dir="ltr" className="block text-sm font-extrabold text-navy-900">{order.code}</bdi>
          <span className="mt-1 block text-xs leading-5 text-navy-600">{formatDateTimeFa(order.createdAt)}</span>
        </span>
        <span className={cn(
          "justify-self-end rounded-full px-3 py-1 text-xs font-bold",
          order.status === "cancelled" ? "bg-rose-100 text-rose-800" : "bg-brand-100 text-brand-800"
        )}>
          {orderStatusLabels[order.status] ?? "وضعیت نامشخص"}
        </span>
        <span className="text-xs font-medium text-navy-600">
          {toFa(items.length)} قلم
          <span className="mt-1 block text-sm font-extrabold text-navy-900">{formatPriceFa(order.total)}</span>
        </span>
        <span className="flex items-center justify-end gap-1 text-xs font-bold text-brand-700">
          {open ? "بستن جزئیات" : "مشاهده جزئیات"}
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
        </span>
      </button>

      <div id={`order-${order.code}`} hidden={!open} className="space-y-5 border-t border-border p-4 sm:p-5">
        {statusIndex >= 0 && (
          <ol className="grid grid-cols-4 gap-1 text-center" aria-label="مراحل سفارش">
            {orderStatusFlow.map((status, index) => (
              <li key={status} aria-current={index === statusIndex ? "step" : undefined} className={cn(
                "flex flex-col items-center gap-2 text-[11px] font-bold leading-5 sm:text-xs",
                index <= statusIndex ? "text-brand-800" : "text-navy-500"
              )}>
                <span className={cn("grid size-7 place-items-center rounded-full", index <= statusIndex ? "bg-brand-600 text-white" : "bg-navy-50 text-navy-500")}>
                  {index <= statusIndex ? <Check className="size-4" aria-hidden /> : toFa(index + 1)}
                </span>
                {orderStatusLabels[status]}
              </li>
            ))}
          </ol>
        )}

        <div>
          <h3 className="mb-2 text-sm font-extrabold text-navy-900">اقلام سفارش</h3>
          {items.length > 0 ? (
            <ul className="divide-y divide-border rounded-xl border border-border px-3 sm:px-5">
              {items.map((item, index) => (
                <li key={`${item.productId}-${item.packageId}-${index}`} className="grid grid-cols-2 items-start gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-center sm:gap-6">
                  <div className="col-span-2 flex min-w-0 items-center gap-3 sm:col-span-1">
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
                  <div className="col-span-2 flex items-center justify-between gap-2 text-xs text-navy-500 sm:col-span-1 sm:block sm:text-left">
                    مبلغ ردیف
                    <p className="font-extrabold text-navy-900 sm:mt-1">{formatPriceFa(Math.round(item.qty * item.unitPrice))}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-navy-600">جزئیات اقلام این سفارش در دسترس نیست.</p>}
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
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
    </article>
  );
}
