/**
 * Scripted "auto-play" day for the demo shop (Maa Store). Every step records a real entry
 * (or hold / reminder) through the shop store, so all numbers, charts, cards and lists update
 * exactly as if the shopkeeper had tapped through the app.
 * Steps assume they run in order on a freshly loaded demo shop.
 */
import { newCustomer, newProduct } from "@/components/sheets";
import { translate, type TKey } from "@/i18n/translate";
import { fmtTk } from "@/lib/format";
import type { Lang } from "@/lib/types";
import { useShop } from "@/store/useShopStore";
import type { SaleItem } from "./derive";

export type DemoKind =
  | "sale"
  | "baki"
  | "split"
  | "payment"
  | "expense"
  | "purchase"
  | "restock"
  | "skip"
  | "hold"
  | "reminder"
  | "newCustomer"
  | "newProduct";

export interface DemoStep {
  kind: DemoKind;
  /** Performs the step and returns the message describing it, in `lang`. */
  run: (lang: Lang) => string;
}

const NEW_CUSTOMER_ID = "cn-demo-1";
const NEW_PRODUCT_ID = "pn-demo-1";

const shop = () => useShop.getState();
const tr = (lang: Lang, key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
const tk = (n: number, lang: Lang) => fmtTk(n, lang);

function productOf(id: string) {
  const s = shop();
  const fromSeed = s.seed.products.find((p) => p.id === id);
  if (fromSeed) return fromSeed;
  for (const e of s.log) if (e.type === "addProduct" && e.product.id === id) return e.product;
  throw new Error(`demo: unknown product ${id}`);
}

function customerName(id: string, lang: Lang): string {
  const s = shop();
  let c = s.seed.customers.find((x) => x.id === id);
  if (!c) for (const e of s.log) if (e.type === "addCustomer" && e.customer.id === id) c = e.customer;
  if (!c) throw new Error(`demo: unknown customer ${id}`);
  return lang === "bn" ? c.nameBn || c.nameEn : c.nameEn || c.nameBn;
}

function customerDue(id: string): { due: number; limit: number } {
  const s = shop();
  let c = s.seed.customers.find((x) => x.id === id);
  if (!c) for (const e of s.log) if (e.type === "addCustomer" && e.customer.id === id) c = e.customer;
  if (!c) throw new Error(`demo: unknown customer ${id}`);
  let due = c.due;
  for (const e of s.log) {
    if (e.type === "sale" && e.customerId === id) due += e.bakiPart;
    if (e.type === "payment" && e.customerId === id) due -= e.amount;
  }
  return { due, limit: c.creditLimit };
}

function items(lines: [string, number][]): { items: SaleItem[]; total: number } {
  const list = lines.map(([productId, qty]) => ({ productId, qty, price: productOf(productId).sellPrice }));
  return { items: list, total: list.reduce((s, x) => s + x.qty * x.price, 0) };
}

function cashSale(lines: [string, number][]): DemoStep {
  return {
    kind: "sale",
    run: (lang) => {
      const { items: its, total } = items(lines);
      shop().add({ type: "sale", items: its, total, cashPart: total, bakiPart: 0 });
      return tr(lang, "toast.saleCash", { amount: tk(total, lang) });
    },
  };
}

function bakiSale(customerId: string, lines: [string, number][]): DemoStep {
  return {
    kind: "baki",
    run: (lang) => {
      const { items: its, total } = items(lines);
      shop().add({ type: "sale", items: its, total, cashPart: 0, bakiPart: total, customerId });
      return tr(lang, "toast.saleBaki", { amount: tk(total, lang), name: customerName(customerId, lang) });
    },
  };
}

/** Baki sale that would cross the safe limit: the customer pays the excess in cash. */
function splitSale(customerId: string, lines: [string, number][]): DemoStep {
  return {
    kind: "split",
    run: (lang) => {
      const { items: its, total } = items(lines);
      const { due, limit } = customerDue(customerId);
      const cashPart = Math.min(total, Math.max(0, due + total - limit));
      const bakiPart = total - cashPart;
      shop().add({ type: "sale", items: its, total, cashPart, bakiPart, customerId: bakiPart > 0 ? customerId : undefined });
      return tr(lang, "toast.saleSplit", { cash: tk(cashPart, lang), baki: tk(bakiPart, lang), name: customerName(customerId, lang) });
    },
  };
}

function payment(customerId: string, amount: number): DemoStep {
  return {
    kind: "payment",
    run: (lang) => {
      shop().add({ type: "payment", customerId, amount });
      return tr(lang, "toast.payment", { amount: tk(amount, lang), name: customerName(customerId, lang) });
    },
  };
}

function expense(category: "transport" | "other" | "staff", amount: number): DemoStep {
  return {
    kind: "expense",
    run: (lang) => {
      shop().add({ type: "expense", category, amount });
      return `${tr(lang, "toast.expense", { amount: tk(amount, lang) })} · ${tr(lang, `cat.${category}`)}`;
    },
  };
}

function purchase(lines: [string, number][]): DemoStep {
  return {
    kind: "purchase",
    run: (lang) => {
      const its = lines.map(([productId, qty]) => ({ productId, qty, unitCost: productOf(productId).costPrice }));
      const total = its.reduce((s, x) => s + x.qty * x.unitCost, 0);
      shop().add({ type: "purchase", items: its, total });
      return tr(lang, "toast.purchase", { amount: tk(total, lang) });
    },
  };
}

export const DEMO_STEPS: DemoStep[] = [
  cashSale([
    ["rice-miniket", 5],
    ["eggs", 2],
  ]),
  cashSale([
    ["biscuit", 4],
    ["soft-drink", 2],
  ]),
  bakiSale("c06", [
    ["dal-deshi", 2],
    ["onion", 3],
  ]),
  // The "Collect ৳4,200" card: Shirin, Jamal and Nasir pay, and the cash guard turns green.
  payment("c01", 1650),
  expense("transport", 120),
  payment("c02", 1450),
  cashSale([
    ["soap", 2],
    ["detergent", 1],
  ]),
  payment("c03", 1100),
  {
    kind: "hold",
    run: (lang) => {
      shop().setHold("c04", true);
      return tr(lang, "toast.hold", { name: customerName("c04", lang) });
    },
  },
  {
    kind: "reminder",
    run: (lang) => {
      shop().markReminder("c12");
      return tr(lang, "toast.reminder", { name: customerName("c12", lang) });
    },
  },
  {
    kind: "skip",
    run: (lang) => {
      shop().add({ type: "skip", productId: "oil-mustard", flowId: "out-mustard" });
      return tr(lang, "toast.skip");
    },
  },
  {
    kind: "restock",
    run: (lang) => {
      const lines: [string, number][] = [
        ["rice-miniket", 25],
        ["dal-deshi", 10],
        ["oil-soy-1l", 10],
        ["sugar", 8],
        ["atta-2kg", 5],
      ];
      const its = lines.map(([productId, qty]) => ({ productId, qty, unitCost: productOf(productId).costPrice }));
      const total = its.reduce((s, x) => s + x.qty * x.unitCost, 0);
      shop().add({ type: "purchase", items: its, total, flowId: "out-restock", insightId: "ins-restock" });
      return tr(lang, "toast.received", { amount: tk(total, lang) });
    },
  },
  splitSale("c05", [
    ["rice-nazirshail", 3],
    ["tea-400g", 1],
  ]),
  {
    kind: "newCustomer",
    run: (lang) => {
      const c = newCustomer(NEW_CUSTOMER_ID, "Sharmin Nahar", "শারমিন নাহার", "01712-555018", 0);
      shop().add({ type: "addCustomer", customer: c });
      return tr(lang, "toast.addCustomer", { name: lang === "bn" ? c.nameBn : c.nameEn });
    },
  },
  bakiSale(NEW_CUSTOMER_ID, [
    ["bread", 2],
    ["eggs", 1],
  ]),
  {
    kind: "newProduct",
    run: (lang) => {
      const p = newProduct(NEW_PRODUCT_ID, "Ginger", "আদা", "kg", 240, 210, 5);
      shop().add({ type: "addProduct", product: p });
      return tr(lang, "toast.addProduct", { name: lang === "bn" ? p.nameBn : p.nameEn });
    },
  },
  cashSale([
    [NEW_PRODUCT_ID, 1],
    ["garlic", 1],
  ]),
  payment("c08", 500),
  expense("other", 60),
  purchase([
    ["eggs", 30],
    ["onion", 20],
  ]),
  cashSale([
    ["tea-400g", 1],
    ["sugar", 2],
    ["milk-powder", 1],
  ]),
];
