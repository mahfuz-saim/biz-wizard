/**
 * 90 days of demo transactions (sales split cash/baki, purchases, expenses), assembled
 * from the generated product and customer histories so that every number agrees:
 * - a day's revenue = Σ units sold × sell price
 * - a day's baki sales = Σ customer baki entries on that day
 * - a day's cash sales = revenue − baki sales
 */
import { addDays, DEMO_TODAY, diffDays } from "@/lib/dates";
import { HISTORY_DATES, HISTORY_DAYS, round10 } from "@/lib/generate";
import { rngFor } from "@/lib/prng";
import type { Expense, ExpenseCategory } from "@/lib/types";
import { customers } from "./customers";
import { products, productUnitHistory } from "./products";

export interface DaySummary {
  date: string;
  revenue: number;
  cashSales: number;
  bakiSales: number;
  collections: number;
  purchases: number;
  expenses: number;
}

export interface Purchase {
  id: string;
  date: string;
  productId: string;
  qty: number;
  unitCost: number;
  total: number;
}

// ---- Purchases: each item is restocked roughly every `targetCoverDays` days.
export const purchases: Purchase[] = products.flatMap((p) => {
  const rnd = rngFor(`buy:${p.id}`);
  const out: Purchase[] = [];
  const cycle = Math.max(3, p.targetCoverDays - 1);
  let day = Math.floor(rnd() * cycle);
  while (day < HISTORY_DAYS) {
    const qty = Math.max(1, Math.round(p.avgDailySales * cycle * (0.9 + rnd() * 0.3)));
    out.push({ id: `pur-${p.id}-${day}`, date: HISTORY_DATES[day], productId: p.id, qty, unitCost: p.costPrice, total: qty * p.costPrice });
    day += cycle + Math.floor(rnd() * 2);
  }
  return out;
});

// ---- Expenses: monthly rent, bill and helper salary, plus weekly transport and owner withdrawals.
const expenseList: Expense[] = [];
let expSeq = 0;
const addExpense = (date: string, category: ExpenseCategory, amount: number) => {
  if (diffDays(date, HISTORY_DATES[0]) < 0 || diffDays(DEMO_TODAY, date) <= 0) return;
  expenseList.push({ id: `exp-${++expSeq}`, date, category, amount });
};
for (const month of ["2026-09", "2026-10", "2026-11", "2026-12"]) {
  addExpense(`${month}-01`, "staff", 6000);
  addExpense(`${month}-10`, "rent", 10000);
  addExpense(`${month}-09`, "electricity", month === "2026-09" ? 2650 : month === "2026-10" ? 2400 : 2150);
}
{
  const rnd = rngFor("expenses");
  HISTORY_DATES.forEach((date, i) => {
    if (i % 7 === 2) addExpense(date, "owner", 3000);
    if (i % 3 === 0) addExpense(date, "transport", round10(200 + rnd() * 200));
    if (rnd() < 0.12) addExpense(date, "other", round10(100 + rnd() * 250));
  });
}
export const expenses: Expense[] = expenseList.sort((a, b) => (a.date < b.date ? -1 : 1));

// ---- Daily summaries
const bakiByDate = new Map<string, number>();
const collectedByDate = new Map<string, number>();
for (const c of customers) {
  for (const e of c.history) {
    const map = e.type === "baki" ? bakiByDate : collectedByDate;
    map.set(e.date, (map.get(e.date) ?? 0) + e.amount);
  }
}

export const dailySummaries: DaySummary[] = HISTORY_DATES.map((date, i) => {
  const revenue = products.reduce((s, p) => s + productUnitHistory[p.id][i] * p.sellPrice, 0);
  const bakiSales = Math.min(revenue, bakiByDate.get(date) ?? 0);
  return {
    date,
    revenue,
    bakiSales,
    cashSales: revenue - bakiSales,
    collections: collectedByDate.get(date) ?? 0,
    purchases: purchases.filter((p) => p.date === date).reduce((s, p) => s + p.total, 0),
    expenses: expenses.filter((e) => e.date === date).reduce((s, e) => s + e.amount, 0),
  };
});

const last30 = dailySummaries.slice(-30);
/** Revenue over the last 30 days. */
export const monthlySales = last30.reduce((s, d) => s + d.revenue, 0);
/** Mean daily cash sales over the last 30 days (cash.ts carries a rounded copy of this). */
export const measuredAvgDailyCashSales = Math.round(last30.reduce((s, d) => s + d.cashSales, 0) / 30);

/** This month's expenses recorded before today. */
export const monthExpenses: Expense[] = expenses.filter((e) => e.date.slice(0, 7) === DEMO_TODAY.slice(0, 7));

/** Last 30 days of units sold per product (oldest first), for the product detail chart. */
export const sales30: Record<string, number[]> = Object.fromEntries(
  products.map((p) => [p.id, productUnitHistory[p.id].slice(HISTORY_DAYS - 30)]),
);

export const yesterday = addDays(DEMO_TODAY, -1);
