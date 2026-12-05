"use client";

import { ChevronRight, Search, UserPlus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HoldBadge, RiskBadge } from "@/components/badges";
import { CustomerDetail } from "@/components/CustomerDetail";
import { matchesName } from "@/components/CustomerPicker";
import { AddCustomerSheet } from "@/components/sheets";
import { Badge, Button, Chip, cn, EmptyState, inputClass, Sheet } from "@/components/ui";
import { demoShop } from "@/data/demoShop";
import { useT } from "@/i18n/useT";
import { addDays, DEMO_TODAY } from "@/lib/dates";
import type { LiveCustomer } from "@/lib/derive";
import { useDerived, useShop } from "@/store/useShopStore";

type Filter = "all" | "dueWeek" | "high" | "hold";
const STATIC_IDS = new Set(demoShop.customers.map((c) => c.id));
const WEEK_END = addDays(DEMO_TODAY, 7);

export default function CustomersPage() {
  const d = useDerived();
  const holds = useShop((s) => s.holds);
  const reminders = useShop((s) => s.reminders);
  const { t, tk, date, name, num } = useT();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [adding, setAdding] = useState(false);
  const [sheetId, setSheetId] = useState<string | null>(null);

  const tests: Record<Filter, (c: LiveCustomer) => boolean> = {
    all: () => true,
    dueWeek: (c) => c.due > 0 && !!c.predictedPayDate && c.predictedPayDate <= WEEK_END,
    high: (c) => c.risk === "high",
    hold: (c) => !!holds[c.id],
  };
  const list = d.customers.filter((c) => tests[filter](c) && matchesName(c, q)).sort((a, b) => b.due - a.due);

  const open = (c: LiveCustomer) => {
    if (STATIC_IDS.has(c.id) && d.seed.kind === "demo") router.push(`/customers/${c.id}/`);
    else setSheetId(c.id);
  };

  return (
    <div className="px-4 pt-4 pb-8 lg:px-8 lg:pt-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold">{t("custs.title")}</h1>
          <p className="text-sm text-ink-3">{t("custs.summary", { n: num(d.customers.length), amount: tk(d.bakiTotal) })}</p>
        </div>
        <Button size="sm" onClick={() => setAdding(true)}>
          <UserPlus size={16} /> {t("custs.add")}
        </Button>
      </div>

      <div className="lg:mt-5 lg:flex lg:items-center lg:gap-4">
      <div className="relative mt-3 lg:mt-0 lg:w-80 lg:shrink-0">
        <Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
        <input className={cn(inputClass, "pl-10")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("custs.search")} />
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:mt-0 lg:flex-wrap lg:px-0">
        {(["all", "dueWeek", "high", "hold"] as const).map((f) => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)} count={num(d.customers.filter(tests[f]).length)}>
            {t(`filter.${f}`)}
          </Chip>
        ))}
      </div>
      </div>

      <div className="mt-3 lg:mt-5">
        {d.customers.length === 0 ? (
          <EmptyState icon={<Users size={26} />} text={t("custs.empty")} action={<Button onClick={() => setAdding(true)}>{t("custs.add")}</Button>} />
        ) : list.length === 0 ? (
          <EmptyState text={t("custs.noMatch")} />
        ) : (
          <>
          <ul className="overflow-hidden rounded-2xl border border-line/70 bg-card lg:hidden">
            {list.map((c, i) => (
              <li key={c.id} className={cn(i > 0 && "border-t border-line/70")}>
                <button onClick={() => open(c)} className="flex min-h-16 w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-app">
                  <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl font-bold", c.risk === "high" ? "bg-bad-soft text-bad" : "bg-brand-soft text-brand")}>
                    {name(c).charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate font-semibold">{name(c)}</span>
                      {c.isNew && <Badge tone="brand">{t("badge.new")}</Badge>}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-1">
                      <RiskBadge risk={c.risk} />
                      {holds[c.id] && <HoldBadge />}
                      {reminders[c.id] && <Badge tone="brand">{t("badge.reminded")}</Badge>}
                      {c.predictedPayDate && c.due > 0 && <span className="text-xs text-ink-3">· {date(c.predictedPayDate)}</span>}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className={cn("block font-bold tabular", c.due > c.creditLimit ? "text-bad" : c.due === 0 ? "text-ink-3" : "text-ink")}>{tk(c.due)}</span>
                    {c.paidToday > 0 && <span className="block text-xs font-semibold text-ok">+{tk(c.paidToday)}</span>}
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
                  <th className="px-4 py-3 font-semibold">{t("tbl.customer")}</th>
                  <th className="px-4 py-3 font-semibold">{t("tbl.status")}</th>
                  <th className="px-4 py-3 font-semibold">{t("cust.predicted")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("cust.limit")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("cust.due")}</th>
                  <th className="px-4 py-3 font-semibold text-right">{t("tbl.paidToday")}</th>
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {list.map((c) => (
                  <tr
                    key={c.id}
                    tabIndex={0}
                    onClick={() => open(c)}
                    onKeyDown={(e) => e.key === "Enter" && open(c)}
                    className="cursor-pointer border-t border-line/70 transition first:border-t-0 hover:bg-app focus-visible:bg-app focus-visible:outline-none"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl font-bold", c.risk === "high" ? "bg-bad-soft text-bad" : "bg-brand-soft text-brand")}>
                          {name(c).charAt(0)}
                        </span>
                        <span className="font-semibold">{name(c)}</span>
                        {c.isNew && <Badge tone="brand">{t("badge.new")}</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1">
                        <RiskBadge risk={c.risk} />
                        {holds[c.id] && <HoldBadge />}
                        {reminders[c.id] && <Badge tone="brand">{t("badge.reminded")}</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-2">{c.predictedPayDate && c.due > 0 ? date(c.predictedPayDate) : "—"}</td>
                    <td className="px-4 py-3 text-right text-ink-2 tabular">{tk(c.creditLimit)}</td>
                    <td className={cn("px-4 py-3 text-right font-bold tabular", c.due > c.creditLimit ? "text-bad" : c.due === 0 ? "text-ink-3" : "text-ink")}>{tk(c.due)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-ok tabular">{c.paidToday > 0 ? `+${tk(c.paidToday)}` : <span className="text-ink-3">—</span>}</td>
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

      <AddCustomerSheet open={adding} onClose={() => setAdding(false)} />
      <Sheet open={!!sheetId} onClose={() => setSheetId(null)} title={t("custs.title")} tall>
        {sheetId && <CustomerDetail id={sheetId} />}
      </Sheet>
    </div>
  );
}
