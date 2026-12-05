"use client";

import { AlertTriangle, Banknote, ChevronRight, HandCoins, PauseCircle, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import { HoldBadge, RiskBadge } from "@/components/badges";
import { CustomerPicker } from "@/components/CustomerPicker";
import { ProductPicker } from "@/components/ProductPicker";
import { CartLines } from "@/components/CartLines";
import { AddProductSheet } from "@/components/sheets";
import { Button, cn, Dialog, Field, NumberInput, Sheet } from "@/components/ui";
import { VoiceMock } from "@/components/VoiceMock";
import type { VoicePhrase } from "@/data/voice";
import { useT } from "@/i18n/useT";
import { useDerived, useShop } from "@/store/useShopStore";

type Mode = "cash" | "baki";

export default function SellPage() {
  const d = useDerived();
  const { t, tk, name } = useT();
  const add = useShop((s) => s.add);
  const toast = useShop((s) => s.toast);
  const holds = useShop((s) => s.holds);

  const [cart, setCart] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<Mode>("cash");
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const [holdWarn, setHoldWarn] = useState(false);
  const [limitWarn, setLimitWarn] = useState(false);
  const [partial, setPartial] = useState<number | null>(null);
  const [addProduct, setAddProduct] = useState(false);

  const items = Object.entries(cart)
    .filter(([, q]) => q > 0)
    .map(([productId, qty]) => {
      const p = d.productMap.get(productId)!;
      return { productId, qty, price: p.sellPrice, p };
    })
    .filter((x) => x.p);
  const total = items.reduce((s, x) => s + x.qty * x.price, 0);
  const count = items.reduce((s, x) => s + x.qty, 0);
  const customer = customerId ? d.customerMap.get(customerId) : undefined;
  const newDue = customer ? customer.due + total : 0;
  const overLimit = !!customer && newDue > customer.creditLimit;

  const setQty = (id: string, q: number) => setCart((c) => ({ ...c, [id]: q }));
  const reset = () => {
    setCart({});
    setPartial(null);
    setLimitWarn(false);
    setHoldWarn(false);
  };

  const finalize = (cashPart: number, bakiPart: number) => {
    const c = customer;
    const msg =
      bakiPart === 0
        ? t("toast.saleCash", { amount: tk(total) })
        : cashPart === 0
          ? t("toast.saleBaki", { amount: tk(bakiPart), name: name(c!) })
          : t("toast.saleSplit", { cash: tk(cashPart), baki: tk(bakiPart), name: name(c!) });
    add(
      {
        type: "sale",
        items: items.map(({ productId, qty, price }) => ({ productId, qty, price })),
        total,
        cashPart,
        bakiPart,
        customerId: bakiPart > 0 ? c?.id : undefined,
      },
      msg,
    );
    reset();
  };

  const checkLimit = () => {
    if (overLimit) setLimitWarn(true);
    else finalize(0, total);
  };

  const confirm = () => {
    if (total <= 0) return;
    if (mode === "cash") return finalize(total, 0);
    if (!customer) {
      toast(t("sell.needCustomer"), { tone: "warn" });
      setPicker(true);
      return;
    }
    if (holds[customer.id]) return setHoldWarn(true);
    checkLimit();
  };

  const onVoice = (v: VoicePhrase) => {
    const next: Record<string, number> = {};
    for (const it of v.items) {
      const p = d.productMap.get(it.productId);
      if (p) next[it.productId] = Math.min(it.qty, Math.max(0, p.stock));
    }
    setCart(next);
    setMode(v.mode);
    setCustomerId(v.customerId && d.customerMap.has(v.customerId) ? v.customerId : null);
    toast(t("voice.filled"));
  };

  const neededCash = customer ? Math.min(total, Math.max(0, newDue - customer.creditLimit)) : 0;

  return (
    <div className="flex min-h-full flex-col lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6 lg:px-8 lg:pt-6 lg:pb-8 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex-1 px-4 pt-4 pb-4 lg:p-0">
        <h1 className="mb-3 text-xl font-bold">{t("sell.title")}</h1>
        <ProductPicker
          mode="sell"
          qty={cart}
          setQty={setQty}
          query={query}
          setQuery={setQuery}
          searchExtra={<VoiceMock onResult={onVoice} />}
          emptyAction={<Button onClick={() => setAddProduct(true)}>{t("prods.add")}</Button>}
        />
      </div>

      {/* Checkout panel */}
      <div className="sticky bottom-0 z-10 border-t border-line bg-card px-4 pt-3 pb-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.15)] lg:top-0 lg:bottom-auto lg:rounded-2xl lg:border lg:border-line/70 lg:p-5 lg:shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
        <CartLines
          lines={items.map((x) => ({ id: x.productId, label: name(x.p), qty: x.qty, unitPrice: x.price }))}
          empty={t("sell.empty")}
          onRemove={(id) => setQty(id, 0)}
        />
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-app p-1">
          {(["cash", "baki"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-sm font-bold transition",
                mode === m ? (m === "cash" ? "bg-ok text-white shadow-sm" : "bg-warn text-white shadow-sm") : "text-ink-3",
              )}
              aria-pressed={mode === m}
            >
              {m === "cash" ? <Banknote size={17} /> : <HandCoins size={17} />}
              {t(m === "cash" ? "sell.cash" : "sell.baki")}
            </button>
          ))}
        </div>

        {mode === "baki" && (
          <button onClick={() => setPicker(true)} className={cn("mt-2 flex min-h-12 w-full items-center gap-2.5 rounded-xl border px-3 text-left", overLimit ? "border-bad bg-bad-soft" : "border-line")}>
            <UserRound size={18} className="shrink-0 text-ink-3" />
            {customer ? (
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate font-semibold">{name(customer)}</span>
                  <RiskBadge risk={customer.risk} />
                  {holds[customer.id] && <HoldBadge />}
                </span>
                <span className={cn("block text-xs", overLimit ? "font-semibold text-bad" : "text-ink-3")}>
                  {total > 0 ? t("sell.dueAfter", { amount: tk(newDue) }) : t("pick.dueLimit", { due: tk(customer.due), limit: tk(customer.creditLimit) })}
                  {total > 0 && ` · ${t("cust.limit")} ${tk(customer.creditLimit)}`}
                </span>
              </span>
            ) : (
              <span className="flex-1 font-semibold text-brand">{t("sell.pickCustomer")}</span>
            )}
            <span className="text-xs font-semibold text-brand">{customer ? t("sell.change") : ""}</span>
            <ChevronRight size={16} className="text-ink-3" />
          </button>
        )}

        <div className="mt-2.5 flex items-center gap-2">
          <div className="flex-1">
            <div className="text-xs text-ink-3">
              {count > 0 ? (
                t("common.items", { n: count })
              ) : (
                <>
                  <span className="lg:hidden">{t("sell.empty")}</span>
                  <span className="hidden lg:inline">{t("sell.total")}</span>
                </>
              )}
            </div>
            <div className="text-2xl leading-tight font-bold tabular">{tk(total)}</div>
          </div>
          {count > 0 && (
            <button onClick={reset} className="flex size-12 items-center justify-center rounded-xl text-ink-3 hover:bg-app" aria-label={t("sell.clear")}>
              <Trash2 size={20} />
            </button>
          )}
          <Button size="lg" disabled={total <= 0} onClick={confirm} className="min-w-[44%] lg:min-w-[50%]">
            {t("sell.confirm")}
          </Button>
        </div>
      </div>

      <CustomerPicker open={picker} onClose={() => setPicker(false)} onPick={setCustomerId} />
      <AddProductSheet open={addProduct} onClose={() => setAddProduct(false)} />

      {/* Baki on hold: blocking warning, "Sell anyway" is secondary */}
      <Dialog
        open={holdWarn && !!customer}
        onClose={() => setHoldWarn(false)}
        tone="bad"
        icon={<PauseCircle size={24} />}
        title={customer ? t("holdw.title", { name: name(customer) }) : ""}
        actions={
          <>
            <Button
              onClick={() => {
                setHoldWarn(false);
                setMode("cash");
              }}
            >
              <Banknote size={18} /> {t("holdw.cash")}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setHoldWarn(false);
                checkLimit();
              }}
            >
              {t("holdw.anyway")}
            </Button>
            <Button variant="ghost" onClick={() => setHoldWarn(false)}>
              {t("common.cancel")}
            </Button>
          </>
        }
      >
        {customer && t("holdw.body", { name: name(customer), due: tk(customer.due) })}
      </Dialog>

      {/* Credit limit warning */}
      <Dialog
        open={limitWarn && !!customer}
        onClose={() => setLimitWarn(false)}
        tone="warn"
        icon={<AlertTriangle size={24} />}
        title={t("limit.title")}
        actions={
          <>
            <Button
              onClick={() => {
                setLimitWarn(false);
                setPartial(neededCash);
              }}
            >
              <Banknote size={18} /> {t("limit.partial")}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setLimitWarn(false);
                finalize(0, total);
              }}
            >
              {t("limit.anyway")}
            </Button>
            <Button variant="ghost" onClick={() => setLimitWarn(false)}>
              {t("common.cancel")}
            </Button>
          </>
        }
      >
        {customer && (
          <span className="font-semibold text-ink">
            {t("limit.body", { name: name(customer).split(" ")[0], newDue: tk(newDue), limit: tk(customer.creditLimit) })}
          </span>
        )}
      </Dialog>

      {/* Partial cash: split into cash + baki */}
      {partial !== null && customer && (
        <Sheet
          open
          onClose={() => setPartial(null)}
          title={t("partial.title")}
          footer={
            <Button size="lg" className="w-full" disabled={partial > total} onClick={() => finalize(partial, total - partial)}>
              {t("partial.confirm")}
            </Button>
          }
        >
          <div className="mb-4 flex items-center justify-between rounded-xl bg-app px-4 py-3">
            <span className="text-sm text-ink-2">{t("sell.total")}</span>
            <span className="text-lg font-bold tabular">{tk(total)}</span>
          </div>
          <Field label={t("partial.cash")} hint={t("partial.hint", { amount: tk(neededCash), name: name(customer).split(" ")[0] })}>
            <NumberInput value={partial} onChange={(v) => setPartial(Math.min(v, total))} autoFocus className="text-lg font-bold" />
          </Field>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-ok-soft p-3">
              <div className="text-xs font-semibold text-ok">{t("partial.cash")}</div>
              <div className="text-lg font-bold tabular">{tk(partial)}</div>
            </div>
            <div className={cn("rounded-xl p-3", customer.due + total - partial > customer.creditLimit ? "bg-bad-soft" : "bg-warn-soft")}>
              <div className="text-xs font-semibold text-warn">{t("partial.baki")}</div>
              <div className="text-lg font-bold tabular">{tk(total - partial)}</div>
              <div className="text-xs text-ink-2">{t("sell.dueAfter", { amount: tk(customer.due + total - partial) })}</div>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}
