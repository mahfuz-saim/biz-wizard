/**
 * Small deterministic generators for the bulk demo history.
 * No forecasting or scoring happens here: they only produce fake past records
 * from hand-set targets, using a fixed-seed PRNG so every build is identical.
 */
import { addDays, DEMO_TODAY, diffDays, weekday } from "./dates";
import { rngFor } from "./prng";
import type { CustomerEntry } from "./types";

export const HISTORY_DAYS = 90;
export const HISTORY_START = addDays(DEMO_TODAY, -HISTORY_DAYS); // first day of history
export const HISTORY_DATES: string[] = Array.from({ length: HISTORY_DAYS }, (_, i) =>
  addDays(HISTORY_START, i),
);

// Bangladesh weekend is Friday; Friday and Saturday are busier for a mudi shop.
const WEEKDAY_FACTOR = [0.97, 0.95, 0.95, 0.96, 0.98, 1.18, 1.05];

/** Units sold per day for the last 90 days. `trend` > 0 means sales were higher earlier and are slowing down. */
export function generateDailyUnits(key: string, targetDaily: number, trend = 0): number[] {
  const rnd = rngFor(`sales:${key}`);
  return HISTORY_DATES.map((date, i) => {
    const t = i / (HISTORY_DAYS - 1); // 0 → 1
    const trendFactor = 1 + trend * (1 - 2 * t);
    const noise = 0.8 + 0.4 * rnd();
    const base = targetDaily * WEEKDAY_FACTOR[weekday(date)] * trendFactor * noise;
    const whole = Math.floor(base);
    return whole + (rnd() < base - whole ? 1 : 0);
  });
}

export function round10(n: number): number {
  return Math.round(n / 10) * 10;
}

export interface CustomerHistorySpec {
  id: string;
  targetDue: number;
  paydayDay: number;
  /** Days late for each monthly payment, oldest first (Sep, Oct, Nov). */
  delays: number[];
  /** Share of the balance paid each payday. */
  payRatio: number;
  /** Average days between baki purchases. */
  everyDays: number;
  avgBaki: number;
}

const BAKI_NOTES: [string, string][] = [
  ["Rice, dal", "চাল, ডাল"],
  ["Oil, onion", "তেল, পেঁয়াজ"],
  ["Eggs, bread", "ডিম, পাউরুটি"],
  ["Sugar, tea", "চিনি, চা পাতা"],
  ["Soap, detergent", "সাবান, ডিটারজেন্ট"],
  ["Rice, oil, salt", "চাল, তেল, লবণ"],
  ["Biscuits, noodles", "বিস্কুট, নুডলস"],
  ["Potato, onion, eggs", "আলু, পেঁয়াজ, ডিম"],
];

/**
 * Builds 90 days of baki and payment entries that end exactly at `targetDue`,
 * so the due shown in the app is simply the sum of the history.
 */
export function generateCustomerHistory(spec: CustomerHistorySpec): CustomerEntry[] {
  const rnd = rngFor(`cust:${spec.id}`);
  const lastHistoryDay = addDays(DEMO_TODAY, -1);
  const note = () => {
    const [en, bn] = BAKI_NOTES[Math.floor(rnd() * BAKI_NOTES.length)];
    return { noteEn: en, noteBn: bn };
  };

  // Payment dates: the usual payday of each month in the history window, plus that month's delay.
  const paymentDates: string[] = [];
  const months = ["2026-09", "2026-10", "2026-11"];
  months.forEach((m, i) => {
    const d = `${m}-${String(spec.paydayDay).padStart(2, "0")}`;
    const date = addDays(d, spec.delays[i] ?? 0);
    if (diffDays(date, HISTORY_START) >= 8 && diffDays(lastHistoryDay, date) >= 3) {
      paymentDates.push(date);
    }
  });
  const lastPayment = paymentDates[paymentDates.length - 1];

  const entries: CustomerEntry[] = [];
  let balance = 0;

  // Opening balance carried from before the 90-day window.
  const opening = round10(spec.avgBaki * (1 + rnd() * 2));
  entries.push({ date: HISTORY_START, type: "baki", amount: opening, noteEn: "Carried from before", noteBn: "আগের বাকি" });
  balance += opening;

  for (const date of HISTORY_DATES.slice(1)) {
    if (lastPayment && diffDays(date, lastPayment) > 0) break;
    if (rnd() < 1 / spec.everyDays) {
      const amt = Math.max(40, round10(spec.avgBaki * (0.5 + rnd())));
      entries.push({ date, type: "baki", amount: amt, ...note() });
      balance += amt;
    }
    if (paymentDates.includes(date)) {
      let pay = round10(balance * spec.payRatio);
      if (date === lastPayment) {
        // Leave a carry that still lets the post-payment baki reach the target due.
        const carry = balance - pay;
        const wantedCarry = Math.min(carry, Math.max(0, spec.targetDue - 150));
        pay = balance - wantedCarry;
      }
      if (pay > 0) {
        entries.push({ date, type: "payment", amount: pay });
        balance -= pay;
      }
    }
  }

  // Baki taken after the last payment brings the balance to exactly the target due.
  let remaining = spec.targetDue - balance;
  if (remaining < 0) {
    // Only possible when there was no payment at all: settle the difference as a payment.
    entries.push({ date: addDays(lastHistoryDay, -2), type: "payment", amount: -remaining });
    remaining = 0;
  }
  if (remaining > 0) {
    const from = lastPayment ? addDays(lastPayment, 1) : addDays(HISTORY_START, 1);
    const span = Math.max(1, diffDays(lastHistoryDay, from) + 1);
    const pieces = Math.max(1, Math.min(5, Math.round(span / spec.everyDays), Math.floor(remaining / 60)));
    const days = new Set<number>();
    while (days.size < Math.min(pieces, span)) days.add(Math.floor(rnd() * span));
    const sorted = [...days].sort((a, b) => a - b);
    sorted.forEach((offset, i) => {
      const isLast = i === sorted.length - 1;
      const share = isLast ? remaining : Math.max(40, round10((remaining / (sorted.length - i)) * (0.6 + rnd() * 0.8)));
      const amt = isLast ? remaining : Math.min(share, remaining - 40 * (sorted.length - i - 1));
      entries.push({ date: addDays(from, offset), type: "baki", amount: amt, ...note() });
      remaining -= amt;
    });
  }

  entries.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.type === "baki" ? -1 : 1));
  return entries;
}

export function sumHistory(entries: CustomerEntry[]): number {
  return entries.reduce((s, e) => s + (e.type === "baki" ? e.amount : -e.amount), 0);
}
