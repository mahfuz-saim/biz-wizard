"use client";

import { PackagePlus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ProductPicker } from "@/components/ProductPicker";
import { CartLines } from "@/components/CartLines";
import { AddProductSheet } from "@/components/sheets";
import { Button, cn, NumberInput, Sheet } from "@/components/ui";
import { useT } from "@/i18n/useT";
import { useDerived, useShop } from "@/store/useShopStore";

export default function BuyPage() {
  const d = useDerived();
  const { t, tk, name } = useT();
  const add = useShop((s) => s.add);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [costs, setCosts] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  const [review, setReview] = useState(false);
  const [addProduct, setAddProduct] = useState(false);

  const items = Object.entries(cart)
    .filter(([, q]) => q > 0)
    .map(([productId, qty]) => {
      const p = d.productMap.get(productId)!;
      return { p, qty, unitCost: costs[productId] ?? p.costPrice };
    })
    .filter((x) => x.p);
  const total = items.reduce((s, x) => s + x.qty * x.unitCost, 0);
  const count = items.reduce((s, x) => s + x.qty, 0);

  const confirm = () => {
    add(
      { type: "purchase", items: items.map((x) => ({ productId: x.p.id, qty: x.qty, unitCost: x.unitCost })), total },
      t("toast.purchase", { amount: tk(total) }),
    );
    setCart({});
    setCosts({});
    setReview(false);
  };

  return (
    <div className="flex min-h-full flex-col lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6 lg:px-8 lg:pt-6 lg:pb-8 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex-1 px-4 pt-4 pb-4 lg:p-0">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold">{t("buy.title")}</h1>
            <p className="text-sm text-ink-3">{t("buy.sub")}</p>
          </div>
          <Button variant="soft" size="sm" onClick={() => setAddProduct(true)}>
            <PackagePlus size={16} /> {t("prods.add")}
          </Button>
        </div>
        <ProductPicker
          mode="buy"
          qty={cart}
          setQty={(id, q) => setCart((c) => ({ ...c, [id]: q }))}
          query={query}
          setQuery={setQuery}
          emptyAction={<Button onClick={() => setAddProduct(true)}>{t("prods.add")}</Button>}
        />
      </div>

      <div className="sticky bottom-0 z-10 border-t border-line bg-card px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.15)] lg:top-0 lg:bottom-auto lg:rounded-2xl lg:border lg:border-line/70 lg:p-5 lg:shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
        <CartLines
          lines={items.map((x) => ({ id: x.p.id, label: name(x.p), qty: x.qty, unitPrice: x.unitCost }))}
          empty={t("buy.empty")}
          onRemove={(id) => setCart((c) => ({ ...c, [id]: 0 }))}
        />
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <div className="text-xs text-ink-3">
              {count > 0 ? (
                t("common.items", { n: count })
              ) : (
                <>
                  <span className="lg:hidden">{t("buy.empty")}</span>
                  <span className="hidden lg:inline">{t("sell.total")}</span>
                </>
              )}
            </div>
            <div className="text-2xl leading-tight font-bold tabular">{tk(total)}</div>
            {count > 0 && <div className={cn("text-xs", d.cash - total < 0 ? "font-semibold text-bad" : "text-ink-3")}>{t("buy.cashAfter", { amount: tk(d.cash - total) })}</div>}
          </div>
          {count > 0 && (
            <button onClick={() => setCart({})} className="flex size-12 items-center justify-center rounded-xl text-ink-3 hover:bg-app" aria-label={t("sell.clear")}>
              <Trash2 size={20} />
            </button>
          )}
          <Button size="lg" disabled={total <= 0} onClick={() => setReview(true)} className="min-w-[44%]">
            {t("buy.confirm")}
          </Button>
        </div>
      </div>

      <Sheet
        open={review}
        onClose={() => setReview(false)}
        title={t("buy.confirm")}
        footer={
          <Button size="lg" className="w-full" disabled={total <= 0} onClick={confirm}>
            {t("buy.confirm")} · {tk(total)}
          </Button>
        }
      >
        <ul className="divide-y divide-line/70">
          {items.map((x) => (
            <li key={x.p.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{name(x.p)}</div>
                <div className="text-xs text-ink-3">
                  × {x.qty} {t(`unit.${x.p.unit}`)} = <span className="font-semibold text-ink">{tk(x.qty * x.unitCost)}</span>
                </div>
              </div>
              <label className="w-28">
                <span className="mb-1 block text-[11px] font-semibold text-ink-3">{t("buy.costEach")}</span>
                <NumberInput value={x.unitCost} onChange={(v) => setCosts((c) => ({ ...c, [x.p.id]: v }))} className="min-h-11 text-right" />
              </label>
            </li>
          ))}
        </ul>
        <p className={cn("mt-3 text-sm", d.cash - total < 0 ? "font-semibold text-bad" : "text-ink-2")}>{t("buy.cashAfter", { amount: tk(d.cash - total) })}</p>
      </Sheet>
      <AddProductSheet open={addProduct} onClose={() => setAddProduct(false)} />
    </div>
  );
}
