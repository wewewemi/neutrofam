import { formatNumberFa } from "@/lib/format";

/* Fixed purchase bar above the bottom navigation (mobile/tablet only).
   Fully responsive: tighter padding and compact type on narrow screens,
   slightly roomier on sm+; the child (add button / qty stepper) is
   content-sized and shrink-protected so the price column never collapses
   even at 320 px. */
export function MobileCartBar({ amount, caption, children }: {
  amount: number | null;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <div data-mobile-cart-bar className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] md:bottom-0 md:pb-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex items-center justify-between gap-2 sm:gap-3 border-t border-border bg-white px-3 sm:px-4 py-2 sm:py-3 shadow-[0_-4px_16px_rgba(16,42,67,0.08)] lg:hidden">
      <div className="min-w-0 text-[11px] sm:text-xs text-navy-600" aria-live="polite">
        <p className="truncate leading-4 sm:leading-5">{caption}</p>
        <p className="mt-0.5 whitespace-nowrap">
          <strong className="text-[15px] sm:text-lg text-navy-900">{amount === null ? "—" : formatNumberFa(amount)}</strong>{" "}
          <span className="text-[10px] sm:text-[11px] font-bold text-navy-500">تومان</span>
        </p>
      </div>
      {children}
    </div>
  );
}
