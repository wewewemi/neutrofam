import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getProductById } from "@/lib/data/products";
import { getKgPrice, lineKg } from "@/lib/pricing";
import { baseTotalKgOf, GRAMS_PER_KG } from "@/lib/formulation-calc";

function normalizePhoneDigits(input: unknown): string {
  return String(input ?? "")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[\s-]/g, "");
}

function generateOrderCode(): string {
  return `NF-${Math.floor(100000 + Math.random() * 900000)}`;
}

/* ------------------------------------------------------------------ */
/* Inventory recheck for formulation lines                             */
/* ------------------------------------------------------------------ */

interface IncomingItem {
  productId?: unknown;
  packageId?: unknown;
  qty?: unknown;
  unitPrice?: unknown;
  formulation?: unknown;
}

/** Verify — using the existing inventory data — that every material
    demanded by formulation lines (plus regular weight packages of the same
    materials) is available in stock before an order is finalized.
    Returns null when OK, or a Persian error naming the short materials. */
async function checkFormulationAvailability(items: IncomingItem[]): Promise<string | null> {
  const need = new Map<string, number>();
  const addNeed = (productId: string, kg: number) => {
    if (!productId || !Number.isFinite(kg) || kg <= 0) return;
    need.set(productId, (need.get(productId) ?? 0) + kg);
  };

  const regularLines: Array<{ productId: string; packageId: string; qty: number; unitPrice: number }> = [];

  for (const it of items) {
    const productId = String(it.productId ?? "");
    const qty = Number(it.qty) || 0;

    if (it.formulation && typeof it.formulation === "object") {
      const ref = it.formulation as { slug?: unknown; requestedQty?: unknown };
      const slug = String(ref.slug ?? "").trim();
      const product = getProductById(productId);

      // price integrity: per-kg price must come from the existing catalog,
      // never from the client
      const kgPrice = product ? getKgPrice(product) : null;
      if (kgPrice === null) {
        return `«${product?.name ?? productId}» برای فروش وزنی قابل استفاده نیست.`;
      }
      const sentUnitPrice = Math.round(Number(it.unitPrice) || 0);
      if (sentUnitPrice !== kgPrice) {
        return `قیمت «${product?.name ?? productId}» در سبد به‌روز نیست؛ لطفاً فرمولاسیون را دوباره به سبد اضافه کنید.`;
      }

      const f = slug
        ? await db.formulation.findFirst({
            where: { OR: [{ slug }, { id: slug }] },
            include: { items: true },
          })
        : null;

      if (f && f.items.length > 0) {
        // authoritative recompute: requestedQty × (ingredient share)
        const ings = f.items.map((fi) => ({ productId: fi.productId, qtyKg: fi.qtyKg }));
        const base = baseTotalKgOf(ings);
        const requested = Number(ref.requestedQty) || 0;
        if (base > 0 && requested > 0) {
          const ratio = requested / base;
          for (const ing of ings) {
            addNeed(ing.productId, Math.round(ing.qtyKg * ratio * GRAMS_PER_KG) / GRAMS_PER_KG);
          }
        }
      } else {
        // formulation deleted since it was added to the cart — fall back to
        // the per-line requirement computed by the calculator
        addNeed(productId, qty);
      }
    } else {
      regularLines.push({
        productId,
        packageId: String(it.packageId ?? ""),
        qty,
        unitPrice: Number(it.unitPrice) || 0,
      });
    }
  }

  // mixed carts: regular weight packages of the same materials count too
  for (const line of regularLines) {
    if (!need.has(line.productId)) continue;
    const product = getProductById(line.productId);
    if (!product) continue;
    const kg = lineKg(product, line.packageId);
    if (kg !== null) addNeed(line.productId, kg * line.qty);
  }

  if (need.size === 0) return null;

  const shortages: string[] = [];
  for (const [productId, requiredKg] of need) {
    const product = getProductById(productId);
    if (!product) continue;
    const available = product.stockQty;
    const out = product.stockStatus === "out_of_stock";
    if (out || requiredKg > available) {
      shortages.push(
        `«${product.name}» — موجودی انبار: ${available.toLocaleString("fa-IR")} کیلوگرم، مورد نیاز: ${Math.round(requiredKg * 1000) / 1000} کیلوگرم`
      );
    }
  }

  if (shortages.length === 0) return null;
  return `موجودی انبار برای این فرمولاسیون کافی نیست:\n${shortages.join("\n")}`;
}

/* POST /api/orders — create a new order */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      code,
      customerName,
      phone,
      email,
      companyName,
      province,
      city,
      address,
      postalCode,
      note,
      invoiceRequest,
      shippingMethod,
      paymentMethod,
      subtotal,
      discount,
      shippingCost,
      total,
      couponCode,
      items,
    } = body ?? {};

    const normalizedPhone = normalizePhoneDigits(phone);
    const normalizedCode = String(code || generateOrderCode()).toUpperCase();
    const method = paymentMethod === "online" ? "online" : "online";

    if (
      !String(customerName || "").trim() ||
      !normalizedPhone ||
      !String(province || "").trim() ||
      !String(city || "").trim() ||
      !String(address || "").trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { ok: false, error: "اطلاعات خریدار و نشانی تحویل را بررسی کنید." },
        { status: 400 }
      );
    }

    if (!/^09\d{9}$/.test(normalizedPhone)) {
      return NextResponse.json(
        { ok: false, error: "شماره موبایل معتبر نیست." },
        { status: 400 }
      );
    }

    /* smart inventory check — re-verify material availability right before
       the order is finalized (formulation + mixed-cart lines) */
    const availabilityError = await checkFormulationAvailability(
      Array.isArray(items) ? (items as IncomingItem[]) : []
    );
    if (availabilityError) {
      return NextResponse.json(
        { ok: false, error: availabilityError },
        { status: 409 }
      );
    }

    const order = await db.order.create({
      data: {
        code: normalizedCode,
        customerName: String(customerName).trim(),
        phone: normalizedPhone,
        email: email ? String(email).trim() : null,
        companyName: companyName ? String(companyName).trim() : null,
        province: String(province).trim(),
        city: String(city).trim(),
        address: String(address).trim(),
        postalCode: postalCode ? normalizePhoneDigits(postalCode) : null,
        note: note ? String(note).trim() : null,
        invoiceRequest: Boolean(invoiceRequest),
        shippingMethod: String(shippingMethod || "tipax"),
        paymentMethod: method,
        subtotal: Math.max(0, Math.round(Number(subtotal) || 0)),
        discount: Math.max(0, Math.round(Number(discount) || 0)),
        shippingCost: Math.max(0, Math.round(Number(shippingCost) || 0)),
        total: Math.max(0, Math.round(Number(total) || 0)),
        couponCode: couponCode ? String(couponCode).trim() : null,
        status: "processing",
        items: JSON.stringify(items),
      },
    });

    let parsedItems: unknown = [];
    try {
      parsedItems = JSON.parse(order.items);
    } catch {
      parsedItems = items;
    }

    return NextResponse.json({
      ok: true,
      order: { ...order, items: parsedItems },
    });
  } catch (err) {
    console.error("[orders:POST]", err);
    const message = err instanceof Error ? err.message : String(err);
    const isUnique =
      message.toLowerCase().includes("unique") ||
      message.toLowerCase().includes("constraint");
    return NextResponse.json(
      {
        ok: false,
        error: isUnique
          ? "کد سفارش تکراری است. لطفاً دوباره تلاش کنید."
          : "لطفاً وضعیت سفارش را در بخش «سفارش‌های من» بررسی کنید.",
        ...(process.env.NODE_ENV === "development" ? { detail: message } : {}),
      },
      { status: isUnique ? 409 : 500 }
    );
  }
}

/* GET /api/orders?phone=09...&code=NF-... — track orders */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = normalizePhoneDigits(searchParams.get("phone"));
    const code = searchParams.get("code")?.trim().toUpperCase() || "";

    if (!phone && !code) {
      return NextResponse.json(
        { ok: false, error: "شمارهٔ موبایل یا کد سفارش را وارد کنید." },
        { status: 400 }
      );
    }

    const where = {
      ...(phone ? { phone } : {}),
      ...(code ? { code } : {}),
    };

    const page = Number(searchParams.get("page") ?? 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > 1000000) {
      return NextResponse.json({ ok: false, error: "شماره صفحه نامعتبر است." }, { status: 400 });
    }
    const pageSize = 20;
    const [orders, totalCount] = await Promise.all([
      db.order.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      searchParams.has("page") ? db.order.count({ where }) : undefined,
    ]);

    const parsed = orders.map((o) => {
      let items: unknown = [];
      try {
        const parsedItems = JSON.parse(o.items);
        items = Array.isArray(parsedItems) ? parsedItems : [];
      } catch {
        items = [];
      }
      return { ...o, items };
    });

    return NextResponse.json({ ok: true, orders: parsed, totalCount, pageSize });
  } catch (err) {
    console.error("[orders:GET]", err);
    return NextResponse.json(
      { ok: false, error: "جست‌وجوی سفارش انجام نشد. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
