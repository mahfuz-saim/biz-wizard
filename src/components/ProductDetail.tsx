"use client";

import { Sparkles } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useT } from "@/i18n/useT";
import { addDays, DEMO_TODAY } from "@/lib/dates";
import { fmtDayNum } from "@/lib/format";
import { useDerived } from "@/store/useShopStore";
import { StatusChip, statusTone } from "./badges";
import { Card, cn, EmptyState, MeterBar } from "./ui";

export function ProductDetail({ id }: { id: string }) {
  const d = useDerived();
  const { t, tk, num, date, name, lang } = useT();
  const p = d.productMap.get(id);
  if (!p) return <EmptyState text={t("prod.notFound")} />;

  const other = lang === "bn" ? p.nameEn : p.nameBn;
  const unit = t(`unit.${p.unit}`);
  const margin = p.sellPrice - p.costPrice;
  const marginPct = p.sellPrice ? Math.round((margin / p.sellPrice) * 100) : 0;
  const history = d.seed.sales30[p.id];
  const chartData = history?.map((units, i) => ({ date: addDays(DEMO_TODAY, i - 30), units }));
  const learning = p.status === "learning";

  return (
    <div className="@container">
    <div className="grid gap-3 @3xl:grid-cols-2 @3xl:items-start @3xl:gap-6">
    <div className="space-y-3">
      <div className="px-1">
        <h1 className="text-xl leading-tight font-bold">{name(p)}</h1>
        {other && other !== name(p) && <div className="text-sm text-ink-3">{other}</div>}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusChip status={p.status} />
          {p.soldToday > 0 && <span className="text-xs font-semibold text-ink-2">{t("prod.soldToday", { n: num(p.soldToday) })}</span>}
        </div>
      </div>

      {learning ? (
        <Card className="flex gap-3 bg-brand-soft/50">
          <Sparkles size={22} className="shrink-0 text-brand" />
          <div>
            <div className="font-bold">{t("prod.learning")}</div>
            <div className="mt-1 text-sm text-ink-2">{t("prods.inStock", { qty: num(p.stock), unit })}</div>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="text-xs font-semibold text-ink-3">{t("prod.stockVsRp")}</div>
          <div className="mt-1 flex items-end justify-between">
            <div className={cn("text-3xl font-bold tabular", p.status === "understock" && "text-bad", p.status === "overstock" && "text-over")}>
              {num(p.stock)} <span className="text-base font-semibold text-ink-3">{unit}</span>
            </div>
            <div className="text-right text-sm font-semibold text-ink-2">{t("prod.reorderAt", { qty: num(p.reorderPoint) })}</div>
          </div>
          <div className="mt-3">
            <MeterBar value={p.stock} max={Math.max(p.stock, p.reorderPoint, p.avgDailySales * p.targetCoverDays * 3) * 1.1 || 1} marker={p.reorderPoint} tone={statusTone[p.status]} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line/70 pt-3 text-center">
            <Mini label={t("prod.cover")} value={p.cover !== null ? t("common.days", { n: num(Math.round(p.cover * 10) / 10, 1) }) : "—"} />
            <Mini label={t("prod.avgDaily")} value={`${num(p.avgDailySales, 1)} ${unit}`} />
            <Mini label={t("prod.lead")} value={t("common.days", { n: num(p.leadTimeDays) })} />
          </div>
          {p.status === "overstock" && (
            <div className="mt-3 rounded-xl bg-over-soft px-3 py-2 text-sm font-semibold text-over">{t("prods.tied", { amount: tk(p.tiedUp) })}</div>
          )}
        </Card>
      )}

      <Card>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Mini label={t("prod.sell")} value={tk(p.sellPrice)} />
          <Mini label={t("prod.cost")} value={tk(p.costPrice)} />
          <Mini label={t("prod.margin")} value={`${tk(margin)} · ${num(marginPct)}%`} />
        </div>
        <div className="mt-1 text-center text-xs text-ink-3">{t("prod.perUnit", { unit })}</div>
      </Card>
    </div>

      {chartData && (
        <Card>
          <div className="mb-2 text-sm font-bold">{t("prod.sales30")}</div>
          <div className="h-40 @3xl:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -12 }} barCategoryGap={2}>
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={{ stroke: "#e4e0d7" }}
                  interval={6}
                  tick={{ fontSize: 11, fill: "#7b8682" }}
                  tickFormatter={(v: string) => fmtDayNum(v, lang)}
                />
                <YAxis width={32} tickLine={false} axisLine={false} allowDecimals={false} domain={[0, (dataMax: number) => Math.max(2, dataMax)]} tick={{ fontSize: 11, fill: "#7b8682" }} tickFormatter={(v: number) => num(v)} />
                <Tooltip
                  cursor={{ fill: "#e3f1ed" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const x = payload[0].payload as { date: string; units: number };
                    return (
                      <div className="rounded-xl border border-line bg-card px-3 py-2 text-xs shadow-lg">
                        <div className="text-ink-3">{date(x.date, { weekday: true })}</div>
                        <div className="text-sm font-bold">
                          {num(x.units)} {unit}
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="units" fill="#0d6b5c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}
    </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] leading-tight font-semibold text-ink-3">{label}</div>
      <div className="mt-0.5 text-sm font-bold tabular">{value}</div>
    </div>
  );
}
