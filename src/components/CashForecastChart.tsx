"use client";

import { AlertTriangle, ArrowDownRight, ArrowUpRight, ChevronDown, ShieldCheck } from "lucide-react";
import { useId, useState } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useT } from "@/i18n/useT";
import { dateForDay } from "@/lib/dates";
import type { ForecastPoint } from "@/lib/derive";
import { fmtDayNum, fmtTkShort } from "@/lib/format";
import { useDerived } from "@/store/useShopStore";
import { Card, cn } from "./ui";

const GREEN = "#15803d";
const RED = "#c62828";

/** Cash flow guard: 14-day forecast with a zero line; days below zero are shaded red. */
export function CashForecastChart() {
  const d = useDerived();
  const { t, tk, date, lang, name } = useT();
  const [showFlows, setShowFlows] = useState(false);
  const gid = useId().replace(/:/g, "");
  const data = d.forecast;

  const values = data.map((p) => p.value);
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  // Where zero sits in the gradient (0 = top, 1 = bottom).
  const zeroAt = max === min ? 1 : max / (max - min);
  const short = d.shortDay !== null;

  const flowName = (f: { labelEn: string; labelBn: string }) => (lang === "bn" ? f.labelBn : f.labelEn);
  const drift = d.seed.avgDailyCashIn - d.seed.avgDailySmallCosts;

  return (
    <Card className="p-0!">
      <div className="flex items-baseline justify-between px-4 pt-4">
        <h2 className="text-[15px] font-bold">{t("guard.title")}</h2>
        <span className="text-xs text-ink-3">{t("guard.subtitle")}</span>
      </div>

      <div
        className={cn(
          "mx-4 mt-3 flex items-start gap-2.5 rounded-xl px-3 py-2.5 transition-colors duration-500",
          short ? "bg-bad-soft text-bad" : "bg-ok-soft text-ok",
        )}
        role="status"
      >
        {short ? <AlertTriangle size={20} className="mt-0.5 shrink-0" /> : <ShieldCheck size={20} className="mt-0.5 shrink-0" />}
        <div>
          <div className="text-[15px] leading-snug font-bold">
            {short ? t("guard.short", { date: date(dateForDay(d.shortDay!)) }) : t("guard.ok")}
          </div>
          <div className="text-xs font-medium opacity-90">
            {t(short ? "guard.shortDetail" : "guard.okDetail", { amount: tk(d.minForecast.value), date: date(d.minForecast.date) })}
          </div>
        </div>
      </div>

      <div className="h-48 px-1 pt-3 lg:h-72 lg:px-3" aria-label={t("guard.title")}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 12, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={GREEN} stopOpacity={0.22} />
                <stop offset={zeroAt} stopColor={GREEN} stopOpacity={0.04} />
                <stop offset={zeroAt} stopColor={RED} stopOpacity={0.35} />
                <stop offset="1" stopColor={RED} stopOpacity={0.5} />
              </linearGradient>
              <linearGradient id={`stroke-${gid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset={zeroAt} stopColor={GREEN} />
                <stop offset={zeroAt} stopColor={RED} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#ece8df" />
            {/* Days below zero get a red band */}
            {data
              .filter((p) => p.value < 0)
              .map((p) => (
                <ReferenceArea key={p.day} x1={Math.max(0, p.day - 0.5)} x2={Math.min(14, p.day + 0.5)} fill={RED} fillOpacity={0.09} strokeOpacity={0} ifOverflow="hidden" />
              ))}
            <XAxis
              dataKey="day"
              type="number"
              domain={[0, 14]}
              ticks={[0, 2, 4, 6, 8, 10, 12, 14]}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "#7b8682" }}
              tickFormatter={(day: number) => (day === 0 ? t("common.today") : fmtDayNum(dateForDay(day), lang))}
            />
            <YAxis
              width={46}
              tickLine={false}
              axisLine={false}
              tickCount={5}
              tick={{ fontSize: 11, fill: "#7b8682" }}
              tickFormatter={(v: number) => fmtTkShort(v, lang)}
              domain={[min < 0 ? Math.floor((min * 1.4) / 1000) * 1000 : 0, Math.ceil((max * 1.05) / 1000) * 1000]}
              allowDataOverflow
            />
            <ReferenceLine y={0} stroke="#17211e" strokeWidth={1.5} />
            <Tooltip
              cursor={{ stroke: "#7b8682", strokeDasharray: "3 3" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as ForecastPoint;
                return (
                  <div className="rounded-xl border border-line bg-card px-3 py-2 text-xs shadow-lg">
                    <div className="text-ink-3">{p.day === 0 ? t("common.today") : date(p.date, { weekday: true })}</div>
                    <div className={cn("text-sm font-bold tabular", p.value < 0 ? "text-bad" : "text-ink")}>{tk(p.value)}</div>
                    {p.value < 0 && <div className="font-semibold text-bad">{t("guard.belowZero")}</div>}
                  </div>
                );
              }}
            />
            <Area
              type="linear"
              dataKey="value"
              stroke={`url(#stroke-${gid})`}
              strokeWidth={2}
              baseValue={0}
              fill={`url(#fill-${gid})`}
              animationDuration={600}
              dot={(props: { cx?: number; cy?: number; payload?: ForecastPoint; index?: number }) => {
                const { cx, cy, payload, index } = props;
                if (cx === undefined || cy === undefined || !payload || payload.value >= 0) return <g key={`dot-${index}`} />;
                return <circle key={`dot-${index}`} cx={cx} cy={cy} r={4} fill={RED} stroke="#fff" strokeWidth={2} />;
              }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <button
        onClick={() => setShowFlows((v) => !v)}
        className="flex min-h-12 w-full items-center justify-between border-t border-line/70 px-4 text-sm font-semibold text-brand"
        aria-expanded={showFlows}
      >
        {showFlows ? t("guard.hideFlows") : t("guard.showFlows")}
        <ChevronDown size={18} className={cn("transition", showFlows && "rotate-180")} />
      </button>
      {showFlows && (
        <div className="space-y-3 px-4 pb-4 text-sm">
          <p className="text-xs text-ink-3">
            {t("guard.daily", { in: tk(d.seed.avgDailyCashIn), out: tk(d.seed.avgDailySmallCosts) })}
            {drift !== 0 && ` (${drift > 0 ? "+" : ""}${tk(drift)})`}
          </p>
          <FlowList title={t("guard.in")} up flows={d.inflows.map((f) => ({ id: f.id, day: f.day, amount: f.amount, label: f.customerId && d.customerMap.get(f.customerId) ? name(d.customerMap.get(f.customerId)!) : flowName(f) }))} />
          <FlowList title={t("guard.out")} flows={d.outflows.map((f) => ({ id: f.id, day: f.day, amount: f.amount, label: flowName(f) }))} />
        </div>
      )}
    </Card>
  );
}

function FlowList({ title, flows, up }: { title: string; flows: { id: string; day: number; amount: number; label: string }[]; up?: boolean }) {
  const { t, tk, date } = useT();
  return (
    <div>
      <div className="mb-1 text-xs font-bold tracking-wide text-ink-3 uppercase">{title}</div>
      {flows.length === 0 && <div className="text-xs text-ink-3">{t("guard.noFlows")}</div>}
      <ul className="divide-y divide-line/70">
        {flows.map((f) => (
          <li key={f.id} className="flex items-center gap-2 py-1.5">
            {up ? <ArrowUpRight size={15} className="text-ok" /> : <ArrowDownRight size={15} className="text-bad" />}
            <span className="w-14 shrink-0 text-xs text-ink-3">{date(dateForDay(f.day))}</span>
            <span className="min-w-0 flex-1 truncate">{f.label}</span>
            <span className={cn("font-semibold tabular", up ? "text-ok" : "text-ink")}>{(up ? "+" : "−") + tk(f.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
