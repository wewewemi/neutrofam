/* NEUTROFAM — Server-side formulation helpers (API routes only).
   Bridges the Prisma Formulation models with the static product catalog
   (pricing, inventory) and the shared calculation engine. */

import { db } from "@/lib/db";
import { products, getProductById } from "@/lib/data/products";
import { getKgPrice, isWeightProduct } from "@/lib/pricing";
import {
  baseTotalKgOf,
  computePercentages,
  normalizeQtyKg,
  GRAMS_PER_KG,
} from "@/lib/formulation-calc";
import type {
  FormulationIngredient,
  FormulationView,
} from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Admin authorization                                                 */
/* ------------------------------------------------------------------ */

export interface AdminState {
  /** admin capabilities are protected by a server-side key */
  required: boolean;
  /** this request carries valid admin credentials */
  ok: boolean;
  /** demo mode = no FORMULATION_ADMIN_KEY configured (sandbox/demo) */
  demo: boolean;
}

export function getAdminState(req: Request): AdminState {
  const key = process.env.FORMULATION_ADMIN_KEY?.trim();
  if (!key) {
    return { required: false, ok: true, demo: true };
  }
  const header =
    req.headers.get("x-admin-key") ?? req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  return { required: true, ok: header === key, demo: false };
}

export function isAdminRequest(req: Request): boolean {
  return getAdminState(req).ok;
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export interface ValidatedInput {
  name: string;
  description: string;
  isActive: boolean;
  ingredients: FormulationIngredient[];
  /** optional admin-provided URL slug */
  slug?: string;
}

/** Validate a formulation payload; returns { value } or { error, status }. */
export function validateFormulationInput(
  body: unknown
): { value: ValidatedInput } | { error: string; status: number } {
  const b = (body ?? {}) as Record<string, unknown>;

  const name = String(b.name ?? "").trim();
  if (name.length < 2 || name.length > 120) {
    return { error: "نام فرمولاسیون باید بین ۲ تا ۱۲۰ کاراکتر باشد.", status: 400 };
  }

  const description = String(b.description ?? "").trim();
  if (description.length > 2000) {
    return { error: "توضیحات حداکثر می‌تواند ۲۰۰۰ کاراکتر باشد.", status: 400 };
  }

  let slug: string | undefined;
  if (b.slug !== undefined && String(b.slug).trim() !== "") {
    slug = String(b.slug).trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{2,59}$/.test(slug)) {
      return {
        error: "آدرس یکتا (slug) باید ۳ تا ۶۰ کاراکتر لاتین کوچک، رقم یا خط تیره باشد.",
        status: 400,
      };
    }
  }

  const rawIngredients = b.ingredients;
  if (!Array.isArray(rawIngredients) || rawIngredients.length === 0) {
    return { error: "فرمولاسیون باید حداقل یک ماده اولیه داشته باشد.", status: 400 };
  }
  if (rawIngredients.length > 60) {
    return { error: "حداکثر تعداد مواد اولیه ۶۰ مورد است.", status: 400 };
  }

  const seen = new Set<string>();
  const ingredients: FormulationIngredient[] = [];
  for (const raw of rawIngredients) {
    const item = (raw ?? {}) as Record<string, unknown>;
    const productId = String(item.productId ?? "").trim();
    const product = getProductById(productId);
    if (!product) {
      return { error: "یکی از مواد اولیه در فروشگاه پیدا نشد.", status: 400 };
    }
    if (!isWeightProduct(product)) {
      return {
        error: `«${product.name}» به‌صورت حجمی (لیتر) عرضه می‌شود و برای فرمولاسیون وزنی قابل استفاده نیست.`,
        status: 400,
      };
    }
    if (seen.has(productId)) {
      return {
        error: `ماده اولیه «${product.name}» بیش از یک بار در فرمول انتخاب شده است.`,
        status: 400,
      };
    }
    const qtyKg = normalizeQtyKg(item.qtyKg);
    if (qtyKg === null) {
      return {
        error: `مقدار «${product.name}» نامعتبر است؛ عددی مثبت با حداکثر دقت ۱ گرم وارد کنید.`,
        status: 400,
      };
    }
    seen.add(productId);
    ingredients.push({ productId, qtyKg });
  }

  const baseTotal = baseTotalKgOf(ingredients);
  if (baseTotal <= 0) {
    return { error: "مجموع مقادیر فرمول باید بزرگ‌تر از صفر باشد.", status: 400 };
  }
  if (baseTotal > 100000) {
    return { error: "مجموع فرمول پایه حداکثر می‌تواند ۱۰۰٬۰۰۰ کیلوگرم باشد.", status: 400 };
  }

  return {
    value: {
      name,
      description,
      isActive: b.isActive === undefined ? true : Boolean(b.isActive),
      ingredients,
      slug,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Slugs                                                               */
/* ------------------------------------------------------------------ */

export async function generateUniqueSlug(name: string): Promise<string> {
  const latin = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  let base = latin.length >= 3 ? latin : "formula";
  // avoid unbounded slugs
  if (base.length > 60) base = base.slice(0, 60).replace(/-$/, "");

  const exists = async (s: string) =>
    (await db.formulation.findUnique({ where: { slug: s } })) !== null;

  if (!(await exists(base))) return base;

  for (let i = 2; i < 200; i++) {
    const candidate = `${base}-${i}`;
    if (!(await exists(candidate))) return candidate;
  }
  // practically unreachable
  return `${base}-${Date.now().toString(36)}`;
}

/* ------------------------------------------------------------------ */
/* View builder                                                        */
/* ------------------------------------------------------------------ */

interface FormulationWithItems {
  id: string;
  slug: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  items: Array<{ productId: string; qtyKg: number; sortOrder: number }>;
}

export function buildFormulationView(
  f: FormulationWithItems
): FormulationView {
  const sorted = [...f.items].sort((a, b) => a.sortOrder - b.sortOrder);
  const ings = sorted.map((it) => ({ productId: it.productId, qtyKg: it.qtyKg }));
  const baseTotalKg = baseTotalKgOf(ings);
  const percents = computePercentages(sorted.map((it) => it.qtyKg));

  const ingredients = sorted.map((it, idx) => {
    const p = getProductById(it.productId);
    const kgPrice = p ? getKgPrice(p) : null;
    return {
      productId: it.productId,
      productName: p?.name ?? it.productId,
      englishName: p?.englishName ?? "",
      image: p?.image ?? "",
      slug: p?.slug ?? "",
      qtyKg: it.qtyKg,
      percent: percents[idx] ?? 0,
      kgPrice,
      availableKg: p ? p.stockQty : null,
      stockStatus: p?.stockStatus ?? ("out_of_stock" as const),
    };
  });

  const baseBatchPrice = ingredients.every((i) => i.kgPrice !== null)
    ? ingredients.reduce((a, i) => a + Math.round((i.kgPrice as number) * i.qtyKg), 0)
    : null;

  return {
    id: f.id,
    slug: f.slug,
    name: f.name,
    description: f.description,
    isActive: f.isActive,
    baseTotalKg,
    baseBatchPrice,
    ingredients,
    createdAt: f.createdAt.toISOString(),
    updatedAt: f.updatedAt.toISOString(),
  };
}

export function grams(kg: number): number {
  return Math.round(kg * GRAMS_PER_KG);
}

/** Re-export so routes can resolve ingredient lists from the catalog. */
export { products, getProductById };
