import { formatNumberFa } from "@/lib/format";

export function PurchaseBar({ amount, label, onClick, disabled, caption }: {
  amount: number;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  caption: string;
}) {
  return (
    <div className="mobile-action" aria-label={caption} role="region">
      <div className="min-w-0 text-xs text-navy-600" aria-live="polite">
        <span className="block truncate">{caption}</span>
        <strong className="text-base text-navy-900">{formatNumberFa(amount)}</strong> تومان
      </div>
      <button type="button" disabled={disabled} onClick={onClick}>{label}</button>
    </div>
  );
}
