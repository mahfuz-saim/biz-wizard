"use client";

import { Search, UserPlus } from "lucide-react";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import { useDerived, useShop } from "@/store/useShopStore";
import { HoldBadge, RiskBadge } from "./badges";
import { AddCustomerSheet } from "./sheets";
import { cn, inputClass, Sheet } from "./ui";

export function matchesName(x: { nameEn: string; nameBn: string }, q: string): boolean {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return x.nameEn.toLowerCase().includes(s) || x.nameBn.includes(q.trim());
}

/** Searchable customer picker with "+ New customer" that never leaves the sale. */
export function CustomerPicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (id: string) => void }) {
  const d = useDerived();
  const holds = useShop((s) => s.holds);
  const { t, tk, name } = useT();
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const list = d.customers.filter((c) => matchesName(c, q)).sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew) || b.due - a.due);

  return (
    <>
      <Sheet open={open && !adding} onClose={onClose} title={t("pick.title")} tall>
        <div className="sticky top-0 z-10 -mx-1 bg-card px-1 pb-3">
          <div className="relative">
            <Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
            <input className={cn(inputClass, "pl-10")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("pick.search")} autoFocus />
          </div>
          <button onClick={() => setAdding(true)} className="mt-2 flex min-h-12 w-full items-center gap-2 rounded-xl border border-dashed border-brand px-3 font-semibold text-brand hover:bg-brand-soft">
            <UserPlus size={18} /> {t("pick.new")}
          </button>
        </div>
        <ul className="divide-y divide-line/70">
          {list.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => {
                  onPick(c.id);
                  onClose();
                }}
                className="flex min-h-14 w-full items-center gap-3 py-2 text-left hover:bg-app"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft font-bold text-brand">{name(c).charAt(0)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{name(c)}</span>
                  <span className="block text-xs text-ink-3">{t("pick.dueLimit", { due: tk(c.due), limit: tk(c.creditLimit) })}</span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <RiskBadge risk={c.risk} />
                  {holds[c.id] && <HoldBadge />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
      <AddCustomerSheet
        open={adding}
        initialName={q}
        onClose={() => setAdding(false)}
        onAdded={(id) => {
          onPick(id);
          onClose();
        }}
      />
    </>
  );
}
