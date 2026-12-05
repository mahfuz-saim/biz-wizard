/**
 * Verifies that the demo data tells a consistent story. Runs before every build
 * (npm run build → prebuild) and fails the build if any invariant breaks.
 */
import { avgDailyCashIn } from "../src/data/cash";
import { customers, customerTargetDues } from "../src/data/customers";
import { demoShop } from "../src/data/demoShop";
import { measuredAvgDailyCashSales, monthlySales } from "../src/data/transactions";
import { voicePhrases } from "../src/data/voice";
import { derive, type Entry } from "../src/lib/derive";
import { sumHistory } from "../src/lib/generate";

let failures = 0;
const verbose = process.argv.includes("--verbose");
function check(cond: boolean, msg: string) {
  if (!cond) {
    failures++;
    console.error(`  ✗ ${msg}`);
  } else if (verbose) {
    console.log(`  ✓ ${msg}`);
  }
}

const base = derive(demoShop, [], {});
const fmt = (pts: { day: number; value: number }[]) => pts.map((p) => `d${p.day}:${p.value}`).join("  ");

console.log("BizWizard demo data checks");
if (verbose) {
  console.log("  forecast:", fmt(base.forecast));
  console.log("  measured avg daily cash sales:", measuredAvgDailyCashSales, " monthly sales:", monthlySales);
  for (const p of base.products) {
    console.log(`  ${p.id.padEnd(16)} stock ${String(p.stock).padStart(4)} avg ${String(p.avgDailySales).padStart(5)} rp ${String(p.reorderPoint).padStart(3)} cover ${p.cover?.toFixed(1).padStart(5)} ${p.status} tied ${p.tiedUp}`);
  }
}

// 1. Customer dues are the sum of their history and match the hand-set dues.
for (const c of customers) {
  check(sumHistory(c.history) === c.due, `${c.id} due equals its history`);
  check(c.due === customerTargetDues[c.id], `${c.id} due matches the hand-set due (${c.due} vs ${customerTargetDues[c.id]})`);
  check(c.history.every((e) => e.amount > 0), `${c.id} history amounts are positive`);
  let running = 0;
  let neverNegative = true;
  for (const e of c.history) {
    running += e.type === "baki" ? e.amount : -e.amount;
    if (running < 0) neverNegative = false;
  }
  check(neverNegative, `${c.id} balance never goes negative in history`);
}

// 2. Cash inflow average agrees with the transaction history (within 3%).
check(
  Math.abs(avgDailyCashIn - measuredAvgDailyCashSales) / measuredAvgDailyCashSales < 0.03,
  `avgDailyCashIn ${avgDailyCashIn} ≈ measured ${measuredAvgDailyCashSales}`,
);

// 3. Scheduled collections never exceed the customer's due.
for (const f of demoShop.inflows) {
  const c = base.customerMap.get(f.customerId!);
  check(!!c && f.amount <= c.due, `inflow ${f.id} ≤ due of ${f.customerId}`);
}

// 4. The forecast dips below zero around day 6–8, mainly because of the distributor order.
check(base.shortDay !== null && base.shortDay >= 6 && base.shortDay <= 8, `forecast first goes below zero on day 6–8 (got ${base.shortDay})`);
check(base.forecast.filter((p) => p.value < 0).every((p) => p.day >= 6 && p.day <= 9), "negative days are all within days 6–9");

// 5. The collect card adds up and fixes the forecast.
const collect = demoShop.insights.find((i) => i.kind === "collect");
check(!!collect, "collect insight exists");
if (collect && collect.kind === "collect") {
  const sum = collect.customerIds.reduce((s, id) => s + collect.amounts[id], 0);
  check(sum === 4200, `collect card total is ৳4,200 (got ${sum})`);
  for (const id of collect.customerIds) {
    check(collect.amounts[id] === base.customerMap.get(id)?.due, `collect amount for ${id} equals their due`);
    check(demoShop.inflows.some((f) => f.customerId === id && f.day > (base.shortDay ?? 0)), `${id} is expected to pay only after the shortfall`);
  }
  check(collect.shortDay === base.shortDay, "collect card short day matches the forecast");
  const log: Entry[] = collect.customerIds.map((id, i) => ({ id: `t${i}`, seq: i, time: "09:00", type: "payment", customerId: id, amount: collect.amounts[id] }));
  const after = derive(demoShop, log, {});
  if (verbose) console.log("  after collecting:", fmt(after.forecast));
  check(after.shortDay === null, "collecting from the 3 customers keeps every day ≥ 0");
  check(after.minForecast.value >= 500, `…with at least ৳500 to spare (min ${after.minForecast.value})`);
  const st = after.insights.find((s) => s.insight.kind === "collect");
  check(!!st && st.done, "collect card is ticked after collecting");
}

// 6. Restock card: 5 understock items, cost adds up to the budget and the planned outflow.
const restock = demoShop.insights.find((i) => i.kind === "restock");
if (restock && restock.kind === "restock") {
  const total = restock.lines.reduce((s, l) => s + l.qty * base.productMap.get(l.productId)!.costPrice, 0);
  check(total === restock.budget, `restock order total ${total} = budget ${restock.budget}`);
  const flow = demoShop.outflows.find((f) => f.id === restock.flowId);
  check(flow?.amount === restock.budget, "restock planned outflow equals the order total");
  check(restock.lines.every((l) => base.productMap.get(l.productId)?.status === "understock"), "every restock item is understock");
  const understock = base.products.filter((p) => p.status === "understock").map((p) => p.id);
  check(understock.length >= 5, `at least 5 items close to running out (got ${understock.join(", ")})`);
  const log: Entry[] = [{ id: "r", seq: 1, time: "09:00", type: "purchase", items: restock.lines.map((l) => ({ productId: l.productId, qty: l.qty, unitCost: base.productMap.get(l.productId)!.costPrice })), total, flowId: restock.flowId, insightId: restock.id }];
  const after = derive(demoShop, log, {});
  check(after.forecast.slice(2).every((p, i) => p.value === base.forecast[i + 2].value), "receiving the restock leaves days ≥ 2 unchanged");
  check(after.forecast.slice(0, 6).every((p) => p.value > 0), "after receiving the restock days 0–5 stay positive");
}

// 7. Overstock: 2–3 items, the skip card item is overstocked with ~৳3,000 tied up.
const over = base.products.filter((p) => p.status === "overstock");
check(over.length >= 2 && over.length <= 3, `2–3 overstocked items (got ${over.map((p) => p.id).join(", ")})`);
const skip = demoShop.insights.find((i) => i.kind === "skip");
if (skip && skip.kind === "skip") {
  const p = base.productMap.get(skip.productId)!;
  check(p.status === "overstock", `skip item ${p.id} is overstocked`);
  check(Math.abs(p.tiedUp - 3000) <= 300, `skip item has about ৳3,000 tied up (got ${p.tiedUp})`);
}

// 8. Hold card: high-risk customer with a lowered limit.
const hold = demoShop.insights.find((i) => i.kind === "hold");
if (hold && hold.kind === "hold") {
  const c = base.customerMap.get(hold.customerId)!;
  check(c.risk === "high" && !!c.previousLimit && c.previousLimit > c.creditLimit, `${c.id} is high risk with a lowered limit`);
}
check(customers.filter((c) => c.risk === "high").length >= 2, "2–3 high-risk customers");

// 9. Karim is close to his limit so a small baki sale triggers the warning.
const karim = base.customerMap.get("c05")!;
check(karim.creditLimit - karim.due <= 300 && karim.creditLimit - karim.due > 0, "Karim is within ৳300 of his limit");

// 10. Voice phrases point at real customers and products, and stated totals add up.
for (const v of voicePhrases) {
  if (v.customerId) check(base.customerMap.has(v.customerId), `voice phrase customer ${v.customerId} exists`);
  for (const it of v.items) check(base.productMap.has(it.productId), `voice phrase product ${it.productId} exists`);
  const total = v.items.reduce((s, it) => s + it.qty * base.productMap.get(it.productId)!.sellPrice, 0);
  if (v.statedTotal) check(total === v.statedTotal, `voice phrase total ${total} = stated ${v.statedTotal}`);
}

if (failures) {
  console.error(`\n${failures} data check(s) failed.`);
  process.exit(1);
}
console.log("All data checks passed.");
