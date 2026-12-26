/* NEUTROFAM — Formulation calculation engine (pure functions, shared by
   client calculator and server API).

   Precision strategy: every quantity is quantized to whole grams and all
   proportional math distributes integer grams with the largest-remainder
   method, so
     Σ(required grams) === requested grams           (exact, no float drift)
     Σ(percent × 100)  === 100                       (exact at 2 decimals)
   and no floating-point artifacts (0.1+0.2 ≠ 0.3) can ever reach the UI. */

import type { Product } from "@/lib/types";
import { getKgPrice } from "@/lib/pricing";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface FormulationIngredient {
  productId: string;
  qtyKg: number;
}

export interface CalcRow {
  productId: string;
  /** base-recipe amount, kg */
  qtyKg: number;
  /** percent of total batch, 2 decimals, Σ = 100 */
  percent: number;
  /** required grams for the requested batch (integer) */
  requiredGrams: number;
  /** requiredGrams / 1000 — Σ rows === requested kg exactly */
  requiredKg: number;
  /** Toman per kg (derived from existing package prices) */
  kgPrice: number | null;
  /** line cost in Toman (rounded), null when product missing */
  lineTotal: number | null;
}

export interface StockRow {
  productId: string;
  availableKg: number | null;
  requiredKg: number;
  ok: boolean;
  product: Product | null;
}

export interface CalcResult {
  rows: CalcRow[];
  stock: StockRow[];
  /** Σ requiredKg — exact grams/1000 */
  totalKg: number;
  /** Σ lineTotal (Toman) */
  totalPrice: number;
  allInStock: boolean;
}

export const GRAMS_PER_KG = 1000;
/** sanity bounds for quantities (kg) */
export const MIN_QTY_KG = 0.001; // 1 gram
export const MAX_QTY_KG = 100000;

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export function normalizeQtyKg(v: unknown): number | null {
  const n = typeof v === "string" ? Number(v) : (v as number);
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  // quantize to whole grams; reject anything finer than 1 gram
  const grams = Math.round(n * GRAMS_PER_KG);
  if (grams < Math.round(MIN_QTY_KG * GRAMS_PER_KG) || grams > Math.round(MAX_QTY_KG * GRAMS_PER_KG)) {
    return null;
  }
  const back = grams / GRAMS_PER_KG;
  // reject values that carry more precision than grams (e.g. 0.0005 kg)
  if (Math.abs(n - back) > 1e-9) return null;
  return back;
}

export function validateRequestedKg(v: unknown): string | null {
  const n = typeof v === "string" ? Number(v) : (v as number);
  if (typeof n !== "number" || !Number.isFinite(n) || n <= 0) {
    return "عدد بزرگ‌تر از صفر وارد کنید.";
  }
  if (n < MIN_QTY_KG) {
    return "حداقل مقدار مجاز ۱ گرم است.";
  }
  if (n > MAX_QTY_KG) {
    return "حداکثر مقدار مجاز ۱۰۰٬۰۰۰ کیلوگرم است.";
  }
  const grams = Math.round(n * GRAMS_PER_KG);
  if (Math.abs(n - grams / GRAMS_PER_KG) > 1e-9) {
    return "مقدار را تا سه رقم اعشار بنویسید. برای نمونه، ۲٫۵ یا ۰٫۲۵ کیلوگرم.";
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Percentages — largest remainder so Σ percent === 100 (2 decimals)   */
/* ------------------------------------------------------------------ */

export function computePercentInts(qtys: number[]): number[] {
  const total = qtys.reduce((a, b) => a + b, 0);
  if (total <= 0) return qtys.map(() => 0);
  const SCALE = 10000; // hundredths of a percent
  const exact = qtys.map((q) => (q / total) * SCALE);
  const floors = exact.map(Math.floor);
  let diff = Math.round(SCALE - floors.reduce((a, b) => a + b, 0));
  const order = exact
    .map((e, i) => ({ i, frac: e - Math.floor(e) }))
    .sort((a, b) => b.frac - a.frac);
  const out = [...floors];
  let k = 0;
  while (diff > 0) {
    out[order[k % order.length].i] += 1;
    diff -= 1;
    k += 1;
  }
  return out;
}

export function computePercentages(qtys: number[]): number[] {
  return computePercentInts(qtys).map((h) => h / 100);
}

/* ------------------------------------------------------------------ */
/* Gram-safe proportional scaling                                      */
/* ------------------------------------------------------------------ */

/** Distribute `totalGrams` across weights with the largest-remainder method.
    Σ result === totalGrams exactly. */
function distributeGrams(totalGrams: number, weights: number[]): number[] {
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0 || totalGrams <= 0) return weights.map(() => 0);
  const exact = weights.map((w) => (w / total) * totalGrams);
  const floors = exact.map(Math.floor);
  let diff = Math.round(totalGrams - floors.reduce((a, b) => a + b, 0));
  const order = exact
    .map((e, i) => ({ i, frac: e - Math.floor(e) }))
    .sort((a, b) => b.frac - a.frac);
  const out = [...floors];
  let k = 0;
  while (diff > 0) {
    out[order[k % order.length].i] += 1;
    diff -= 1;
    k += 1;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Main calculator                                                     */
/* ------------------------------------------------------------------ */

export interface CalcOptions {
  /** lookup for pricing + stock; products come from the existing catalog */
  getProductById: (id: string) => Product | undefined;
  /** include per-line cost calculation */
  withPricing?: boolean;
}

export function calculateFormulation(
  ingredients: FormulationIngredient[],
  requestedKg: number,
  opts: CalcOptions
): CalcResult {
  const requestedGrams = Math.round(requestedKg * GRAMS_PER_KG);
  const weights = ingredients.map((i) => Math.round(i.qtyKg * GRAMS_PER_KG));
  const percentInts = computePercentInts(weights);
  const grams = distributeGrams(requestedGrams, weights);

  const rows: CalcRow[] = ingredients.map((ing, i) => {
    const product = opts.getProductById(ing.productId);
    const kgPrice = product ? getKgPrice(product) : null;
    const requiredKg = grams[i] / GRAMS_PER_KG;
    const lineTotal =
      opts.withPricing !== false && kgPrice !== null
        ? Math.round(kgPrice * requiredKg)
        : null;
    return {
      productId: ing.productId,
      qtyKg: ing.qtyKg,
      percent: percentInts[i] / 100,
      requiredGrams: grams[i],
      requiredKg,
      kgPrice,
      lineTotal,
    };
  });

  const stock: StockRow[] = rows.map((r) => {
    const product = opts.getProductById(r.productId) ?? null;
    const availableKg = product ? product.stockQty : null;
    const outOfStock = product?.stockStatus === "out_of_stock";
    const ok = !!product && !outOfStock && r.requiredKg <= (availableKg ?? 0);
    return { productId: r.productId, availableKg, requiredKg: r.requiredKg, ok, product };
  });

  const totalKg = rows.reduce((a, r) => a + r.requiredGrams, 0) / GRAMS_PER_KG;
  const totalPrice = rows.reduce((a, r) => a + (r.lineTotal ?? 0), 0);

  return {
    rows,
    stock,
    totalKg,
    totalPrice,
    allInStock: stock.every((s) => s.ok),
  };
}

/** Base batch total (kg) for a list of ingredients — gram-quantized. */
export function baseTotalKgOf(ingredients: FormulationIngredient[]): number {
  const grams = ingredients.reduce(
    (a, i) => a + (normalizeQtyKg(i.qtyKg) ?? 0) * GRAMS_PER_KG,
    0
  );
  return grams / GRAMS_PER_KG;
}
