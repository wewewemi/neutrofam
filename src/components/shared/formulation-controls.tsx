"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { parseDecimalInput } from "@/lib/pricing";
import { GRAMS_PER_KG } from "@/lib/formulation-calc";
import { toEn } from "@/lib/format";
import { getProductById } from "@/lib/data/products";
import { cn } from "@/lib/utils";
import type { FormulationView } from "@/lib/types";

export function IngredientPackages({ productId }: { productId: string }) {
  const packages = getProductById(productId)?.packages;
  if (!packages?.length) return null;

  return (
    <span className="mt-1 block text-xs font-medium leading-5 text-navy-600 [overflow-wrap:anywhere]">
      {packages.map((pkg, index) => (
        <span key={pkg.id} className="inline-block max-w-full pe-1 last:pe-0">
          {pkg.label}{index < packages.length - 1 ? "، " : ""}
        </span>
      ))}
    </span>
  );
}

export function useFormulations() {
  const [items, setItems] = useState<FormulationView[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/formulations")
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        if (d.ok) setItems(d.formulations);
        else setError(true);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, []);

  return { items, error };
}

/* ------------------------------------------------------------------ */
/* Decimal quantity input (kg / g)                                     */
/* ------------------------------------------------------------------ */

export function KgQtyInput({
  value,
  onChange,
  unit,
  maxKg,
  onUnitChange,
  error,
  size = "md",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  unit: "kg" | "g";
  maxKg: number;
  onUnitChange?: (u: "kg" | "g") => void;
  error?: boolean;
  size?: "md" | "sm";
  className?: string;
}) {
  const max = unit === "g" ? Math.round(maxKg * GRAMS_PER_KG) : maxKg;
  const current = parseDecimalInput(value) ?? 0;
  const validInput = unit === "g" ? /^\d*$/ : /^\d*(?:[.,٫]\d{0,3})?$/;

  return (
    <div
      className={cn(
        "inline-flex items-stretch rounded-xl border overflow-hidden bg-white",
        className,
        error ? "border-rose-400 ring-2 ring-rose-100" : "border-input focus-within:ring-2 focus-within:ring-brand-500/40"
      )}
      dir="ltr"
    >
      <button
        type="button"
        aria-label="کاهش"
        className={cn(
          "flex items-center justify-center text-navy-600 hover:bg-navy-50 transition-colors disabled:opacity-40",
          size === "sm" ? "w-8" : "w-11"
        )}
        onClick={() => {
          const step = unit === "g" ? 100 : 0.1;
          const next = Math.max(unit === "g" ? 1 : 0.001, Number((current - step).toFixed(3)));
          onChange(String(next));
        }}
      >
        <Minus className="size-4" />
      </button>
      <input
        value={value}
        onChange={(e) => {
          const raw = e.target.value;
          if (validInput.test(toEn(raw))) onChange(raw);
        }}
        inputMode={unit === "g" ? "numeric" : "decimal"}
        aria-invalid={error}
        aria-label="مقدار موردنظر"
        className={cn(
          "min-w-0 flex-1 text-center font-extrabold text-navy-900 tabular-nums outline-none bg-white",
          size === "sm" ? "w-20 text-sm py-1.5" : "w-28 min-h-11 text-base py-2"
        )}
      />
      <button
        type="button"
        aria-label="افزایش"
        disabled={current >= max}
        className={cn(
          "flex items-center justify-center text-navy-600 hover:bg-navy-50 transition-colors disabled:opacity-40",
          size === "sm" ? "w-8" : "w-11"
        )}
        onClick={() => {
          const step = unit === "g" ? 100 : 0.1;
          onChange(String(Math.min(max, Number((current + step).toFixed(3)))));
        }}
      >
        <Plus className="size-4" />
      </button>
      <div className="flex items-stretch border-s border-input">
        {onUnitChange ? (["kg", "g"] as const).map((u) => (
          <button
            key={u}
            type="button"
            aria-pressed={unit === u}
            aria-label={u === "kg" ? "کیلوگرم" : "گرم"}
            onClick={() => onUnitChange(u)}
            className={cn(
              "min-w-10 px-2 text-xs font-extrabold transition-colors",
              unit === u ? "bg-brand-700 text-white" : "text-navy-600 hover:text-navy-800 bg-white"
            )}
          >
            {u === "kg" ? "kg" : "g"}
          </button>
        )) : <span className="px-2 self-center text-xs font-bold">{unit}</span>}
      </div>
    </div>
  );
}
