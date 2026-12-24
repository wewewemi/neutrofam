import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  getAdminState,
  isAdminRequest,
  validateFormulationInput,
  generateUniqueSlug,
  buildFormulationView,
} from "@/lib/formulations-server";

/* GET /api/formulations — public list (active only unless ?all=1 for admins) */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all") === "1";
    const admin = getAdminState(req);

    const where = all && admin.ok ? {} : { isActive: true };
    const rows = await db.formulation.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      ok: true,
      adminProtected: admin.required,
      /** true when ?all=1 was honored (valid admin key / demo mode) */
      visibleAll: all && admin.ok,
      formulations: rows.map(buildFormulationView),
    });
  } catch (err) {
    console.error("[formulations:GET]", err);
    return NextResponse.json(
      { ok: false, error: "خطا در دریافت فهرست فرمولاسیون‌ها." },
      { status: 500 }
    );
  }
}

/* POST /api/formulations — create a formulation (admin) */
export async function POST(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json(
        { ok: false, error: "برای ایجاد فرمولاسیون دسترسی مدیر لازم است." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = validateFormulationInput(body);
    if ("error" in parsed) {
      return NextResponse.json({ ok: false, error: parsed.error }, { status: parsed.status });
    }
    const input = parsed.value;

    const baseTotalGrams = input.ingredients.reduce(
      (a, i) => a + Math.round(i.qtyKg * 1000),
      0
    );
    if (baseTotalGrams <= 0) {
      return NextResponse.json(
        { ok: false, error: "مجموع مقادیر فرمول باید بزرگ‌تر از صفر باشد." },
        { status: 400 }
      );
    }

    /* explicit admin slug (validated) or auto-generated from the name */
    let slug = input.slug;
    if (slug) {
      const taken = await db.formulation.findUnique({ where: { slug } });
      if (taken) {
        return NextResponse.json(
          { ok: false, error: "این آدرس یکتا (slug) قبلاً استفاده شده است." },
          { status: 409 }
        );
      }
    } else {
      slug = await generateUniqueSlug(input.name);
    }

    const created = await db.formulation.create({
      data: {
        slug,
        name: input.name,
        description: input.description,
        isActive: input.isActive,
        items: {
          create: input.ingredients.map((ing, idx) => ({
            productId: ing.productId,
            qtyKg: ing.qtyKg,
            sortOrder: idx,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(
      { ok: true, formulation: buildFormulationView(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("[formulations:POST]", err);
    return NextResponse.json(
      { ok: false, error: "خطا در ثبت فرمولاسیون." },
      { status: 500 }
    );
  }
}
