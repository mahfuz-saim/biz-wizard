/**
 * Everything on screen is computed here from (seed data + the in-memory log of entries).
 * Only simple arithmetic is used:
 *   cash sale:  cash += total, stock −= qty
 *   baki sale:  due += total,  stock −= qty
 *   payment:    due −= amount, cash += amount (and the customer's scheduled inflow shrinks)
 *   purchase:   stock += qty,  cash −= cost (and a linked planned outflow is removed)
 *   expense:    cash −= amount (and a linked scheduled bill/rent is removed)
 *   forecast(d) = cash + d × (avg cash-sales in − avg small costs) + inflows ≤ d − outflows ≤ d
 * Undo just removes an entry from the log and everything is recomputed.
 */
import { DEMO_TODAY, dateForDay } from "./dates";
import { cashTiedUp, daysOfCover, stockStatus } from "./stock";
import type {
  Customer,
  CustomerEntry,
  Expense,
  ExpenseCategory,
  Flow,
  Insight,
  Product,
  ProductStatus,
  ShopSeed,
} from "./types";

export interface SaleItem {
  productId: string;
  qty: number;
  price: number;
}

interface EntryBase {
  id: string;
  seq: number;
  time: string;
}

export type SaleEntry = EntryBase & {
  type: "sale";
  items: SaleItem[];
  total: number;
  cashPart: number;
  bakiPart: number;
  customerId?: string;
};
export type PurchaseEntry = EntryBase & {
  type: "purchase";
  items: { productId: string; qty: number; unitCost: number }[];
  total: number;
  /** Planned outflow this purchase replaces (restock card). */
  flowId?: string;
  insightId?: string;
};
export type PaymentEntry = EntryBase & { type: "payment"; customerId: string; amount: number };
export type ExpenseEntry = EntryBase & { type: "expense"; category: ExpenseCategory; amount: number; flowId?: string };
export type SkipEntry = EntryBase & { type: "skip"; productId: string; flowId: string };
export type AddCustomerEntry = EntryBase & { type: "addCustomer"; customer: Customer };
export type AddProductEntry = EntryBase & { type: "addProduct"; product: Product };

export type Entry =
  | SaleEntry
  | PurchaseEntry
  | PaymentEntry
  | ExpenseEntry
  | SkipEntry
  | AddCustomerEntry
  | AddProductEntry;

/** An entry as handed to the store (id, seq and time are filled in there). Distributes over the union. */
export type NewEntry = Entry extends infer E ? (E extends Entry ? Omit<E, "id" | "seq" | "time"> : never) : never;

export interface LiveProduct extends Product {
  status: ProductStatus;
  cover: number | null;
  tiedUp: number;
  soldToday: number;
}

export interface LiveCustomer extends Customer {
  paidToday: number;
  bakiToday: number;
}

export interface LiveFlow extends Flow {
  originalAmount: number;
}

export interface ForecastPoint {
  day: number;
  date: string;
  value: number;
}

export type InsightState =
  | { insight: Extract<Insight, { kind: "collect" }>; done: boolean; total: number; collected: number; remaining: number; perCustomer: Record<string, number> }
  | { insight: Extract<Insight, { kind: "restock" }>; done: boolean; entryId?: string }
  | { insight: Extract<Insight, { kind: "skip" }>; done: boolean; entryId?: string; planned: number }
  | { insight: Extract<Insight, { kind: "hold" }>; done: boolean };

export interface MonthExpense extends Expense {
  entryId?: string;
}

export interface Derived {
  seed: ShopSeed;
  cash: number;
  products: LiveProduct[];
  productMap: Map<string, LiveProduct>;
  customers: LiveCustomer[];
  customerMap: Map<string, LiveCustomer>;
  inflows: LiveFlow[];
  outflows: LiveFlow[];
  forecast: ForecastPoint[];
  /** First forecast day below zero, or null when covered. */
  shortDay: number | null;
  minForecast: ForecastPoint;
  bakiTotal: number;
  stockValue: number;
  today: { cashSales: number; bakiSales: number; sales: number; count: number };
  activity: Entry[];
  insights: InsightState[];
  monthExpenses: MonthExpense[];
}

export const FORECAST_DAYS = 14;

export function derive(seed: ShopSeed, log: Entry[], holds: Record<string, boolean>): Derived {
  // ---- products & customers (copies so the seed is never mutated)
  const products = new Map<string, Product & { soldToday: number }>();
  for (const p of seed.products) products.set(p.id, { ...p, soldToday: 0 });
  const customers = new Map<string, Customer & { history: CustomerEntry[]; paidToday: number; bakiToday: number }>();
  for (const c of seed.customers) customers.set(c.id, { ...c, history: [...c.history], paidToday: 0, bakiToday: 0 });

  let cash = seed.cash;
  const removedFlows = new Set<string>();
  const paidByCustomer = new Map<string, number>();
  const today = { cashSales: 0, bakiSales: 0, sales: 0, count: 0 };
  const sessionExpenses: MonthExpense[] = [];

  for (const e of log) {
    switch (e.type) {
      case "addProduct":
        products.set(e.product.id, { ...e.product, soldToday: 0 });
        break;
      case "addCustomer":
        customers.set(e.customer.id, { ...e.customer, history: [...e.customer.history], paidToday: 0, bakiToday: 0 });
        break;
      case "sale": {
        for (const it of e.items) {
          const p = products.get(it.productId);
          if (p) {
            p.stock -= it.qty;
            p.soldToday += it.qty;
          }
        }
        cash += e.cashPart;
        if (e.customerId && e.bakiPart > 0) {
          const c = customers.get(e.customerId);
          if (c) {
            c.due += e.bakiPart;
            c.bakiToday += e.bakiPart;
            c.history.push({ date: DEMO_TODAY, type: "baki", amount: e.bakiPart, noteEn: "Today", noteBn: "আজ" });
          }
        }
        today.cashSales += e.cashPart;
        today.bakiSales += e.bakiPart;
        today.sales += e.total;
        today.count += 1;
        break;
      }
      case "purchase":
        for (const it of e.items) {
          const p = products.get(it.productId);
          if (p) p.stock += it.qty;
        }
        cash -= e.total;
        if (e.flowId) removedFlows.add(e.flowId);
        break;
      case "payment": {
        const c = customers.get(e.customerId);
        if (c) {
          c.due -= e.amount;
          c.paidToday += e.amount;
          c.history.push({ date: DEMO_TODAY, type: "payment", amount: e.amount });
        }
        cash += e.amount;
        paidByCustomer.set(e.customerId, (paidByCustomer.get(e.customerId) ?? 0) + e.amount);
        break;
      }
      case "expense":
        cash -= e.amount;
        if (e.flowId) removedFlows.add(e.flowId);
        sessionExpenses.push({ id: e.id, entryId: e.id, date: DEMO_TODAY, category: e.category, amount: e.amount });
        break;
      case "skip":
        removedFlows.add(e.flowId);
        break;
    }
  }

  // ---- live products
  const liveProducts: LiveProduct[] = [...products.values()].map((p) => ({
    ...p,
    status: stockStatus(p),
    cover: daysOfCover(p),
    tiedUp: cashTiedUp(p),
  }));
  const productMap = new Map(liveProducts.map((p) => [p.id, p]));

  // ---- live customers
  const liveCustomers: LiveCustomer[] = [...customers.values()];
  const customerMap = new Map(liveCustomers.map((c) => [c.id, c]));

  // ---- scheduled flows
  // A payment today moves that customer's expected collection from the future to now.
  const remainingPaid = new Map(paidByCustomer);
  const inflows: LiveFlow[] = [...seed.inflows]
    .sort((a, b) => a.day - b.day)
    .map((f) => {
      let amount = f.amount;
      if (f.customerId) {
        const paid = remainingPaid.get(f.customerId) ?? 0;
        const used = Math.min(paid, amount);
        amount -= used;
        remainingPaid.set(f.customerId, paid - used);
      }
      return { ...f, amount, originalAmount: f.amount };
    })
    .filter((f) => f.amount > 0);
  const outflows: LiveFlow[] = seed.outflows
    .filter((f) => !removedFlows.has(f.id))
    .map((f) => ({ ...f, originalAmount: f.amount }));

  // ---- 14-day forecast
  const drift = seed.avgDailyCashIn - seed.avgDailySmallCosts;
  const forecast: ForecastPoint[] = [];
  for (let d = 0; d <= FORECAST_DAYS; d++) {
    const inSum = inflows.filter((f) => f.day <= d).reduce((s, f) => s + f.amount, 0);
    const outSum = outflows.filter((f) => f.day <= d).reduce((s, f) => s + f.amount, 0);
    forecast.push({ day: d, date: dateForDay(d), value: cash + d * drift + inSum - outSum });
  }
  const short = forecast.find((p) => p.value < 0);
  const minForecast = forecast.reduce((m, p) => (p.value < m.value ? p : m), forecast[0]);

  // ---- insights progress
  const insightStates: InsightState[] = seed.insights.map((ins): InsightState => {
    switch (ins.kind) {
      case "collect": {
        const perCustomer: Record<string, number> = {};
        let total = 0;
        let collected = 0;
        for (const id of ins.customerIds) {
          const target = ins.amounts[id] ?? 0;
          const got = Math.min(target, paidByCustomer.get(id) ?? 0);
          perCustomer[id] = got;
          total += target;
          collected += got;
        }
        return { insight: ins, total, collected, remaining: total - collected, perCustomer, done: collected >= total };
      }
      case "restock": {
        const entry = log.find((e) => e.type === "purchase" && e.insightId === ins.id);
        return { insight: ins, done: !!entry, entryId: entry?.id };
      }
      case "skip": {
        const entry = log.find((e) => e.type === "skip" && e.flowId === ins.flowId);
        const planned = seed.outflows.find((f) => f.id === ins.flowId)?.amount ?? 0;
        return { insight: ins, done: !!entry, entryId: entry?.id, planned };
      }
      case "hold":
        return { insight: ins, done: !!holds[ins.customerId] };
    }
  });

  return {
    seed,
    cash,
    products: liveProducts,
    productMap,
    customers: liveCustomers,
    customerMap,
    inflows,
    outflows,
    forecast,
    shortDay: short ? short.day : null,
    minForecast,
    bakiTotal: liveCustomers.reduce((s, c) => s + c.due, 0),
    stockValue: liveProducts.reduce((s, p) => s + Math.max(0, p.stock) * p.costPrice, 0),
    today,
    activity: [...log].reverse(),
    insights: insightStates,
    monthExpenses: [...seed.monthExpenses, ...sessionExpenses].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
  };
}

/** Entries that only make sense while `entry` exists (e.g. sales to a customer added this session). */
export function dependentsOf(log: Entry[], entry: Entry): Entry[] {
  if (entry.type === "addCustomer") {
    const id = entry.customer.id;
    return log.filter((e) => (e.type === "sale" || e.type === "payment") && e.customerId === id);
  }
  if (entry.type === "addProduct") {
    const id = entry.product.id;
    return log.filter((e) => (e.type === "sale" || e.type === "purchase") && e.items.some((it) => it.productId === id));
  }
  return [];
}

/** After an undo, stock and dues must not go negative (e.g. undoing a purchase whose stock was already sold). */
export function isConsistent(d: Derived): boolean {
  return d.products.every((p) => p.stock >= 0) && d.customers.every((c) => c.due >= 0);
}
