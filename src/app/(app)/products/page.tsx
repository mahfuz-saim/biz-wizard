"use client";

import { ChevronRight, Package, PackagePlus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusChip } from "@/components/badges";
import { matchesName } from "@/components/CustomerPicker";
import { ProductDetail } from "@/components/ProductDetail";
import { AddProductSheet } from "@/components/sheets";
import { Badge, Button, Chip, cn, EmptyState, inputClass, Sheet } from "@/components/ui";
import { demoShop } from "@/data/demoShop";
import { useT } from "@/i18n/useT";
import type { LiveProduct } from "@/lib/derive";
import type { ProductStatus } from "@/lib/types";
import { useDerived } from "@/store/useShopStore";

type Filter = "all" | ProductStatus;
const STATIC_IDS = new Set(demoShop.products.map((p) => p.id));
const ORDER: Record<ProductStatus, number> = { understock: 0, overstock: 1, learning: 2, healthy: 3 };

export default function ProductsPage() {
  const d = useDerived();
  const { t, tk, num, name } = useT();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [adding, setAdding] = useState(false);
  const [sheetId, setSheetId] = useState<string | null>(null);

  const filters: Filter[] = ["all", "understock", "healthy", "overstock", ...(d.products.some((p) => p.status === "learning") ? (["learning"] as const) : [])];
  const list = d.products
    .filter((p) => (filter === "all" || p.status === filter) && matchesName(p, q))
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || (a.cover ?? 999) - (b.cover ?? 999));

  const open = (p: LiveProduct) => {
    if (STATIC_IDS.has(p.id) && d.seed.kind === "demo") router.push(`/products/${p.id}/`);
    else setSheetId(p.id);
  };

  return (
    <div className="px-4 pt-4 pb-8 lg:px-8 lg:pt-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold">{t("prods.title")}</h1>
          <p className="text-sm text-ink-3">{t("prods.summary", { n: num(d.products.length), amount: tk(d.stockValue) })}</p>
        </div>
        <Button size="sm" onClick={() => setAdding(true)}>
          <PackagePlus size={16} /> {t("prods.add")}
        </Button>
      </div>

      <div className="lg:mt-5 lg:flex lg:items-center lg:gap-4">
      <div className="relative mt-3 lg:mt-0 lg:w-80 lg:shrink-0">
        <Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
        <input className={cn(inputClass, "pl-10")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("prods.search")} />
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:mt-0 lg:flex-wrap lg:px-0">
        {filters.map((f) => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)} count={num(d.products.filter((p) => f === "all" || p.status === f).length)}>
            {f === "all" ? t("filter.all") : t(`status.${f}`)}
          </Chip>
        ))}
      </div>
      </div>

      <div className="mt-3 lg:mt-5">
        {d.products.length === 0 ? (
          <EmptyState icon={<Package size={26} />} text={t("prods.empty")} action={<Button onClick={() => setAdding(true)}>{t("prods.add")}</Button>} />
        ) : list.length === 0 ? (
          <EmptyState text={t("prods.noMatch")} />
        ) : (
          <>
          <ul className="overflow-hidden rounded-2xl border border-line/70 bg-card lg:hidden">
            {list.map((p, i) => (
              <li key={p.id} className={cn(i > 0 && "border-t border-line/70")}>
                <button onClick={() => open(p)} className="flex min-h-16 w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-app">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate font-semibold">{name(p)}</span>
                      {p.isNew && <Badge tone="brand">{t("badge.new")}</Badge>}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-3">
                      <StatusChip status={p.status} />
                      {p.status === "learning" ? (
                        <span>{t("prod.learning")}</span>
                      ) : (
                        p.cover !== null && <span className={cn(p.status === "understock" && "font-semibold text-bad")}>{t("prods.cover", { days: num(Math.round(p.cover * 10) / 10, 1) })}</span>
                      )}
                    </span>
                    {p.status === "overstock" && <span className="mt-1 block text-xs font-semibold text-over">{t("prods.tied", { amount: tk(p.tiedUp) })}</span>}
                  </span>
                  <span className="text-right">
                    <span className="block font-bold tabular">{num(Math.max(0, p.stock))}</span>
                    <span className="block text-xs text-ink-3">{t(`unit.${p.unit}`)}</span>
                  </span>
                  <ChevronRight size={16} className="shrink-0 text-ink-3" />
                </button>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-2xl border border-line/70 bg-card lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line/70 bg-app/60 text-xs text-ink-3">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t("tbl.product")}</th>
                  <th className="px-4 py-3 font-semibold">{t("tbl.status")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("prod.cover")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("tbl.stock")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("prod.sell")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("tbl.tied")}</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr
                    key={p.id}
                    tabIndex={0}
                    onClick={() => open(p)}
                    onKeyDown={(e) => e.key === "Enter" && open(p)}
                    className="cursor-pointer border-t border-line/70 transition first:border-t-0 hover:bg-app focus-visible:bg-app focus-visible:outline-none"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{name(p)}</span>
                        {p.isNew && <Badge tone="brand">{t("badge.new")}</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusChip status={p.status} />
                    </td>
                    <td className={cn("px-4 py-3 text-right tabular", p.status === "understock" ? "font-semibold text-bad" : "text-ink-2")}>
                      {p.status !== "learning" && p.cover !== null ? t("common.days", { n: num(Math.round(p.cover * 10) / 10, 1) }) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right tabular">
                      <span className="font-bold">{num(Math.max(0, p.stock))}</span> <span className="text-xs text-ink-3">{t(`unit.${p.unit}`)}</span>
                    </td>
                    <td className="px-4 py-3 text-right text-ink-2 tabular">{tk(p.sellPrice)}</td>
                    <td className="px-4 py-3 text-right tabular">
                      {p.status === "overstock" ? <span className="font-semibold text-over">{tk(p.tiedUp)}</span> : <span className="text-ink-3">—</span>}
                    </td>
                    <td className="pr-3">
                      <ChevronRight size={16} className="text-ink-3" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      <AddProductSheet open={adding} onClose={() => setAdding(false)} />
      <Sheet open={!!sheetId} onClose={() => setSheetId(null)} title={t("prods.title")} tall>
        {sheetId && <ProductDetail id={sheetId} />}
      </Sheet>
    </div>
  );
}
