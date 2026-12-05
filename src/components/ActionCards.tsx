"use client";

import { AlertTriangle, BellRing, CheckCircle2, HandCoins, Layers, MessageCircle, PackageCheck, PauseCircle, ShoppingBag, Wallet } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useT } from "@/i18n/useT";
import { dateForDay } from "@/lib/dates";
import type { InsightState } from "@/lib/derive";
import { fmtNum, fmtTk, joinNames } from "@/lib/format";
import type { RestockLine } from "@/lib/types";
import { useDerived, useShop } from "@/store/useShopStore";
import { CustomerDetail } from "./CustomerDetail";
import { PaymentSheet, ReminderSheet } from "./sheets";
import { Badge, Button, Card, cn, MeterBar, Sheet, Stepper } from "./ui";

function firstName(full: string): string {
  return full.split(" ")[0];
}

/** Today's ranked action cards (precomputed in data/insights.ts; progress is simple arithmetic). */
export function ActionCards() {
  const d = useDerived();
  const ordered = [...d.insights].sort((a, b) => Number(a.done) - Number(b.done));
  return (
    <div className="flex flex-col gap-3">
      {ordered.map((s, i) => {
        const rank = d.insights.indexOf(s) + 1;
        switch (s.insight.kind) {
          case "collect":
            return <CollectCard key={s.insight.id} s={s as Extract<InsightState, { insight: { kind: "collect" } }>} rank={rank} />;
          case "restock":
            return <RestockCard key={s.insight.id} s={s as Extract<InsightState, { insight: { kind: "restock" } }>} rank={rank} />;
          case "skip":
            return <SkipCard key={s.insight.id} s={s as Extract<InsightState, { insight: { kind: "skip" } }>} rank={rank} />;
          case "hold":
            return <HoldCard key={s.insight.id} s={s as Extract<InsightState, { insight: { kind: "hold" } }>} rank={rank} />;
        }
        return i;
      })}
    </div>
  );
}

function CardShell({
  rank,
  accent,
  icon,
  title,
  body,
  children,
}: {
  rank: number;
  accent: "bad" | "warn" | "over" | "brand";
  icon: ReactNode;
  title: ReactNode;
  body: ReactNode;
  children?: ReactNode;
}) {
  const { lang } = useT();
  const bar = { bad: "bg-bad", warn: "bg-warn", over: "bg-over", brand: "bg-brand" }[accent];
  const soft = { bad: "bg-bad-soft text-bad", warn: "bg-warn-soft text-warn", over: "bg-over-soft text-over", brand: "bg-brand-soft text-brand" }[accent];
  return (
    <Card className="relative overflow-hidden pl-5!">
      <div className={cn("absolute inset-y-0 left-0 w-1.5", bar)} />
      <div className="flex gap-3">
        <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", soft)}>{icon}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] leading-snug font-bold">{title}</h3>
            <span className="mt-0.5 shrink-0 text-xs font-bold text-ink-3">#{fmtNum(rank, lang)}</span>
          </div>
          <p className="mt-1 text-sm leading-snug text-ink-2">{body}</p>
        </div>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </Card>
  );
}

function DoneRow({ text, onUndo, onView }: { text: string; onUndo?: () => void; onView?: () => void }) {
  const { t } = useT();
  return (
    <Card className="flex items-center gap-3 border-ok/30 bg-ok-soft/60 py-3">
      <CheckCircle2 size={22} className="shrink-0 text-ok" />
      <span className="flex-1 text-sm font-semibold text-ink">{text}</span>
      {onView && (
        <button onClick={onView} className="min-h-10 px-2 text-sm font-bold text-brand">
          {t("card.collect.btn")}
        </button>
      )}
      {onUndo && (
        <button onClick={onUndo} className="min-h-10 px-2 text-sm font-bold text-brand">
          {t("common.undo")}
        </button>
      )}
    </Card>
  );
}

/* ---------------- Collect ---------------- */

function CollectCard({ s, rank }: { s: Extract<InsightState, { insight: { kind: "collect" } }>; rank: number }) {
  const d = useDerived();
  const { t, tk, date, name, lang } = useT();
  const [open, setOpen] = useState(false);
  const ins = s.insight;
  const names = joinNames(ins.customerIds.map((id) => firstName(name(d.customerMap.get(id)!))), lang);
  const cause = d.seed.outflows.find((f) => f.id === ins.causeFlowId);
  const causeDate = date(dateForDay(cause?.day ?? ins.shortDay));

  return (
    <>
      {s.done ? (
        <DoneRow text={t("card.collect.done", { total: tk(s.total), names })} />
      ) : (
        <CardShell
          rank={rank}
          accent={d.shortDay !== null ? "bad" : "brand"}
          icon={d.shortDay !== null ? <AlertTriangle size={20} /> : <Wallet size={20} />}
          title={d.shortDay !== null ? t("card.collect.title", { date: date(dateForDay(d.shortDay)) }) : t("card.collect.titleSafe", { amount: tk(s.remaining), date: causeDate })}
          body={
            d.shortDay !== null
              ? t("card.collect.body", { amount: tk(cause?.amount ?? 0), date: causeDate, total: tk(s.remaining), names })
              : t("card.collect.bodySafe", { names })
          }
        >
          {s.collected > 0 && (
            <div className="mb-3">
              <MeterBar value={s.collected} max={s.total} tone="ok" />
              <div className="mt-1 text-xs font-semibold text-ok">{t("card.collect.progress", { collected: tk(s.collected), total: tk(s.total) })}</div>
            </div>
          )}
          <Button className="w-full" onClick={() => setOpen(true)}>
            <HandCoins size={18} /> {t("card.collect.btn")} {tk(s.remaining)}
          </Button>
        </CardShell>
      )}
      <CollectSheet s={s} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function CollectSheet({ s, open, onClose }: { s: Extract<InsightState, { insight: { kind: "collect" } }>; open: boolean; onClose: () => void }) {
  const d = useDerived();
  const { t, tk, date, name } = useT();
  const reminders = useShop((st) => st.reminders);
  const [payFor, setPayFor] = useState<string | null>(null);
  const [remindFor, setRemindFor] = useState<string | null>(null);
  const cause = d.seed.outflows.find((f) => f.id === s.insight.causeFlowId);

  return (
    <Sheet open={open} onClose={onClose} title={t("collect.title")}>
      <p className="mb-3 text-sm text-ink-2">{t("collect.sub", { date: date(dateForDay(cause?.day ?? s.insight.shortDay)) })}</p>
      <div className={cn("mb-4 rounded-xl px-4 py-3", s.done ? "bg-ok-soft" : "bg-app")}>
        {s.done ? (
          <div className="flex items-center gap-2 font-semibold text-ok">
            <CheckCircle2 size={18} /> {t("collect.allDone")}
          </div>
        ) : (
          <>
            <div className="text-sm font-semibold">{t("collect.remaining", { amount: tk(s.remaining) })}</div>
            <div className="mt-2">
              <MeterBar value={s.collected} max={s.total} tone="ok" />
            </div>
          </>
        )}
      </div>
      <ul className="flex flex-col gap-2.5">
        {s.insight.customerIds.map((id) => {
          const c = d.customerMap.get(id)!;
          const target = s.insight.amounts[id];
          const got = s.perCustomer[id];
          const paid = got >= target;
          return (
            <li key={id} className="rounded-2xl border border-line p-3">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft font-bold text-brand">{name(c).charAt(0)}</div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{name(c)}</div>
                  <div className="text-xs text-ink-3">{c.predictedPayDate && t("collect.expected", { date: date(c.predictedPayDate) })}</div>
                </div>
                <div className="text-right">
                  <div className={cn("font-bold tabular", paid && "text-ok line-through decoration-2")}>{tk(target)}</div>
                  {paid && <Badge tone="ok">{t("collect.paid")}</Badge>}
                  {!paid && reminders[id] && <Badge tone="brand">{t("badge.reminded")}</Badge>}
                </div>
              </div>
              {!paid && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button variant="secondary" size="sm" className="min-h-12" onClick={() => setRemindFor(id)}>
                    <BellRing size={16} /> {reminders[id] ? t("cust.reminderSent") : t("cust.sendReminder")}
                  </Button>
                  <Button size="sm" className="min-h-12" onClick={() => setPayFor(id)}>
                    <HandCoins size={16} /> {t("collect.record")}
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {s.done && (
        <Button variant="soft" className="mt-4 w-full" onClick={onClose}>
          {t("collect.viewChart")}
        </Button>
      )}
      {payFor && <PaymentSheet customerId={payFor} open onClose={() => setPayFor(null)} />}
      {remindFor && <ReminderSheet customerId={remindFor} open onClose={() => setRemindFor(null)} />}
    </Sheet>
  );
}

/* ---------------- Restock ---------------- */

function RestockCard({ s, rank }: { s: Extract<InsightState, { insight: { kind: "restock" } }>; rank: number }) {
  const d = useDerived();
  const { t, tk, name, lang } = useT();
  const undo = useShop((st) => st.undo);
  const [open, setOpen] = useState(false);
  const ins = s.insight;
  const names = joinNames(ins.lines.map((l) => name(d.productMap.get(l.productId)!).split(/[ (]/)[0]), lang);

  if (s.done) return <DoneRow text={t("card.restock.done")} onUndo={() => s.entryId && undo(s.entryId)} />;
  return (
    <>
      <CardShell
        rank={rank}
        accent="bad"
        icon={<ShoppingBag size={20} />}
        title={t("card.restock.title", { n: ins.lines.length })}
        body={t("card.restock.body", { names, budget: tk(ins.budget) })}
      >
        <Button className="w-full" onClick={() => setOpen(true)}>
          <ShoppingBag size={18} /> {t("card.restock.btn")}
        </Button>
      </CardShell>
      {open && <RestockSheet lines={ins.lines} budget={ins.budget} flowId={ins.flowId} insightId={ins.id} onClose={() => setOpen(false)} />}
    </>
  );
}

function RestockSheet({ lines, budget, flowId, insightId, onClose }: { lines: RestockLine[]; budget: number; flowId: string; insightId: string; onClose: () => void }) {
  const d = useDerived();
  const { t, tk, name, num } = useT();
  const add = useShop((st) => st.add);
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(lines.map((l) => [l.productId, l.qty])));
  const [preview, setPreview] = useState(false);
  const rows = lines.map((l) => {
    const p = d.productMap.get(l.productId)!;
    return { p, qty: qty[l.productId], total: qty[l.productId] * p.costPrice };
  });
  const total = rows.reduce((s, r) => s + r.total, 0);
  const over = total - budget;

  return (
    <Sheet
      open
      onClose={onClose}
      title={t("restock.title")}
      tall
      footer={
        <div className="space-y-2">
          <div className={cn("flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold", over > 0 ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok")}>
            {over > 0 ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
            {over > 0 ? t("restock.over", { amount: tk(over), budget: tk(budget) }) : t("restock.fits", { budget: tk(budget) })}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" size="sm" className="min-h-12" onClick={() => setPreview(true)} disabled={total === 0}>
              <MessageCircle size={18} /> {t("restock.share")}
            </Button>
            <Button
              size="sm"
              className="min-h-12"
              disabled={total === 0}
              onClick={() => {
                add(
                  {
                    type: "purchase",
                    items: rows.filter((r) => r.qty > 0).map((r) => ({ productId: r.p.id, qty: r.qty, unitCost: r.p.costPrice })),
                    total,
                    flowId,
                    insightId,
                  },
                  t("toast.received", { amount: tk(total) }),
                );
                onClose();
              }}
            >
              <PackageCheck size={18} /> {t("restock.received")}
            </Button>
          </div>
        </div>
      }
    >
      <p className="mb-3 text-sm text-ink-2">{t("restock.sub")}</p>
      <ul className="divide-y divide-line/70">
        {rows.map((r) => (
          <li key={r.p.id} className="py-3">
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{name(r.p)}</div>
                <div className="text-xs text-ink-3">
                  {tk(r.p.costPrice)} {t("prod.perUnit", { unit: t(`unit.${r.p.unit}`) })} · {t("restock.inStock", { qty: num(r.p.stock) })}
                </div>
              </div>
              <Stepper value={r.qty} onChange={(v) => setQty((q) => ({ ...q, [r.p.id]: v }))} />
            </div>
            <div className="mt-1 text-right text-sm font-semibold tabular">{tk(r.total)}</div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center justify-between border-t-2 border-ink pt-3">
        <span className="font-bold">{t("restock.total")}</span>
        <span className="text-xl font-bold tabular">{tk(total)}</span>
      </div>

      <Sheet open={preview} onClose={() => setPreview(false)} title={t("restock.previewTitle")}>
        <p className="mb-2 text-sm text-ink-2">{t("restock.to")}</p>
        <div className="rounded-2xl bg-[#e7ddd3] p-4">
          <div lang="bn" className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-4 py-3 text-[15px] leading-relaxed whitespace-pre-line shadow-sm">
            {whatsappTextBn(d.seed.shopNameBn, d.seed.areaBn, rows.filter((r) => r.qty > 0).map((r) => ({ nameBn: r.p.nameBn, qty: r.qty, unitBn: unitBn(r.p.unit) })), total)}
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-ink-3">{t("restock.previewNote")}</p>
        <Button className="mt-4 w-full" variant="soft" onClick={() => setPreview(false)}>
          {t("restock.copyDone")}
        </Button>
      </Sheet>
    </Sheet>
  );
}

const UNIT_BN: Record<string, string> = { kg: "কেজি", pc: "পিস", pack: "প্যাকেট", bottle: "বোতল", hali: "হালি", box: "বাক্স", litre: "লিটার" };
const unitBn = (u: string) => UNIT_BN[u] ?? u;

function whatsappTextBn(shop: string, area: string, items: { nameBn: string; qty: number; unitBn: string }[], total: number): string {
  const lines = items.map((it, i) => `${fmtNum(i + 1, "bn")}. ${it.nameBn} — ${fmtNum(it.qty, "bn")} ${it.unitBn}`);
  return `আসসালামু আলাইকুম ভাই,\n${shop}${area ? ` (${area})` : ""} থেকে অর্ডার:\n\n${lines.join("\n")}\n\nমোট আনুমানিক: ${fmtTk(total, "bn")}\nদয়া করে কাল সকালের মধ্যে পাঠাবেন। ধন্যবাদ।`;
}

/* ---------------- Skip reorder ---------------- */

function SkipCard({ s, rank }: { s: Extract<InsightState, { insight: { kind: "skip" } }>; rank: number }) {
  const d = useDerived();
  const { t, tk, name, num } = useT();
  const add = useShop((st) => st.add);
  const undo = useShop((st) => st.undo);
  const p = d.productMap.get(s.insight.productId);
  if (!p) return null;
  if (s.done) return <DoneRow text={t("card.skip.done", { name: name(p), planned: tk(s.planned) })} onUndo={() => s.entryId && undo(s.entryId)} />;
  return (
    <CardShell
      rank={rank}
      accent="over"
      icon={<Layers size={20} />}
      title={t("card.skip.title", { amount: tk(p.tiedUp), name: name(p) })}
      body={t("card.skip.body", { days: num(Math.round(p.cover ?? 0)), planned: tk(s.planned) })}
    >
      <Button
        variant="secondary"
        className="w-full border-over/40 text-over"
        onClick={() => add({ type: "skip", productId: p.id, flowId: s.insight.flowId }, t("toast.skip"))}
      >
        <Layers size={18} /> {t("card.skip.btn")}
      </Button>
    </CardShell>
  );
}

/* ---------------- Hold baki ---------------- */

function HoldCard({ s, rank }: { s: Extract<InsightState, { insight: { kind: "hold" } }>; rank: number }) {
  const d = useDerived();
  const { t, tk, name } = useT();
  const setHold = useShop((st) => st.setHold);
  const [open, setOpen] = useState(false);
  const c = d.customerMap.get(s.insight.customerId);
  if (!c) return null;
  return (
    <>
      {s.done ? (
        <DoneRow text={t("card.hold.done", { name: name(c) })} onUndo={() => setHold(c.id, false)} />
      ) : (
        <CardShell
          rank={rank}
          accent="warn"
          icon={<PauseCircle size={20} />}
          title={t("card.hold.title", { name: name(c) })}
          body={t("card.hold.body", { old: tk(c.previousLimit ?? c.creditLimit), limit: tk(c.creditLimit), due: tk(c.due) })}
        >
          <Button variant="secondary" className="w-full border-warn/40 text-warn" onClick={() => setOpen(true)}>
            <PauseCircle size={18} /> {t("card.hold.btn")}
          </Button>
        </CardShell>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title={t("hold.title")} tall>
        <CustomerDetail id={c.id} compact />
      </Sheet>
    </>
  );
}
