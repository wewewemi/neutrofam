import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/* POST /api/newsletter — subscribe email */
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    const clean = String(email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      return NextResponse.json(
        { ok: false, error: "ایمیل معتبر نیست." },
        { status: 400 }
      );
    }
    await db.newsletterSubscriber.upsert({
      where: { email: clean },
      update: {},
      create: { email: clean },
    });
    return NextResponse.json({ ok: true, message: "عضویت شما با موفقیت ثبت شد." });
  } catch (err) {
    console.error("[newsletter:POST]", err);
    return NextResponse.json(
      { ok: false, error: "خطا در ثبت عضویت." },
      { status: 500 }
    );
  }
}
