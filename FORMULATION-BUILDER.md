# NEUTROFAM — Custom Formulation Builder (فرمولاسازی سفارشی)

Industrial material formulation builder & smart recipe calculator, fully
integrated into the existing NEUTROFAM storefront.

## What was added

| Area | Detail |
| --- | --- |
| Database | `Formulation` + `FormulationItem` Prisma models (SQLite, `db/custom.db`), `@@unique([formulationId, productId])` prevents duplicate materials |
| Calculation engine | `src/lib/formulation-calc.ts` — gram-quantized integer distribution (largest-remainder) so Σ ingredients === requested amount exactly; percentages fixed to 2 decimals with Σ = 100; no floating-point drift |
| Pricing | `src/lib/pricing.ts` — per-kg price derived from the existing per-package catalog prices (best-value package ÷ kg). No hardcoded prices anywhere |
| Inventory | Real-time per-ingredient stock check in the calculator UI (uses existing `stockQty`/`stockStatus`), cart-level warnings, and a mandatory server-side recheck in `POST /api/orders` (aggregate across formulation lines + regular weight packages of the same material) before an order is finalized |
| API | `GET/POST /api/formulations`, `GET/PUT/DELETE /api/formulations/[id]` (id or slug). Admin capabilities protected by `FORMULATION_ADMIN_KEY` (unset = open demo mode) |
| Customer UI | `#/formulations` (list) and `#/formulations/<slug>` (live calculator: g/kg units, instant recalculation without reload, per-ingredient %, cost and stock, one-click add of the whole batch) |
| Cart | `CartLine` extended with optional `unit: "kg"` + `formulation` reference. Formulation lines are grouped under a formulation header in the cart and checkout summary, priced per kg, editable in kg |
| Checkout | Existing checkout flow unchanged; formulation lines carry `formulation: {slug, name, requestedQty}` into the order payload, preserved in `Order.items` JSON |

## Precision guarantees

- Requested amount is quantized to whole grams (max precision 1 g, range 1 g … 100,000 kg).
- Ingredient amounts are distributed in integer grams using the largest-remainder method → the sum of all ingredients equals the requested amount exactly.
- Percentages are computed in hundredths of a percent (largest remainder) → they always sum to exactly 100.
- All prices are integers (Toman), rounded per line.

## Validation rules (client + server)

- Quantity must be a positive number ≤ 100,000 kg with at most 3 decimals.
- Volume-only products (sold in liters) cannot be formulation ingredients.
- The same product cannot appear twice in one formulation.
- Tampered per-kg prices on formulation lines are rejected at order time (409).
- Overselling (required kg > `stockQty`, or `out_of_stock`) is rejected at order time (409) naming the exact material and amounts — including mixed carts where the same material is also ordered in regular packages.

## Running

```bash
bun install
DATABASE_URL="file:$(pwd)/db/custom.db" bun run db:generate   # already generated
bun run dev          # http://localhost:3000
```

Routes: `#/formulations`, `#/formulations/<slug>`.

To protect administrative API operations, set `FORMULATION_ADMIN_KEY=<secret>` in the environment
and send it as the `x-admin-key` header.

## Files

New:
- `prisma/schema.prisma` (Formulation, FormulationItem models added)
- `src/lib/pricing.ts`, `src/lib/formulation-calc.ts`, `src/lib/formulations-server.ts`
- `src/app/api/formulations/route.ts`, `src/app/api/formulations/[id]/route.ts`
- `src/components/pages/formulations-page.tsx`

Modified:
- `src/lib/types.ts`, `src/lib/stores/index.ts`
- `src/app/api/orders/route.ts` (availability recheck)
- `src/app/page.tsx`, `src/components/layout/header.tsx`, `src/components/layout/mobile-drawer.tsx`
- `src/components/pages/cart-page.tsx`, `src/components/pages/checkout-page.tsx`

## Verification

An end-to-end suite (seed → list → CRUD → validation → deactivate → order
recheck → delete → cleanup) passes 29/29 checks; manual UI walkthrough covers
calculator precision (3.333 kg → exact gram distribution), stock blocking
(360 kg needed vs 340 kg available → add-to-cart disabled), mixed-cart
overselling (4280 kg demanded vs 4200 kg in stock → 409), price tampering
(409) and a full checkout through the payment simulation (order NF-600362).
