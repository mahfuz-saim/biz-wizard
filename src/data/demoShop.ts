import type { ShopSeed } from "@/lib/types";
import { avgDailyCashIn, avgDailySmallCosts, cashInHand, inflows, outflows } from "./cash";
import { customers } from "./customers";
import { insights, shopProfile } from "./insights";
import { products } from "./products";
import { monthExpenses, monthlySales, sales30 } from "./transactions";

/** "Maa Store", a mudi dokan in Mirpur, Dhaka, with ~3 months of demo history. */
export const demoShop: ShopSeed = {
  kind: "demo",
  shopNameEn: "Maa Store",
  shopNameBn: "মা স্টোর",
  areaEn: "Mirpur, Dhaka",
  areaBn: "মিরপুর, ঢাকা",
  cash: cashInHand,
  avgDailyCashIn,
  avgDailySmallCosts,
  products,
  customers,
  inflows,
  outflows,
  insights,
  sales30,
  monthExpenses,
  monthlySales,
  profile: shopProfile,
  hasHistory: true,
};
