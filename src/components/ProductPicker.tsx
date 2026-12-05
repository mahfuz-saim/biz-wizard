"use client";

import { Plus, Search } from "lucide-react";
import type { ReactNode } from "react";
import { useT } from "@/i18n/useT";
import type { LiveProduct } from "@/lib/derive";
import { useDerived } from "@/store/useShopStore";
import { matchesName } from "./CustomerPicker";
import { Button, cn, EmptyState, inputClass, Stepper } from "./ui";

/** Searchable product grid with + / − buttons. In sell mode quantity can't exceed stock. */
export function ProductPicker({
  mode,
  qty,
  setQty,
  query,
  setQuery,
  searchExtra,
  emptyAction,
}: {
  mode: "sell" | "buy";
  qty: Record<string, number>;
  setQty: (id: string, q: number) => void;
  query: string;
  setQuery: (q: string) => void;
  searchExtra?: ReactNode;
  emptyAction?: ReactNode;
}) {
  const d = useDerived();
  const { t } = useT();
  const list = d.products
    .filter((p) => matchesName(p, query))
    .sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew) || b.avgDailySales * b.sellPrice - a.avgDailySales * a.sellPrice);

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1 lg:max-w-xl">
          <Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
          <input className={cn(inputClass, "pl-10")} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("sell.search")} />
        </div>
        {searchExtra}
      </div>

      {d.products.length === 0 ? (
        <div className="mt-4">
          <EmptyState text={t("prods.empty")} action={emptyAction} />
        </div>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 lg:gap-3 xl:grid-cols-3 2xl:grid-cols-4">
          {list.map((p) => (
            <ProductTile key={p.id} p={p} mode={mode} q={qty[p.id] ?? 0} setQ={(v) => setQty(p.id, v)} />
          ))}
        </ul>
      )}
      {d.products.length > 0 && list.length === 0 && <p className="mt-6 text-center text-sm text-ink-3">{t("prods.noMatch")}</p>}
    </div>
  );
}

function ProductTile({ p, mode, q, setQ }: { p: LiveProduct; mode: "sell" | "buy"; q: number; setQ: (v: number) => void }) {
    const { t, tk, num, name } = useT();
    const stock = Math.max(0, p.stock);
    const out = mode === "sell" && stock <= 0;
    const atLimit = mode === "sell" && q >= stock;
    const low = mode === "sell" && stock > 0 && (stock <= 5 || atLimit);
    return (
      <li className={cn("flex flex-col rounded-2xl border bg-card p-3 transition lg:hover:shadow-sm", q > 0 ? "border-brand ring-1 ring-brand" : "border-line/70", out && "opacity-60")}>
        <div className="min-h-[2.6rem] text-sm leading-tight font-semibold">{name(p)}</div>
        <div className="mt-1 flex items-baseline justify-between gap-1">
          <span className="text-[15px] font-bold tabular">{tk(mode === "sell" ? p.sellPrice : p.costPrice)}</span>
          <span className="text-[11px] text-ink-3">/{t(`unit.${p.unit}`)}</span>
        </div>
        <div className={cn("mt-0.5 text-xs", out ? "font-semibold text-bad" : low ? "font-semibold text-warn" : "text-ink-3")}>
          {out ? t("sell.out") : low ? t("sell.only", { n: num(stock) }) : t("prods.inStock", { qty: num(stock), unit: t(`unit.${p.unit}`) })}
        </div>
        <div className="mt-2">
          {q === 0 ? (
            <Button variant="soft" size="sm" className="min-h-11 w-full" disabled={out} onClick={() => setQ(1)}>
              <Plus size={16} />
              {out ? t("sell.out") : ""}
            </Button>
          ) : (
            <Stepper value={q} onChange={setQ} max={mode === "sell" ? stock : undefined} />
          )}
        </div>
      </li>
    );
}
