import { describe, expect, it } from "vitest";
import { demoShop } from "@/data/demoShop";
import { derive, type Entry } from "./derive";
import { fmtTk, groupIndian, toBnDigits } from "./format";

let seq = 0;
const e = (x: Record<string, unknown>): Entry => ({ id: `t${++seq}`, seq, time: "10:00", ...x }) as Entry;

const base = derive(demoShop, [], {});
const rice = base.productMap.get("rice-miniket")!;
const karim = base.customerMap.get("c05")!;

describe("derive: simple arithmetic", () => {
  it("cash sale: cash += total, stock −= qty", () => {
    const d = derive(demoShop, [e({ type: "sale", items: [{ productId: "rice-miniket", qty: 2, price: 82 }], total: 164, cashPart: 164, bakiPart: 0 })], {});
    expect(d.cash).toBe(base.cash + 164);
    expect(d.productMap.get("rice-miniket")!.stock).toBe(rice.stock - 2);
    expect(d.forecast[14].value).toBe(base.forecast[14].value + 164);
  });

  it("baki sale: due += total, stock −= qty, cash unchanged", () => {
    const d = derive(demoShop, [e({ type: "sale", items: [{ productId: "rice-miniket", qty: 5, price: 82 }], total: 410, cashPart: 0, bakiPart: 410, customerId: "c05" })], {});
    expect(d.cash).toBe(base.cash);
    expect(d.customerMap.get("c05")!.due).toBe(karim.due + 410);
    expect(d.bakiTotal).toBe(base.bakiTotal + 410);
  });

  it("partial cash splits between cash and due", () => {
    const d = derive(demoShop, [e({ type: "sale", items: [{ productId: "rice-miniket", qty: 5, price: 82 }], total: 410, cashPart: 210, bakiPart: 200, customerId: "c05" })], {});
    expect(d.cash).toBe(base.cash + 210);
    expect(d.customerMap.get("c05")!.due).toBe(karim.due + 200);
  });

  it("payment moves a scheduled collection to today", () => {
    const d = derive(demoShop, [e({ type: "payment", customerId: "c01", amount: 1650 })], {});
    expect(d.cash).toBe(base.cash + 1650);
    expect(d.customerMap.get("c01")!.due).toBe(0);
    expect(d.inflows.find((f) => f.customerId === "c01")).toBeUndefined();
    // Earlier days rise, the end of the window is unchanged (cash only moved earlier).
    expect(d.forecast[7].value).toBe(base.forecast[7].value + 1650);
    expect(d.forecast[14].value).toBe(base.forecast[14].value);
  });

  it("collecting from the 3 suggested customers keeps every day ≥ 0", () => {
    expect(base.shortDay).toBe(7);
    const d = derive(
      demoShop,
      [e({ type: "payment", customerId: "c01", amount: 1650 }), e({ type: "payment", customerId: "c02", amount: 1450 }), e({ type: "payment", customerId: "c03", amount: 1100 })],
      {},
    );
    expect(d.shortDay).toBeNull();
    expect(d.insights.find((s) => s.insight.kind === "collect")!.done).toBe(true);
  });

  it("skipping a reorder removes its planned outflow", () => {
    const d = derive(demoShop, [e({ type: "skip", productId: "oil-mustard", flowId: "out-mustard" })], {});
    expect(d.outflows.some((f) => f.id === "out-mustard")).toBe(false);
    expect(d.forecast[4].value).toBe(base.forecast[4].value + 3000);
    expect(d.forecast[3].value).toBe(base.forecast[3].value);
  });

  it("marking a restock received: stock up, cash down today, planned outflow gone", () => {
    const d = derive(demoShop, [e({ type: "purchase", items: [{ productId: "rice-miniket", qty: 25, unitCost: 74 }], total: 1850, flowId: "out-restock", insightId: "ins-restock" })], {});
    expect(d.productMap.get("rice-miniket")!.stock).toBe(rice.stock + 25);
    expect(d.cash).toBe(base.cash - 1850);
    expect(d.outflows.some((f) => f.id === "out-restock")).toBe(false);
    expect(d.productMap.get("rice-miniket")!.status).toBe("healthy");
  });

  it("expense can pay a scheduled bill", () => {
    const d = derive(demoShop, [e({ type: "expense", category: "rent", amount: 10000, flowId: "out-rent" })], {});
    expect(d.cash).toBe(base.cash - 10000);
    expect(d.forecast[14].value).toBe(base.forecast[14].value);
  });

  it("undo = removing the entry restores everything", () => {
    const d = derive(demoShop, [], {});
    expect(d.cash).toBe(base.cash);
    expect(d.forecast).toEqual(base.forecast);
  });
});

describe("format", () => {
  it("uses Bangladeshi grouping", () => {
    expect(groupIndian(125000)).toBe("1,25,000");
    expect(groupIndian(999)).toBe("999");
    expect(groupIndian(12345678)).toBe("1,23,45,678");
    expect(fmtTk(125000, "en")).toBe("৳1,25,000");
    expect(fmtTk(-3400, "en")).toBe("−৳3,400");
  });
  it("uses Bangla digits in বাংলা mode", () => {
    expect(fmtTk(12500, "bn")).toBe("৳১২,৫০০");
    expect(toBnDigits("2026")).toBe("২০২৬");
  });
});
