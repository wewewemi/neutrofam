"use client";

import { MapPin, ArrowRight } from "lucide-react";
import { useHydrated } from "@/lib/stores";
import { navigate, goBack } from "@/lib/router";
import { Breadcrumbs } from "@/components/shared/ui-bits";
import { AddressFormCard } from "@/components/shared/address-form";

/* ------------------------------------------------------------------ */
/* Add-address page — the standalone host of the shared AddressFormCard */
/* (kept for the account addresses flow and direct links). Checkout no  */
/* longer navigates here: it opens the same form as an in-page modal.   */
/* Saves into the persisted addresses store and returns to the caller   */
/* (default: account addresses list) with ?select= pre-selection.       */
/* ------------------------------------------------------------------ */

export function AddressFormPage() {
  const hydrated = useHydrated();

  /* ?redirect= keeps the caller in the loop; only same-app hash paths
     are accepted */
  const rawRedirect = typeof window !== "undefined"
    ? new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("redirect")
    : null;
  const redirectTo =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/account/addresses";

  if (!hydrated) {
    return <div className="max-w-7xl mx-auto px-4 py-8"><div className="skeleton-shimmer h-64 rounded-2xl" /></div>;
  }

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
        <AddressFormCard
          /* hand the freshly added address back to the caller: the target
             page reads ?select= and pre-selects it */
          onSaved={(address) => {
            const glue = redirectTo.includes("?") ? "&" : "?";
            navigate(`${redirectTo}${glue}select=${encodeURIComponent(address.id)}`);
          }}
          onCancel={() => goBack()}
        />
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-navy-400 mt-4">
        <MapPin className="size-3.5 shrink-0 text-brand-600" />
        پس از ذخیره، این آدرس در فهرست «آدرس‌های من» هم قابل مدیریت است.
      </p>
    </div>
  );
}
