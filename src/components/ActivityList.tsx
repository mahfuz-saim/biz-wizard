"use client";

import { ArrowDownLeft, Layers, Package, Receipt, ShoppingBag, ShoppingCart, Undo2, UserPlus } from "lucide-react";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import { dependentsOf, type Entry } from "@/lib/derive";
import { fmtTime } from "@/lib/format";
import { useDerived, useShop } from "@/store/useShopStore";
import { Button, Card, cn, Dialog, EmptyState } from "./ui";

/** Today's entries, newest first. Undo reverses an entry everywhere (it is removed from the log). */
export function ActivityList() {
  const d = useDerived();
  const log = useShop((s) => s.log);
  const undo = useShop((s) => s.undo);
  const { t, tk, name, lang } = useT();
  const [confirm, setConfirm] = useState<{ entry: Entry; n: number } | null>(null);

  if (d.activity.length === 0) return <EmptyState icon={<ShoppingCart size={26} />} text={t("activity.empty")} />;

  const cname = (id?: string) => {
    const c = id ? d.customerMap.get(id) : undefined;
    return c ? name(c) : "";
  };
  const pname = (id: string) => {
    const p = d.productMap.get(id);
    return p ? name(p) : "";
  };

  const describe = (e: Entry): { icon: React.ReactNode; tone: string; label: string; sub?: string; amount?: string; amountTone?: string } => {
    switch (e.type) {
      case "sale": {
        const items = e.items.map((it) => pname(it.productId)).join(", ");
        const label = !e.customerId ? t("activity.saleCash") : e.cashPart > 0 && e.bakiPart > 0 ? t("activity.saleSplit", { name: cname(e.customerId), cash: tk(e.cashPart) }) : t("activity.saleBaki", { name: cname(e.customerId) });
        return { icon: <ShoppingCart size={16} />, tone: e.customerId ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok", label, sub: items, amount: (e.cashPart > 0 ? "+" : "") + tk(e.total), amountTone: e.cashPart > 0 ? "text-ok" : "text-ink" };
      }
      case "purchase":
        return { icon: <ShoppingBag size={16} />, tone: "bg-brand-soft text-brand", label: t("activity.purchase"), sub: e.items.map((it) => pname(it.productId)).join(", "), amount: "−" + tk(e.total) };
      case "payment":
        return { icon: <ArrowDownLeft size={16} />, tone: "bg-ok-soft text-ok", label: t("activity.payment", { name: cname(e.customerId) }), amount: "+" + tk(e.amount), amountTone: "text-ok" };
      case "expense":
        return { icon: <Receipt size={16} />, tone: "bg-bad-soft text-bad", label: t("activity.expense", { cat: t(`cat.${e.category}`) }), amount: "−" + tk(e.amount) };
      case "skip":
        return { icon: <Layers size={16} />, tone: "bg-over-soft text-over", label: t("activity.skip", { name: pname(e.productId) }) };
      case "addCustomer":
        return { icon: <UserPlus size={16} />, tone: "bg-brand-soft text-brand", label: t("activity.addCustomer", { name: name(e.customer) }) };
      case "addProduct":
        return { icon: <Package size={16} />, tone: "bg-brand-soft text-brand", label: t("activity.addProduct", { name: name(e.product) }) };
    }
  };

  const onUndo = (e: Entry) => {
    const deps = dependentsOf(log, e);
    if (deps.length) setConfirm({ entry: e, n: deps.length });
    else undo(e.id);
  };

  return (
    <Card className="p-0!">
      <ul className="divide-y divide-line/70">
        {d.activity.map((e) => {
          const x = describe(e);
          return (
            <li key={e.id} className="flex items-center gap-3 py-2 pr-2 pl-4">
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", x.tone)}>{x.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{x.label}</div>
                <div className="truncate text-xs text-ink-3">
                  {fmtTime(e.time, lang)}
                  {x.sub ? ` · ${x.sub}` : ""}
                </div>
              </div>
              {x.amount && <span className={cn("text-sm font-bold tabular", x.amountTone)}>{x.amount}</span>}
              <button onClick={() => onUndo(e)} className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink-3 hover:bg-app hover:text-brand" aria-label={t("common.undo")}>
                <Undo2 size={18} />
              </button>
            </li>
          );
        })}
      </ul>
      <Dialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={t("common.undo")}
        tone="warn"
        icon={<Undo2 size={22} />}
        actions={
          <>
            <Button
              variant="danger"
              onClick={() => {
                if (confirm) undo(confirm.entry.id);
                setConfirm(null);
              }}
            >
              {t("common.undoAll")}
            </Button>
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              {t("common.cancel")}
            </Button>
          </>
        }
      >
        {confirm && t("common.undoCascade", { n: confirm.n })}
      </Dialog>
    </Card>
  );
}
