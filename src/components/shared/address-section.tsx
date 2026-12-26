"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, MapPin, Plus, Trash2, Truck, X } from "lucide-react";
import { useAuth } from "@/lib/stores";
import { requireLogin } from "@/lib/auth-guard";
import { toFa } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AddressFormCard } from "@/components/shared/address-form";

interface AddressSelection {
  selectedId?: string;
  onSelect: (id: string) => void;
  error?: string;
}

export function AddressSection({ selection }: { selection?: AddressSelection }) {
  const addresses = useAuth((s) => s.addresses);
  const removeAddress = useAuth((s) => s.removeAddress);
  const setDefaultAddress = useAuth((s) => s.setDefaultAddress);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const closeAddressModal = () => setAddressModalOpen(false);

  useEffect(() => {
    if (!addressModalOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAddressModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [addressModalOpen]);

  return (
    <section className="rounded-2xl border border-border bg-white card-shadow p-4 sm:p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-extrabold text-navy-900">
          {selection ? <Truck className="size-4.5 text-brand-600" /> : <MapPin className="size-4.5 text-brand-600" />}
          {selection ? "آدرس تحویل" : "آدرس‌های ذخیره‌شده"}
        </h2>
        <button
          type="button"
          onClick={() => {
            if (requireLogin()) setAddressModalOpen(true);
          }}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 text-xs font-bold text-brand-800 transition-colors hover:bg-brand-100"
        >
          <Plus className="size-3.5" />
          افزودن آدرس جدید
        </button>
      </div>
      {selection?.error && (
        <p className="mb-4 text-xs font-bold text-rose-600" data-checkout-error>
          {selection.error} — برای ادامه، یکی از آدرس‌ها را انتخاب کنید یا آدرس جدید اضافه کنید.
        </p>
      )}

      {addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-navy-200 bg-navy-50/50 px-4 py-8 text-center">
          <MapPin className="mx-auto size-8 text-navy-300" />
          <p className="mt-2.5 text-sm font-bold text-navy-700">هنوز آدرسی ثبت نشده است</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((address) => {
            const active = selection ? selection.selectedId === address.id : address.isDefault;
            const cardClass = cn(
              "min-w-0 rounded-xl border p-4 text-start transition-colors",
              active ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600" : "border-border hover:border-brand-400"
            );
            const details = (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-navy-900">
                    {address.title}
                    {address.isDefault && (
                      <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-800">
                        پیش‌فرض
                      </span>
                    )}
                  </p>
                  {active && (
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                      <Check className="size-3" aria-hidden />
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-6 text-navy-500">
                  {address.province}، {address.city}
                  {address.postalCode ? ` — کد پستی ${toFa(address.postalCode)}` : ""}
                </p>
                <p className="mt-1 text-[13px] leading-6 text-navy-700 [overflow-wrap:anywhere]">{address.fullAddress}</p>
              </>
            );

            return selection ? (
              <button
                key={address.id}
                type="button"
                onClick={() => selection.onSelect(address.id)}
                aria-pressed={active}
                className={cardClass}
              >
                {details}
              </button>
            ) : (
              <div key={address.id} className={cn(cardClass, "flex flex-col")}>
                {details}
                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                  {!address.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultAddress(address.id)}
                      className="text-xs font-bold text-brand-700 hover:underline"
                    >
                      انتخاب به‌عنوان پیش‌فرض
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeAddress(address.id)}
                    className="ms-auto flex size-9 items-center justify-center rounded-lg text-navy-500 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="حذف آدرس"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {addressModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-navy-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
            onClick={closeAddressModal}
            role="dialog"
            aria-modal="true"
            aria-label="افزودن آدرس جدید"
          >
            <motion.div
              initial={{ y: 60, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 60, opacity: 0, scale: 0.98 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="w-full sm:w-[min(620px,94vw)] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[92dvh] sm:max-h-[88dvh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag handle — mobile bottom-sheet affordance */}
              <div className="flex justify-center bg-white pt-2.5 sm:hidden" aria-hidden>
                <span className="h-1.5 w-10 rounded-full bg-navy-200" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-navy-50/60">
                <p className="flex items-center gap-2 text-sm font-bold text-navy-800">
                  <MapPin className="size-4 text-brand-600" />
                  افزودن آدرس جدید
                </p>
                <button
                  onClick={closeAddressModal}
                  className="size-9 rounded-full bg-white border border-border text-navy-500 hover:text-navy-900 flex items-center justify-center"
                  aria-label="بستن"
                >
                  <X className="size-4.5" />
                </button>
              </div>

              {/* Body — the shared card (no receiver-name field); after
                  saving, the new address is selected right away */}
              <div className="overflow-y-auto nice-scrollbar px-5 py-5 sm:px-6 sm:py-6">
                <AddressFormCard
                  onSaved={(address) => {
                    selection?.onSelect(address.id);
                    closeAddressModal();
                  }}
                  onCancel={closeAddressModal}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
