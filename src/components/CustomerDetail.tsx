"use client";

import { ArrowDownLeft, ArrowUpRight, BellRing, CalendarClock, CheckCircle2, HandCoins, Info, Phone } from "lucide-react";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import { DEMO_TODAY } from "@/lib/dates";
import { localDigits, ordinalEn } from "@/lib/format";
import { useDerived, useShop } from "@/store/useShopStore";
import { HoldBadge, RiskBadge } from "./badges";
import { PaymentSheet, ReminderSheet } from "./sheets";
import { Badge, Button, Card, cn, EmptyState, MeterBar } from "./ui";

export function HoldToggle({ customerId }: { customerId: string }) {
  const { t, name } = useT();
  const d = useDerived();
  const on = useShop((s) => !!s.holds[customerId]);
  const setHold = useShop((s) => s.setHold);
  const toast = useShop((s) => s.toast);
  const c = d.customerMap.get(customerId);
  if (!c) return null;
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => {
        setHold(customerId, !on);
        toast(t(on ? "toast.unhold" : "toast.hold", { name: name(c) }));
      }}
      className={cn("flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition", on ? "border-bad bg-bad-soft" : "border-line bg-card")}
    >
      <span className="flex-1">
        <span className={cn("block text-[15px] font-bold", on && "text-bad")}>{t("hold.toggle")}</span>
        <span className="block text-xs text-ink-2">{t("hold.toggleSub", { name: name(c) })}</span>
      </span>
      <span className={cn("relative h-8 w-14 shrink-0 rounded-full transition", on ? "bg-bad" : "bg-line")}>
        <span className={cn("absolute top-1 size-6 rounded-full bg-white shadow transition-all", on ? "left-7" : "left-1")} />
      </span>
    </button>
  );
}

export function CustomerDetail({ id, compact }: { id: string; compact?: boolean }) {
  const d = useDerived();
  const { t, tk, date, name, lang } = useT();
  const onHold = useShop((s) => !!s.holds[id]);
  const reminded = useShop((s) => !!s.reminders[id]);
  const [pay, setPay] = useState(false);
  const [remind, setRemind] = useState(false);
  const c = d.customerMap.get(id);
  if (!c) return <EmptyState text={t("cust.notFound")} />;

  const other = lang === "bn" ? c.nameEn : c.nameBn;
  const over = c.due > c.creditLimit;
  const tone = over ? "bad" : c.due > c.creditLimit * 0.8 ? "warn" : "ok";
  const history = [...c.history].reverse();

  return (
    <div className="@container">
    <div className="grid gap-3 @3xl:grid-cols-2 @3xl:items-start @3xl:gap-6">
    <div className="space-y-3">
      <div className="px-1">
        <div className="flex items-start gap-3">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-xl font-bold text-brand">{name(c).charAt(0)}</div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl leading-tight font-bold">{name(c)}</h1>
            {other && other !== name(c) && <div className="text-sm text-ink-3">{other}</div>}
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <RiskBadge risk={c.risk} />
              {onHold && <HoldBadge />}
              {reminded && (
                <Badge tone="brand">
                  <BellRing size={12} /> {t("badge.reminded")}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-sm text-ink-2">
          <Phone size={14} /> {localDigits(c.phone, lang)}
        </div>
      </div>

      <Card>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs font-semibold text-ink-3">{t("cust.due")}</div>
            <div className={cn("text-3xl font-bold tabular", over ? "text-bad" : "text-ink")}>{tk(c.due)}</div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold text-ink-3">{t("cust.limit")}</div>
            <div className="text-lg font-bold tabular">{tk(c.creditLimit)}</div>
            {c.previousLimit && <div className="text-xs text-bad">{t("cust.limitWas", { amount: tk(c.previousLimit) })}</div>}
          </div>
        </div>
        <div className="mt-3">
          <MeterBar value={c.due} max={Math.max(c.creditLimit, c.due) * 1.15 || 1} marker={c.creditLimit} tone={tone} />
        </div>
        {over && <div className="mt-2 text-sm font-semibold text-bad">{t("cust.overLimit")}</div>}
        {c.isNew && <div className="mt-2 text-sm text-brand-dark">{t("cust.newLimitNote")}</div>}
      </Card>

      <Card className="space-y-3">
        <div className="flex gap-2.5">
          <Info size={18} className={cn("mt-0.5 shrink-0", c.risk === "high" ? "text-bad" : c.risk === "medium" ? "text-warn" : "text-ok")} />
          <div>
            <div className="text-xs font-semibold text-ink-3">{t("cust.why")}</div>
            <div className="text-[15px] font-medium">{lang === "bn" ? c.reasonBn : c.reasonEn}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 border-t border-line/70 pt-3">
          <div>
            <div className="text-xs font-semibold text-ink-3">{t("cust.usualPayday")}</div>
            <div className="text-sm font-semibold">{c.paydayDay ? t("cust.aroundThe", { nth: lang === "bn" ? localDigits(String(c.paydayDay), "bn") : ordinalEn(c.paydayDay) }) : "—"}</div>
          </div>
          <div>
            <div className="flex items-center gap-1 text-xs font-semibold text-ink-3">
              <CalendarClock size={12} /> {t("cust.predicted")}
            </div>
            <div className="text-sm font-semibold">{c.predictedPayDate ? date(c.predictedPayDate) : t("cust.noPrediction")}</div>
          </div>
        </div>
      </Card>

      <HoldToggle customerId={c.id} />

      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => setPay(true)} disabled={c.due <= 0}>
          <HandCoins size={18} /> {t("cust.recordPayment")}
        </Button>
        <Button variant="secondary" onClick={() => setRemind(true)} disabled={c.due <= 0}>
          {reminded ? <CheckCircle2 size={18} className="text-ok" /> : <BellRing size={18} />}
          {reminded ? t("cust.reminderSent") : t("cust.sendReminder")}
        </Button>
      </div>

    </div>

      {!compact && (
        <div className="space-y-3">
          <h2 className="px-1 pt-3 text-[15px] font-bold @3xl:pt-1">{t("cust.history")}</h2>
          {history.length === 0 ? (
            <EmptyState text={t("cust.noHistory")} />
          ) : (
            <Card className="p-0!">
              <ul className="divide-y divide-line/70">
                {history.map((e, i) => (
                  <li key={i} className="flex items-center gap-3 px-4 py-2.5">
                    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", e.type === "payment" ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn")}>
                      {e.type === "payment" ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">{e.type === "payment" ? t("cust.payment") : t("cust.baki")}</div>
                      <div className="truncate text-xs text-ink-3">
                        {e.date === DEMO_TODAY ? t("common.today") : date(e.date)}
                        {e.type === "baki" && (lang === "bn" ? e.noteBn : e.noteEn) ? ` · ${lang === "bn" ? e.noteBn : e.noteEn}` : ""}
                      </div>
                    </div>
                    <span className={cn("text-sm font-bold tabular", e.type === "payment" ? "text-ok" : "text-ink")}>
                      {e.type === "payment" ? "−" : "+"}
                      {tk(e.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
    </div>

      <PaymentSheet customerId={c.id} open={pay} onClose={() => setPay(false)} />
      <ReminderSheet customerId={c.id} open={remind} onClose={() => setRemind(false)} />
    </div>
  );
}
