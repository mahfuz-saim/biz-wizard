"use client";

import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import { useT } from "@/i18n/useT";
import { useShop } from "@/store/useShopStore";
import { cn } from "./ui";

/** Toasts: top-centre on mobile, top-right on desktop. Confirm actions get an Undo link. */
export function Toaster() {
  const toasts = useShop((s) => s.toasts);
  const dismiss = useShop((s) => s.dismissToast);
  const undo = useShop((s) => s.undo);
  const { t } = useT();
  if (!toasts.length) return null;
  // One toast at a time, at the top so it never covers sheet buttons.
  return (
    <div className="pointer-events-none fixed inset-x-0 top-2 z-[60] flex flex-col items-center gap-2 px-3 lg:top-5 lg:right-6 lg:left-auto lg:w-[400px] lg:items-end lg:px-0" aria-live="polite">
      {toasts.slice(-1).map((tst) => (
        <div
          key={tst.id}
          className={cn(
            "animate-toast-in pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-sm text-white shadow-lg",
            tst.tone === "warn" ? "bg-[#5a2a0c]" : "bg-[#18231f]",
          )}
        >
          {tst.tone === "warn" ? <AlertTriangle size={18} className="shrink-0 text-amber-300" /> : <CheckCircle2 size={18} className="shrink-0 text-emerald-300" />}
          <span className="flex-1 leading-snug">{tst.message}</span>
          {tst.undoId && (
            <button
              onClick={() => {
                undo(tst.undoId!);
                dismiss(tst.id);
              }}
              className="min-h-10 rounded-lg px-2 font-bold text-emerald-300 underline-offset-2 hover:underline"
            >
              {t("common.undo")}
            </button>
          )}
          <button onClick={() => dismiss(tst.id)} className="-mr-1 flex size-8 items-center justify-center text-white/60" aria-label={t("common.close")}>
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
