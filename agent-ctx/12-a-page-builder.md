# Task 12-a — Static Info Pages (About / Contact / FAQ)

Agent: 12-a
Date: 2025-06
Status: Completed

## Scope
Created 3 new client page components for the NEUTROFAM hash-based SPA. No existing files were modified; no dev server was run.

## Files created
1. `src/components/pages/about-page.tsx` — `AboutPage()`
   - Breadcrumbs (خانه > درباره نوتروفام)
   - Hero band: `rounded-3xl bg-navy-900` + `bg-molecular-dots-light` overlay, RTL two columns (text right / image left), tagline "شیمی در پسِ نوآوری", `/images/content/about-facility.png`, subtle "نمونه نمایشی" note at bottom of the band.
   - Stats row: 4 cards with lucide icons, Persian digits via `toFa()` (۱۰+ سال، ۴۵۰+ مشتری، ۱۲ گروه کاری، ۹۸٪ رضایت).
   - Story section: "داستان نوتروفام" + "از تأمین تا مشاوره فنی" with COA/SDS/TDS quality copy, `/images/content/quality-lab.png`.
   - Values grid: شفافیت فنی / تضمین اصالت / پاسخ‌گویی سریع / مسئولیت ایمنی.
   - Timeline: ۱۳۹۵ → ۱۳۹۸ → ۱۴۰۱ → ۱۴۰۳; horizontal (grid md:grid-cols-4, connected top line + dots) and vertical line on mobile.
   - Brands strip using `brands` from `@/lib/data/reference` (name + country cards).
   - CTA band `bg-brand-50 border-brand-200` with Link buttons to `/contact` and `/quotation`.

2. `src/components/pages/contact-page.tsx` — `ContactPage()`
   - Form (grid `lg:grid-cols-[1fr_380px]`): name*, tel phone* validated with `isValidIranPhone` (error "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)"), optional email regex, subject select (6 options), message* textarea rows=5.
   - Submit: POST `/api/contact` with `{ name, phone: normalizePhone(phone), email || undefined, subject, message }`; success → toast + reset; failure → `variant: "destructive"` toast with `data.error`; loader state on button.
   - Inline Persian field errors `text-[11px] text-rose-600 mt-1`, invalid inputs get `border-rose-400`.
   - Sidebar: info card (address/phone/email/hours with icon chips), quick links (استعلام قیمت عمده /track-order /faq), sales team card (3 units with names + داخلی ۱۰۱/۱۰۲/۱۰۳).
   - Map placeholder card `bg-navy-50 h-56` with `bg-molecular-dots` + "نمایش نقشه در نسخه نهایی فعال می‌شود".

3. `src/components/pages/faq-page.tsx` — `FaqPage()`
   - Centered header via `SectionTitle align="center"`.
   - Filter chips (همه/عمومی/سفارش/ارسال/فنی/پرداخت) → `useState<FaqFilter>`; active chip `bg-navy-900 text-white border-navy-900`.
   - shadcn Accordion (type="single" collapsible), item style `border rounded-xl mb-3 px-4 bg-white card-shadow`, trigger `text-sm font-bold text-navy-900 hover:no-underline text-right` (text-right overrides built-in text-left via cn merge for RTL), result count in Persian digits, keyed Accordion by filter to reset open item.
   - Bottom help band with تماس با ما / استعلام قیمت buttons.

## Conventions applied
- Wrapper `max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8`; cards `rounded-2xl border bg-white card-shadow p-5 md:p-6`; primary/secondary button + input tokens per design language.
- framer-motion reveals (`opacity: 0, y: 16`, `whileInView`, once, -40px) on max 6 blocks per page.
- Persian digits via `toFa()` from `@/lib/format` everywhere (no hardcoded western digits in copy).

## Verification
- `bun run lint`: zero errors/warnings in the 3 created files (remaining repo lint output refers to pre-existing files from other tasks).
- `bunx tsc --noEmit`: no type errors in the 3 created files.

## Notes for next agents
- Route registry (SPA switch in `src/app/page.tsx`) should map: `/about` → `AboutPage`, `/contact` → `ContactPage`, `/faq` → `FaqPage` (exports are named exports from these files).
- `/images/content/about-facility.png` and `/images/content/quality-lab.png` are referenced; only `cat-raw.png` existed in `public/images/content/` at build time of this task — image generation for these two is still pending.
- Contact page expects `POST /api/contact` (already exists at `src/app/api/contact/route.ts`, returns `{ ok, message? }` / `{ ok: false, error }`).
