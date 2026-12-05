"use client";

import { Bike, Plus, Receipt, Store, UserRound, Wallet, Zap } from "lucide-react";
import { useState } from "react";
import { ExpenseSheet } from "@/components/sheets";
import { Button, Card, cn, EmptyState, SectionTitle } from "@/components/ui";
import { useT } from "@/i18n/useT";
import { DEMO_TODAY } from "@/lib/dates";
import type { ExpenseCategory } from "@/lib/types";
import { useDerived, useShop } from "@/store/useShopStore";

const ICONS: Record<ExpenseCategory, React.ReactNode> = {
  rent: <Store size={16} />,
  electricity: <Zap size={16} />,
  transport: <Bike size={16} />,
  staff: <UserRound size={16} />,
  owner: <Wallet size={16} />,
  other: <Receipt size={16} />,
};

export default function ExpensesPage() {
  const d = useDerived();
  const undo = useShop((s) => s.undo);
  const { t, tk, date } = useT();
  const [open, setOpen] = useState(false);
  const list = d.monthExpenses;
  const total = list.reduce((s, e) => s + e.amount, 0);
  const byCat = (Object.keys(ICONS) as ExpenseCategory[])
    .map((c) => ({ c, amount: list.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0) }))
    .filter((x) => x.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="px-4 pt-4 pb-8 lg:px-8 lg:pt-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold">{t("exp.title")}</h1>
          <p className="text-sm text-ink-3">{t("exp.month")}</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus size={16} /> {t("exp.add")}
        </Button>
      </div>

      <div className="lg:mt-5 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-6">
      <Card className="mt-3 lg:mt-0 lg:p-6">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold text-ink-2">{t("exp.total")}</span>
          <span className="text-2xl font-bold tabular">{tk(total)}</span>
        </div>
        {byCat.length > 0 && (
          <>
            <div className="mt-3 mb-1 text-xs font-bold tracking-wide text-ink-3 uppercase">{t("exp.byCategory")}</div>
            <ul className="space-y-2">
              {byCat.map(({ c, amount }) => (
                <li key={c}>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-ink-3">{ICONS[c]}</span>
                    <span className="flex-1 font-medium">{t(`cat.${c}`)}</span>
                    <span className="font-semibold tabular">{tk(amount)}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-app">
                    <div className="h-2 rounded-full bg-brand" style={{ width: `${(amount / total) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <div>
      <SectionTitle className="lg:mt-0">{t("exp.month")}</SectionTitle>
      {list.length === 0 ? (
        <EmptyState icon={<Receipt size={26} />} text={t("exp.empty")} action={<Button onClick={() => setOpen(true)}>{t("exp.add")}</Button>} />
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-line/70 bg-card">
          {list.map((e, i) => (
            <li key={e.id} className={cn("flex min-h-14 items-center gap-3 px-3 py-2", i > 0 && "border-t border-line/70")}>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-app text-ink-2">{ICONS[e.category]}</span>
              <span className="flex-1">
                <span className="block text-sm font-semibold">{t(`cat.${e.category}`)}</span>
                <span className="block text-xs text-ink-3">{e.date === DEMO_TODAY ? t("common.today") : date(e.date)}</span>
              </span>
              <span className="font-bold tabular">{tk(e.amount)}</span>
              {e.entryId && (
                <button onClick={() => undo(e.entryId!)} className="min-h-10 px-2 text-sm font-bold text-brand">
                  {t("common.undo")}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      </div>
      </div>
      <ExpenseSheet open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
