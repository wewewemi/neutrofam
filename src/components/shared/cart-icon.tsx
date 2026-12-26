"use client";

import { ShoppingBag } from "lucide-react";
import { toFa } from "@/lib/format";
import { useCartCount, useHydrated } from "@/lib/stores";

export function CartIcon({ className }: { className: string }) {
  const count = useCartCount();
  const hydrated = useHydrated();

  return (
    <span className="relative inline-flex">
      <ShoppingBag className={className} aria-hidden />
      {hydrated && count > 0 && (
        <span className="absolute -left-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-700 px-1 text-[10px] font-extrabold text-white shadow-sm">
          {toFa(count)}
        </span>
      )}
    </span>
  );
}
