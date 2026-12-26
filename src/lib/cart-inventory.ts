import { getProductById } from "@/lib/data/products";
import { isWeightProduct, lineKg, packageKg } from "@/lib/pricing";
import { GRAMS_PER_KG, MAX_QTY_KG, type FormulationIngredient } from "@/lib/formulation-calc";
import type { CartLine, Product } from "@/lib/types";

/** The requested batch replaces the existing group. Reserve other cart lines first. */
export function maxFormulationKg(ingredients: FormulationIngredient[], slug: string, lines: CartLine[]) {
  const baseGrams = ingredients.reduce((sum, item) => sum + Math.round(item.qtyKg * GRAMS_PER_KG), 0);
  if (!baseGrams) return 0;

  let limitGrams = MAX_QTY_KG * GRAMS_PER_KG;
  for (const item of ingredients) {
    const product = getProductById(item.productId);
    if (!product || product.stockStatus === "out_of_stock") return 0;

    const ingredientGrams = Math.round(item.qtyKg * GRAMS_PER_KG);
    if (ingredientGrams <= 0) return 0;
    let remaining = Math.floor(product.stockQty * GRAMS_PER_KG);
    for (const line of lines) {
      if (line.productId !== item.productId || line.formulation?.slug === slug) continue;
      const kg = line.unit === "kg" ? line.qty : (lineKg(product, line.packageId) ?? 0) * line.qty;
      remaining -= Math.round(kg * GRAMS_PER_KG);
    }
    limitGrams = Math.min(limitGrams, Math.floor(remaining * baseGrams / ingredientGrams));
  }
  return Math.max(0, limitGrams) / GRAMS_PER_KG;
}

export function stockUnit(product: Product) {
  if (isWeightProduct(product)) return "کیلوگرم";
  return product.packages.every(pack => pack.id.endsWith("lt")) ? "لیتر" : "بسته";
}

// Sum like units only. Mixed packages need a backend conversion for volume-to-mass.
export function cartIssue(lines: CartLine[]): string | null {
  const totals = new Map<string, number>();
  for (const line of lines) {
    const product = getProductById(line.productId);
    if (!product) return "یکی از محصولات دیگر در فروشگاه نیست. آن را از سبد حذف کنید.";
    const byWeight = line.unit === "kg";
    const pack = product.packages.find(p => p.id === line.packageId);
    if (!byWeight && !pack) return "بسته‌بندی انتخاب‌شده دیگر موجود نیست.";
    if (!Number.isFinite(line.qty) || (byWeight ? line.qty < 0.001 :
      !Number.isInteger(line.qty) || line.qty < product.minOrderQty)) return "مقدار سفارش را بررسی کنید.";
    const unit = stockUnit(product);
    const multiplier = byWeight ? 1 : unit === "کیلوگرم" ? packageKg(pack!) :
      unit === "لیتر" ? Number(pack!.id.slice(3, -2)) : 1;
    if (product.stockStatus === "out_of_stock" || product.stockQty <= 0)
      return product.name + " در حال حاضر موجود نیست.";
    if (multiplier === null) continue;
    const amount = (totals.get(product.id) || 0) + Math.round(multiplier * line.qty * 1000);
    if (amount > Math.round(product.stockQty * 1000))
      return product.name + " بیش از موجودی انبار است. حداکثر " + product.stockQty.toLocaleString("fa-IR") + " " + unit;
    totals.set(product.id, amount);
  }
  return null;
}
