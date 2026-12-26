/* NEUTROFAM — Shared pricing / packaging helpers (client + server safe).
   Derives per-kilogram pricing from the existing per-package catalog prices.
   No price is ever hardcoded: everything is computed from product.packages. */

import type { Product, PackagingOption } from "@/lib/types";

/** Extract kilograms encoded in a package id like "pk-55kg" / "pk-500g".
    Volume-only packages ("pk-20lt") return null. */
export function packageKg(pkg: Pick<PackagingOption, "id">): number | null {
  const m = /^pk-(\d+(?:\.\d+)?)(kg|g|lt)$/.exec(pkg.id);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (m[2] === "kg") return n;
  if (m[2] === "g") return n / 1000;
  return null; // liters — volume, not weight
}

/** A product is "weight-sellable" when at least one package is sold by weight. */
export function isWeightProduct(p: Product): boolean {
  return p.packages.some((pkg) => packageKg(pkg) !== null);
}

/** Best-value price per kilogram (Toman), derived from the cheapest per-kg
    package (usually the largest one). Returns null for volume-only products. */
export function getKgPrice(p: Product): number | null {
  let best: number | null = null;
  for (const pkg of p.packages) {
    const kg = packageKg(pkg);
    if (kg === null || kg <= 0) continue;
    const perKg = Math.round(pkg.price / kg);
    if (best === null || perKg < best) best = perKg;
  }
  return best;
}

/** Kilograms of a specific package (for regular cart lines). */
export function lineKg(p: Product, packageId: string): number | null {
  const pkg = p.packages.find((x) => x.id === packageId);
  return pkg ? packageKg(pkg) : null;
}

/* ------------------------------------------------------------------ */
/* Weight formatting (Persian)                                         */
/* ------------------------------------------------------------------ */

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFaDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** Trim a decimal number to a stable display string (max 3 decimals, no
    trailing zeros, no float artifacts like 0.30000000000000004). */
export function formatDecimal(n: number, maxDecimals = 3): string {
  if (!Number.isFinite(n)) return "0";
  const fixed = n.toFixed(maxDecimals);
  return fixed.includes(".") ? fixed.replace(/\.?0+$/, "") : fixed;
}

/** "۱٫۵ کیلوگرم" / "۲۵۰ گرم" — auto unit for human-readable weights. */
export function formatWeightFa(kg: number): string {
  if (kg > 0 && kg < 1) {
    const grams = Math.round(kg * 1000);
    return `${toFaDigits(formatDecimal(grams, 0))} گرم`;
  }
  return `${toFaDigits(formatDecimal(kg).replace(".", "٫"))} کیلوگرم`;
}

/** Plain kg number with Persian digits and ٫ separator (for table cells). */
export function formatKgFa(kg: number): string {
  return toFaDigits(formatDecimal(kg).replace(".", "٫"));
}

/** Parse a user-typed decimal (accepts Persian/Arabic digits, ٫ and , as
    decimal separators) → number | null. */
export function parseDecimalInput(raw: string): number | null {
  const s = raw
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[٫,]/g, ".")
    .replace(/\s/g, "");
  if (!s || !/^\d*\.?\d*$/.test(s) || s === ".") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
