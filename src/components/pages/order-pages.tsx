"use client";

import { useEffect, useState, useMemo } from "react";
import {
  CircleCheck,
  PackageSearch,
  ShoppingBag,
  Copy,
  Check,
  Truck,
  Factory,
  ClipboardList,
  Home,
} from "lucide-react";
import { motion } from "framer-motion";
import { navigate, useHashRoute } from "@/lib/router";
import { orderStatusFlow, orderStatusLabels, formatDateTimeFa, formatNumberFa } from "@/lib/format";
import { EmptyState } from "@/components/shared/ui-bits";
import { cn } from "@/lib/utils";

interface OrderLike {
  code: string;
  customerName: string;
  total: number;
  status: string;
  createdAt: string;
  paymentMethod: string;
  items: { productName: string; packageLabel: string; qty: number; unitPrice: number }[];
}

export function OrderSuccessPage() {
  const route = useHashRoute();
  const code = route.query.get("code") ?? "";
  const [copied, setCopied] = useState(false);
  const [order, setOrder] = useState<OrderLike | null>(null);
  const [loadedCode, setLoadedCode] = useState("");

  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(`/api/orders?code=${encodeURIComponent(code)}`);
        const data = await res.json();
        if (!cancelled && data.ok && data.orders?.length) {
          setOrder(data.orders[0]);
        }
      } catch {
        /* keep empty state; code is still shown via fallback below */
      } finally {
        if (!cancelled) setLoadedCode(code);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [code]);

  const statusIndex = order ? orderStatusFlow.indexOf(order.status as (typeof orderStatusFlow)[number]) : 0;

  if (code && loadedCode !== code) {
    return <div className="max-w-3xl mx-auto px-4 py-10"><div className="skeleton-shimmer h-64 rounded-2xl" /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 md:py-14">
      <div className="rounded-3xl border border-border bg-white card-shadow overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 text-white p-7 md:p-9 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-molecular-dots-light opacity-40" aria-hidden />
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 15 }}
            className="relative size-20 rounded-full bg-white/15 border border-white/25 flex items-center justify-center mx-auto animate-pulse-ring"
          >
            <CircleCheck className="size-10" />
          </motion.div>
          <h1 className="relative text-xl md:text-2xl font-extrabold mt-4">
            سفارش شما ثبت شد
          </h1>
          <p className="relative text-brand-100 text-sm mt-2 leading-7">
            کد پیگیری را نگه دارید تا بتوانید وضعیت سفارش را بررسی کنید.
          </p>
        </div>

        {/* Order code */}
        <div className="p-6 md:p-8">
          {order && order.code === code ? (
            <>
              <div className="flex items-center justify-between rounded-2xl bg-navy-50 border border-border px-5 py-4">
                <div>
                  <p className="text-[12px] text-navy-400 mb-1">کد پیگیری سفارش</p>
                  <p className="text-xl font-extrabold text-navy-900 tracking-wide" dir="ltr">{order.code}</p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(order.code);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1600);
                  }}
                  className="h-10 px-4 rounded-xl bg-navy-900 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-navy-800 transition-colors"
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? "کپی شد" : "کپی کد"}
                </button>
              </div>

              {/* Status timeline */}
              <div className="mt-7">
                <p className="text-sm font-bold text-navy-800 mb-4">وضعیت سفارش</p>
                <ol className="flex items-start justify-between relative">
                  <div className="absolute top-[13px] inset-x-6 h-0.5 bg-navy-100 -z-0" aria-hidden>
                    <div
                      className="h-full bg-brand-600 transition-all duration-700"
                      style={{ width: `${(statusIndex / (orderStatusFlow.length - 1)) * 100}%` }}
                    />
                  </div>
                  {orderStatusFlow.map((s, i) => {
                    const done = i <= statusIndex;
                    return (
                      <li key={s} className="relative z-10 flex flex-col items-center gap-2 w-1/4 text-center">
                        <span
                          className={cn(
                            "size-7 rounded-full flex items-center justify-center border-2 transition-colors",
                            done
                              ? "bg-brand-600 border-brand-600 text-white"
                              : "bg-white border-navy-200 text-navy-300"
                          )}
                        >
                          {done ? <Check className="size-3.5" /> : <span className="size-1.5 rounded-full bg-current" />}
                        </span>
                        <span className={cn("text-[11px] font-bold", done ? "text-brand-700" : "text-navy-300")}>
                          {orderStatusLabels[s]}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Summary */}
              <div className="mt-7 rounded-2xl border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <tbody>
                    <tr className="border-b border-border bg-navy-50/50">
                      <td className="px-4 py-3 text-navy-500">نام خریدار</td>
                      <td className="px-4 py-3 font-bold text-navy-900 text-left">{order.customerName}</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3 text-navy-500">تاریخ ثبت</td>
                      <td className="px-4 py-3 font-bold text-navy-900 text-left">{formatDateTimeFa(order.createdAt)}</td>
                    </tr>
                    <tr className="border-b border-border bg-navy-50/50">
                      <td className="px-4 py-3 text-navy-500">مبلغ نهایی</td>
                      <td className="px-4 py-3 font-extrabold text-brand-700 text-left">
                        {formatNumberFa(order.total)} تومان
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-navy-500">تعداد اقلام</td>
                      <td className="px-4 py-3 font-bold text-navy-900 text-left">
                        {order.items?.length?.toLocaleString("fa-IR")} قلم
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          ) : code ? (
            <div className="rounded-2xl bg-navy-50 border border-border px-5 py-4">
              <p className="text-[12px] text-navy-400 mb-1">کد پیگیری سفارش</p>
              <p className="text-xl font-extrabold text-navy-900 tracking-wide" dir="ltr">
                {code}
              </p>
              <p className="text-[12px] text-navy-500 mt-2 leading-6">
                برای دیدن جزئیات، با این کد به بخش «پیگیری سفارش» بروید.
              </p>
            </div>
          ) : (
            <EmptyState
              title="کد سفارش را پیدا نکردیم"
              description="کد را بررسی کنید یا از بخش «سفارش‌های من» وضعیت سفارش را ببینید."
              icon={<PackageSearch className="size-9" />}
            />
          )}

          {/* Actions */}
          <div className="grid sm:grid-cols-3 gap-2 mt-7">
            <button
              onClick={() => navigate("/track-order")}
              className="h-12 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <PackageSearch className="size-4.5" />
              پیگیری سفارش
            </button>
            <button
              onClick={() => navigate("/products")}
              className="h-12 rounded-xl border border-border text-navy-700 font-bold text-sm flex items-center justify-center gap-2 hover:border-navy-400 transition-colors"
            >
              <ShoppingBag className="size-4.5" />
              ادامه خرید
            </button>
            <button
              onClick={() => navigate("/")}
              className="h-12 rounded-xl border border-border text-navy-700 font-bold text-sm flex items-center justify-center gap-2 hover:border-navy-400 transition-colors"
            >
              <Home className="size-4.5" />
              صفحه اصلی
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Track order page                                                    */
/* ------------------------------------------------------------------ */

export function TrackOrderPage() {
  const { query } = useHashRoute();
  const [phone, setPhone] = useState("");
  const [enteredCode, setCode] = useState<string | null>(null);
  const code = enteredCode ?? query.get("code") ?? "";
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [orders, setOrders] = useState<OrderLike[]>([]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSearched(false);
    try {
      const params = new URLSearchParams();
      if (code.trim()) params.set("code", code.trim().toUpperCase());
      if (phone.trim()) params.set("phone", phone.trim());
      const res = await fetch(`/api/orders?${params.toString()}`);
      const data = await res.json();
      if (data.ok) setOrders(data.orders);
      setSearched(true);
    } catch {
      setOrders([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-8">
        <span className="inline-flex items-center justify-center size-14 rounded-2xl bg-navy-900 text-brand-300 mb-4">
          <PackageSearch className="size-7" />
        </span>
        <h1 className="text-2xl font-extrabold text-navy-900">پیگیری سفارش</h1>
        <p className="text-sm text-navy-500 mt-2 leading-7">
          کد سفارش یا شمارهٔ موبایلی را که با آن خرید کرده‌اید وارد کنید.
        </p>
      </div>

      <form onSubmit={submit} className="rounded-2xl border border-border bg-white card-shadow p-5 md:p-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">کد سفارش</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              dir="ltr"
              placeholder="NF-123456"
              className="w-full h-11 rounded-xl border border-input px-3.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-navy-600 mb-1.5 block">شماره موبایل</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              dir="ltr"
              placeholder="09xxxxxxxxx"
              className="w-full h-11 rounded-xl border border-input px-3.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading || (!code.trim() && !phone.trim())}
          className="w-full h-12 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm flex items-center justify-center gap-2 mt-5 transition-colors disabled:opacity-50"
        >
          {loading ? "در حال جستجو…" : "جستجوی سفارش"}
        </button>
      </form>

      {/* Results */}
      {searched && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <EmptyState
              title="سفارشی با این مشخصات پیدا نشد"
              description="کد سفارش یا شمارهٔ موبایلتان را بررسی کنید و دوباره جست‌وجو کنید."
              icon={<PackageSearch className="size-9" />}
            />
          ) : (
            orders.map((o) => {
              const statusIndex = orderStatusFlow.indexOf(o.status as (typeof orderStatusFlow)[number]);
              return (
                <div key={o.code} className="rounded-2xl border border-border bg-white card-shadow overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-navy-50/60">
                    <div>
                      <p className="text-sm font-extrabold text-navy-900" dir="ltr">{o.code}</p>
                      <p className="text-[11px] text-navy-400 mt-0.5">{formatDateTimeFa(o.createdAt)}</p>
                    </div>
                    <span className="rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-[12px] font-bold px-3 py-1.5">
                      {orderStatusLabels[o.status]}
                    </span>
                  </div>

                  {/* Timeline */}
                  <div className="px-5 py-5">
                    <ol className="flex items-start justify-between relative">
                      <div className="absolute top-[13px] inset-x-6 h-0.5 bg-navy-100" aria-hidden>
                        <div
                          className="h-full bg-brand-600"
                          style={{ width: `${Math.max(0, (statusIndex / (orderStatusFlow.length - 1)) * 100)}%` }}
                        />
                      </div>
                      {orderStatusFlow.map((s, i) => {
                        const done = i <= statusIndex && o.status !== "cancelled";
                        return (
                          <li key={s} className="relative z-10 flex flex-col items-center gap-1.5 w-1/4 text-center">
                            <span
                              className={cn(
                                "size-7 rounded-full flex items-center justify-center border-2",
                                done
                                  ? "bg-brand-600 border-brand-600 text-white"
                                  : "bg-white border-navy-200 text-navy-300"
                              )}
                            >
                              {done ? <Check className="size-3.5" /> : <span className="size-1.5 rounded-full bg-current" />}
                            </span>
                            <span className={cn("text-[10.5px] font-bold", done ? "text-brand-700" : "text-navy-300")}>
                              {orderStatusLabels[s]}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Items */}
                  <ul className="px-5 pb-4 space-y-2">
                    {o.items?.map((it, i) => (
                      <li key={i} className="flex items-center justify-between text-[12.5px]">
                        <span className="font-bold text-navy-700 line-clamp-1">
                          {it.productName} <span className="text-navy-400 font-medium">({it.packageLabel} × {it.qty.toLocaleString("fa-IR")})</span>
                        </span>
                        <span className="text-navy-500 whitespace-nowrap">{formatNumberFa(it.unitPrice * it.qty)} تومان</span>
                      </li>
                    ))}
                  </ul>
                  <div className="px-5 py-3 border-t border-border bg-navy-50/50 flex items-center justify-between">
                    <span className="text-[13px] font-bold text-navy-700">مبلغ کل</span>
                    <span className="text-[15px] font-extrabold text-brand-700">{formatNumberFa(o.total)} تومان</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
