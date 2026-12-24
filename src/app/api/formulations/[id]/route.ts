import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  getAdminState,
  isAdminRequest,
  validateFormulationInput,
  buildFormulationView,
} from "@/lib/formulations-server";

/* GET /api/formulations/[id] — by id or slug (public for active ones) */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const key = decodeURIComponent(id);
    const admin = getAdminState(req);

    const row = await db.formulation.findFirst({
      where: { OR: [{ id: key }, { slug: key }] },
      include: { items: true },
    });

    if (!row || (!row.isActive && !admin.ok)) {
      return NextResponse.json(
        { ok: false, error: "فرمولاسیون مورد نظر پیدا نشد." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      adminProtected: admin.required,
      formulation: buildFormulationView(row),
    });
  } catch (err) {
    console.error("[formulations/[id]:GET]", err);
    return NextResponse.json(
      { ok: false, error: "خطا در دریافت فرمولاسیون." },
      { status: 500 }
    );
  }
}

/* PUT /api/formulations/[id] — update (admin) */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!isAdminRequest(req)) {
      return NextResponse.json(
        { ok: false, error: "برای ویرایش فرمولاسیون دسترسی مدیر لازم است." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = validateFormulationInput(body);
    if ("error" in parsed) {
      return NextResponse.json({ ok: false, error: parsed.error }, { status: parsed.status });
    }
    const input = parsed.value;

    const existing = await db.formulation.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "فرمولاسیون مورد نظر پیدا نشد." },
        { status: 404 }
      );
    }

    const updated = await db.$transaction(async (tx) => {
      await tx.formulationItem.deleteMany({ where: { formulationId: id } });
      return tx.formulation.update({
        where: { id },
        data: {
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
    });

    return NextResponse.json({ ok: true, formulation: buildFormulationView(updated) });
  } catch (err) {
    console.error("[formulations/[id]:PUT]", err);
    return NextResponse.json(
      { ok: false, error: "خطا در بروزرسانی فرمولاسیون." },
      { status: 500 }
    );
  }
}

/* DELETE /api/formulations/[id] — remove (admin); items cascade */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!isAdminRequest(req)) {
      return NextResponse.json(
        { ok: false, error: "برای حذف فرمولاسیون دسترسی مدیر لازم است." },
        { status: 403 }
      );
    }

    const existing = await db.formulation.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "فرمولاسیون مورد نظر پیدا نشد." },
        { status: 404 }
      );
    }

    await db.formulation.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[formulations/[id]:DELETE]", err);
    return NextResponse.json(
      { ok: false, error: "خطا در حذف فرمولاسیون." },
      { status: 500 }
    );
  }
}
