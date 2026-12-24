# Task 12-b — Blog & Policy Pages (NEUTROFAM)

Agent: 12-b
Status: COMPLETED

## Files created
1. `src/components/pages/blog-page.tsx` — `BlogPage`
   - Breadcrumbs (خانه > مجله نوتروفام), navy-900 header band with `bg-molecular-dots-light opacity-40`, tagline chip "شیمی در پسِ نوآوری".
   - Category filter chips (همه + unique categories from data), active = `bg-white text-brand-700`, inactive = `bg-white/10 border-white/15 text-navy-200`.
   - Featured card = first filtered article (horizontal grid md:grid-cols-2, cover h-64 md:h-full, category badge, meta row with UserRound/CalendarDays/Clock3, "مطالعه مقاله" primary Link to `/blog/{slug}`).
   - Remaining articles grid (md:2 / lg:3, h-44 cover with group-hover:scale-105, category+date row, line-clamp title/excerpt, formatRelativeFa + readMinutes footer).
   - EmptyState branch for zero results; newsletter mini band (brand-50, Link to /contact "تماس با ما").
   - framer-motion reveals on featured card, each grid item, newsletter band.

2. `src/components/pages/blog-post-page.tsx` — `BlogPostPage`
   - Slug via `useHashRoute()` + `route.path.replace("/blog/", "").replace(/^\//, "")`.
   - Not-found: EmptyState with primary-button Link back to /blog.
   - max-w-3xl layout: breadcrumbs incl. article title, category badge, title, meta card (author/date/readMinutes), cover `aspect-[1344/768]`, excerpt as brand-bordered intro block, sections (brand square h2, leading-9 paragraphs, Check-icon list items on navy-50/50), tag chips, navy author box with initial avatar + demo note, related products (grid-cols-2 ProductCard via relatedProductSlugs filtered with type guard), centered back-to-blog button.

3. `src/components/pages/policy-pages.tsx` — `PolicyLayout` + `PrivacyPage` / `ShippingPolicyPage` / `TermsPage`
   - Shared layout: breadcrumbs, navy header band, numbered cards (size-8 brand-50 badge with toFa(i+1)), amber demo-disclaimer note at bottom, motion reveals per card.
   - Privacy: 7 items (جمع‌آوری، استفاده، اشتراک‌گذاری، کوکی‌ها/localStorage، امنیت، حق حذف، کودکان).
   - Shipping: 8 items (تیپاکس پس‌کرایه، پست پیشتاز ۸۹ هزار، پیک تهران ۱۸۰ هزار، باربری تریلی؛ آماده‌سازی ۱ روز کاری؛ تحویل؛ بسته‌بندی ایمن؛ مرجوعی ۷ روزه؛ غیرقابل مرجوع؛ فرایند؛ هزینه‌ها).
   - Terms: 9 items (پذیرش، ماهیت دمو، اعتبار قیمت تا تأیید کارشناس، MOQ/استعلام عمده، پرداخت شبیه‌سازی‌شده، مالکیت معنوی، مسئولیت SDS/TDS، تغییر قوانین، قانون حاکم ایران).

## Notes for next agents
- Wire routes in the SPA switcher: `/blog`, `/blog/{slug}` (slug = `route.path.replace("/blog/", "")`), plus `/privacy`, `/shipping`, `/terms` for the three policy exports.
- Design tokens verified in `globals.css`: `bg-molecular-dots-light`, `card-shadow`, `hover:card-shadow-hover`, navy-100/200/300, brand-50/100/200 all exist.
- `@next/next/no-img-element` is not enabled in this repo's ESLint config — plain `<img>` needs no eslint-disable comment (added ones were removed to avoid unused-directive warnings).
- Persian digits everywhere via `toFa`; dates via `formatDateFa` (Jalali); relative dates via `formatRelativeFa`.

## Lint / type check
- `bun run lint`: no errors or warnings for the three files above.
- `bunx tsc --noEmit`: no errors in the three files above.
