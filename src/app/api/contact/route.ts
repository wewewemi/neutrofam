import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/* POST /api/contact — save contact message */
export async function POST(req: NextRequest) {
  try {
    const { name, phone, email, subject, message } = await req.json();
    if (!name || !phone || !subject || !message) {
      return NextResponse.json(
        { ok: false, error: "نام، شمارهٔ تماس، موضوع و متن پیام را وارد کنید." },
        { status: 400 }
      );
    }
    await db.contactMessage.create({
      data: { name, phone, email: email || null, subject, message },
    });
    return NextResponse.json({
      ok: true,
      message: "پیام شما را دریافت کردیم. کارشناسان ما تا یک روز کاری با شما تماس می‌گیرند.",
    });
  } catch (err) {
    console.error("[contact:POST]", err);
    return NextResponse.json({ ok: false, error: "پیام ارسال نشد. لطفاً دوباره تلاش کنید." }, { status: 500 });
  }
}
