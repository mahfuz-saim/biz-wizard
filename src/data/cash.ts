/**
 * Cash position and scheduled flows for the next 14 days (precomputed sample data).
 * The 14-day forecast is NOT stored: lib/derive.ts computes it from these numbers
 * with plain arithmetic, so it always agrees with the rest of the app.
 *
 * Story: the ৳20,000 distributor order on day 7 (Dec 12) pushes cash below zero on
 * days 7–8. Collecting the ৳4,200 due from Shirin, Jamal and Nasir (scheduled for
 * days 10, 11 and 13) brings that cash in today and keeps every day above zero.
 */
import type { Flow } from "@/lib/types";

export const cashInHand = 32000;

/** Average daily cash sales over the last 30 days (see transactions.ts → measuredAvgDailyCashSales). */
export const avgDailyCashIn = 8810;

/** Average daily small costs: fresh produce bought at the bazar each morning, transport, tea, bags. */
export const avgDailySmallCosts = 8010;

export const inflows: Flow[] = [
  { id: "in-c07", day: 3, amount: 700, kind: "collection", customerId: "c07", labelEn: "Rafiq Islam pays baki", labelBn: "রফিক ইসলামের বাকি আদায়" },
  { id: "in-c08", day: 8, amount: 1200, kind: "collection", customerId: "c08", labelEn: "Monir Hossain pays baki", labelBn: "মনির হোসেনের বাকি আদায়" },
  { id: "in-c09", day: 9, amount: 1000, kind: "collection", customerId: "c09", labelEn: "Lipi Begum pays baki", labelBn: "লিপি বেগমের বাকি আদায়" },
  { id: "in-c01", day: 10, amount: 1650, kind: "collection", customerId: "c01", labelEn: "Shirin Akter pays baki", labelBn: "শিরিন আক্তারের বাকি আদায়" },
  { id: "in-c02", day: 11, amount: 1450, kind: "collection", customerId: "c02", labelEn: "Jamal Hossain pays baki", labelBn: "জামাল হোসেনের বাকি আদায়" },
  { id: "in-c10", day: 12, amount: 1500, kind: "collection", customerId: "c10", labelEn: "Hasan Ali pays baki", labelBn: "হাসান আলীর বাকি আদায়" },
  { id: "in-c03", day: 13, amount: 1100, kind: "collection", customerId: "c03", labelEn: "Nasir Uddin pays baki", labelBn: "নাসির উদ্দিনের বাকি আদায়" },
  { id: "in-c11", day: 14, amount: 900, kind: "collection", customerId: "c11", labelEn: "Tania Rahman pays baki", labelBn: "তানিয়া রহমানের বাকি আদায়" },
];

export const outflows: Flow[] = [
  {
    id: "out-restock", day: 2, amount: 6500, kind: "restock",
    productIds: ["rice-miniket", "dal-deshi", "oil-soy-1l", "sugar", "atta-2kg"],
    labelEn: "Restock: rice, dal, oil, sugar, atta", labelBn: "রিস্টক: চাল, ডাল, তেল, চিনি, আটা",
  },
  { id: "out-mustard", day: 4, amount: 3000, kind: "restock", productIds: ["oil-mustard"], labelEn: "Mustard oil reorder (20 bottles)", labelBn: "সরিষার তেল অর্ডার (২০ বোতল)" },
  { id: "out-electricity", day: 5, amount: 2200, kind: "bill", labelEn: "Electricity bill", labelBn: "বিদ্যুৎ বিল" },
  { id: "out-rent", day: 5, amount: 10000, kind: "rent", labelEn: "Shop rent", labelBn: "দোকান ভাড়া" },
  {
    id: "out-distributor", day: 7, amount: 20000, kind: "distributor",
    productIds: ["rice-nazirshail", "dal-mota", "salt", "biscuit", "noodles"],
    labelEn: "Monthly distributor order (Rahman Traders)", labelBn: "মাসিক ডিস্ট্রিবিউটর অর্ডার (রহমান ট্রেডার্স)",
  },
  { id: "out-supplier", day: 11, amount: 3000, kind: "supplier", productIds: ["soft-drink", "water"], labelEn: "Drinks supplier", labelBn: "পানীয় সাপ্লায়ার" },
];
