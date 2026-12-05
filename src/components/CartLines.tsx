"use client";

import { X } from "lucide-react";
import { useT } from "@/i18n/useT";

export interface CartLine {
  id: string;
  label: string;
  qty: number;
  unitPrice: number;
}

/** Desktop-only order summary shown at the top of the Sell / Buy side panel. */
export function CartLines({ lines, empty, onRemove }: { lines: CartLine[]; empty: string; onRemove: (id: string) => void }) {
  const { t, tk, num } = useT();
  const count = lines.reduce((s, l) => s + l.qty, 0);
  return (
    <div className="hidden lg:block">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-base font-bold">{t("cart.title")}</h2>
        {count > 0 && <span className="text-xs font-semibold text-ink-3">{t("common.items", { n: count })}</span>}
      </div>
      {lines.length === 0 ? (
        <p className="mb-4 rounded-xl border border-dashed border-line px-3 py-8 text-center text-sm text-ink-3">{empty}</p>
      ) : (
        <ul className="thin-scrollbar mb-3 max-h-[36vh] divide-y divide-line/70 overflow-y-auto pr-1">
          {lines.map((l) => (
            <li key={l.id} className="flex items-center gap-2 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{l.label}</div>
                <div className="text-xs text-ink-3 tabular">
                  {num(l.qty)} × {tk(l.unitPrice)}
                </div>
              </div>
              <span className="text-sm font-bold tabular">{tk(l.qty * l.unitPrice)}</span>
              <button
                onClick={() => onRemove(l.id)}
                aria-label={t("cart.remove")}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-3 hover:bg-bad-soft hover:text-bad"
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
