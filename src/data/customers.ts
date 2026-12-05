/**
 * Demo baki customers. Dues, limits, risk bands, reasons and predicted payment dates
 * are precomputed sample data (hand-written). The 90-day history is generated with a
 * fixed seed so that it ends exactly at each customer's due.
 */
import { generateCustomerHistory, sumHistory } from "@/lib/generate";
import type { Customer, RiskBand } from "@/lib/types";

interface CustomerDef {
  id: string;
  nameEn: string;
  nameBn: string;
  phone: string;
  due: number;
  creditLimit: number;
  previousLimit?: number;
  risk: Exclude<RiskBand, "new">;
  paydayDay: number;
  predictedPayDate: string | null;
  delays: number[];
  payRatio: number;
  everyDays: number;
  avgBaki: number;
  reasonEn?: string;
  reasonBn?: string;
}

const DEFS: CustomerDef[] = [
  // Story: the three customers in the "Collect" card (dues add up to ৳4,200)
  { id: "c01", nameEn: "Shirin Akter", nameBn: "শিরিন আক্তার", phone: "01711-482913", due: 1650, creditLimit: 3000, risk: "low", paydayDay: 15, predictedPayDate: "2026-12-15", delays: [0, 1, 0], payRatio: 1, everyDays: 4, avgBaki: 260 },
  { id: "c02", nameEn: "Jamal Hossain", nameBn: "জামাল হোসেন", phone: "01819-337045", due: 1450, creditLimit: 2500, risk: "low", paydayDay: 15, predictedPayDate: "2026-12-16", delays: [1, 0, 1], payRatio: 1, everyDays: 4, avgBaki: 230 },
  { id: "c03", nameEn: "Nasir Uddin", nameBn: "নাসির উদ্দিন", phone: "01913-620518", due: 1100, creditLimit: 2000, risk: "low", paydayDay: 18, predictedPayDate: "2026-12-18", delays: [0, 0, 1], payRatio: 1, everyDays: 5, avgBaki: 210 },

  // Story: high risk, limit lowered — the "Hold baki" card
  {
    id: "c04", nameEn: "Babul Mia", nameBn: "বাবুল মিয়া", phone: "01552-904377", due: 2350, creditLimit: 2000, previousLimit: 3000, risk: "high",
    paydayDay: 5, predictedPayDate: "2026-12-22", delays: [1, 5, 8], payRatio: 0.6, everyDays: 3, avgBaki: 280,
    reasonEn: "Payments 6 days later than usual over the last 2 months",
    reasonBn: "গত ২ মাসে স্বাভাবিকের চেয়ে ৬ দিন দেরিতে টাকা দিচ্ছেন",
  },

  // Story: close to the limit — the over-limit warning in Sell
  {
    id: "c05", nameEn: "Karim Sheikh", nameBn: "করিম শেখ", phone: "01716-558201", due: 1300, creditLimit: 1500, risk: "medium",
    paydayDay: 20, predictedPayDate: "2026-12-23", delays: [2, 3, 3], payRatio: 0.85, everyDays: 4, avgBaki: 220,
    reasonEn: "Pays in parts; usually clears most of it by the 23rd",
    reasonBn: "ভাগে ভাগে দেন; সাধারণত ২৩ তারিখের মধ্যে বেশিরভাগ শোধ করেন",
  },
  { id: "c06", nameEn: "Rahim Uddin", nameBn: "রহিম উদ্দিন", phone: "01822-146730", due: 400, creditLimit: 2500, risk: "low", paydayDay: 1, predictedPayDate: "2027-01-02", delays: [1, 0, 2], payRatio: 1, everyDays: 4, avgBaki: 240 },

  // Expected collections inside the 14-day window (scheduled inflows in cash.ts)
  { id: "c07", nameEn: "Rafiq Islam", nameBn: "রফিক ইসলাম", phone: "01611-270894", due: 700, creditLimit: 2000, risk: "low", paydayDay: 7, predictedPayDate: "2026-12-08", delays: [1, 1, 0], payRatio: 1, everyDays: 5, avgBaki: 200 },
  { id: "c08", nameEn: "Monir Hossain", nameBn: "মনির হোসেন", phone: "01740-813652", due: 1520, creditLimit: 2000, risk: "medium", paydayDay: 12, predictedPayDate: "2026-12-13", delays: [2, 1, 3], payRatio: 0.8, everyDays: 4, avgBaki: 240 },
  { id: "c09", nameEn: "Lipi Begum", nameBn: "লিপি বেগম", phone: "01926-405117", due: 1280, creditLimit: 2500, risk: "low", paydayDay: 14, predictedPayDate: "2026-12-14", delays: [0, 0, 0], payRatio: 1, everyDays: 4, avgBaki: 220 },
  { id: "c10", nameEn: "Hasan Ali", nameBn: "হাসান আলী", phone: "01515-772039", due: 1500, creditLimit: 2500, risk: "low", paydayDay: 16, predictedPayDate: "2026-12-17", delays: [1, 0, 1], payRatio: 1, everyDays: 4, avgBaki: 250 },
  { id: "c11", nameEn: "Tania Rahman", nameBn: "তানিয়া রহমান", phone: "01833-659284", due: 1140, creditLimit: 2000, risk: "low", paydayDay: 19, predictedPayDate: "2026-12-19", delays: [0, 1, 0], payRatio: 1, everyDays: 5, avgBaki: 230 },

  // Other high-risk customers
  {
    id: "c12", nameEn: "Selim Reza", nameBn: "সেলিম রেজা", phone: "01712-308476", due: 1900, creditLimit: 1500, previousLimit: 2500, risk: "high",
    paydayDay: 10, predictedPayDate: "2026-12-28", delays: [4, 9, 12], payRatio: 0.55, everyDays: 4, avgBaki: 240,
    reasonEn: "Last 2 payments came 9 to 12 days late",
    reasonBn: "শেষ ২টি পেমেন্ট ৯ থেকে ১২ দিন দেরিতে এসেছে",
  },
  {
    id: "c13", nameEn: "Kulsum Bibi", nameBn: "কুলসুম বিবি", phone: "01945-213608", due: 980, creditLimit: 1000, previousLimit: 1500, risk: "high",
    paydayDay: 3, predictedPayDate: "2027-01-05", delays: [2, 4, 6], payRatio: 0.45, everyDays: 6, avgBaki: 180,
    reasonEn: "Paid less than half of the due in the last 2 months",
    reasonBn: "গত ২ মাসে বাকির অর্ধেকেরও কম শোধ করেছেন",
  },

  // Steady customers, mostly paying around the start of the month
  { id: "c14", nameEn: "Faruk Ahmed", nameBn: "ফারুক আহমেদ", phone: "01618-947352", due: 860, creditLimit: 1500, risk: "medium", paydayDay: 22, predictedPayDate: "2026-12-26", delays: [3, 2, 4], payRatio: 0.8, everyDays: 5, avgBaki: 190 },
  { id: "c15", nameEn: "Rokeya Khatun", nameBn: "রোকেয়া খাতুন", phone: "01729-581640", due: 620, creditLimit: 2000, risk: "low", paydayDay: 1, predictedPayDate: "2027-01-01", delays: [0, 0, 1], payRatio: 1, everyDays: 5, avgBaki: 210 },
  { id: "c16", nameEn: "Abdul Mannan", nameBn: "আব্দুল মান্নান", phone: "01817-402985", due: 1050, creditLimit: 1500, risk: "medium", paydayDay: 24, predictedPayDate: "2026-12-27", delays: [2, 3, 3], payRatio: 0.8, everyDays: 5, avgBaki: 220 },
  { id: "c17", nameEn: "Shahana Parvin", nameBn: "শাহানা পারভীন", phone: "01923-118457", due: 340, creditLimit: 1500, risk: "low", paydayDay: 1, predictedPayDate: "2027-01-02", delays: [1, 1, 1], payRatio: 1, everyDays: 6, avgBaki: 170 },
  { id: "c18", nameEn: "Mizanur Rahman", nameBn: "মিজানুর রহমান", phone: "01534-690271", due: 780, creditLimit: 2000, risk: "low", paydayDay: 1, predictedPayDate: "2027-01-01", delays: [0, 1, 0], payRatio: 1, everyDays: 5, avgBaki: 200 },
  { id: "c19", nameEn: "Delwar Hossain", nameBn: "দেলোয়ার হোসেন", phone: "01715-874063", due: 1230, creditLimit: 1800, risk: "medium", paydayDay: 26, predictedPayDate: "2026-12-30", delays: [3, 4, 4], payRatio: 0.8, everyDays: 4, avgBaki: 220 },
  { id: "c20", nameEn: "Josna Akter", nameBn: "জোসনা আক্তার", phone: "01828-365190", due: 450, creditLimit: 1500, risk: "low", paydayDay: 2, predictedPayDate: "2027-01-03", delays: [0, 1, 1], payRatio: 1, everyDays: 6, avgBaki: 180 },
  { id: "c21", nameEn: "Sumon Mia", nameBn: "সুমন মিয়া", phone: "01612-539846", due: 290, creditLimit: 1200, risk: "low", paydayDay: 1, predictedPayDate: "2027-01-01", delays: [0, 0, 0], payRatio: 1, everyDays: 7, avgBaki: 150 },
  { id: "c22", nameEn: "Parvin Sultana", nameBn: "পারভীন সুলতানা", phone: "01931-724058", due: 0, creditLimit: 2000, risk: "low", paydayDay: 30, predictedPayDate: null, delays: [0, 0, 0], payRatio: 1, everyDays: 6, avgBaki: 200 },
  { id: "c23", nameEn: "Habib Ullah", nameBn: "হাবিব উল্লাহ", phone: "01741-286935", due: 940, creditLimit: 1500, risk: "medium", paydayDay: 25, predictedPayDate: "2026-12-29", delays: [2, 4, 3], payRatio: 0.8, everyDays: 5, avgBaki: 200 },
  { id: "c24", nameEn: "Nazma Begum", nameBn: "নাজমা বেগম", phone: "01819-640372", due: 520, creditLimit: 1500, risk: "low", paydayDay: 3, predictedPayDate: "2027-01-04", delays: [1, 0, 1], payRatio: 1, everyDays: 6, avgBaki: 180 },
  { id: "c25", nameEn: "Alamgir Kabir", nameBn: "আলমগীর কবির", phone: "01557-913420", due: 160, creditLimit: 1000, risk: "low", paydayDay: 1, predictedPayDate: "2027-01-02", delays: [0, 0, 0], payRatio: 1, everyDays: 8, avgBaki: 160 },
];

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const bnNum = (n: number) => String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);

function ordinal(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${s}`;
}

function defaultReason(d: CustomerDef): [string, string] {
  if (d.risk === "low") {
    return [
      `Pays on time, usually around the ${ordinal(d.paydayDay)}`,
      `সময়মতো দেন, সাধারণত ${bnNum(d.paydayDay)} তারিখের দিকে`,
    ];
  }
  return [
    `Usually pays 2 to 4 days after the ${ordinal(d.paydayDay)}, in parts`,
    `সাধারণত ${bnNum(d.paydayDay)} তারিখের ২ থেকে ৪ দিন পরে, ভাগে ভাগে দেন`,
  ];
}

export const customers: Customer[] = DEFS.map((d) => {
  const history = generateCustomerHistory({
    id: d.id,
    targetDue: d.due,
    paydayDay: d.paydayDay,
    delays: d.delays,
    payRatio: d.payRatio,
    everyDays: d.everyDays,
    avgBaki: d.avgBaki,
  });
  const [reasonEn, reasonBn] = d.reasonEn && d.reasonBn ? [d.reasonEn, d.reasonBn] : defaultReason(d);
  return {
    id: d.id,
    nameEn: d.nameEn,
    nameBn: d.nameBn,
    phone: d.phone,
    // Derived from the history, which is built to end exactly at the hand-set due.
    due: sumHistory(history),
    creditLimit: d.creditLimit,
    previousLimit: d.previousLimit,
    risk: d.risk,
    reasonEn,
    reasonBn,
    paydayDay: d.paydayDay,
    predictedPayDate: d.predictedPayDate,
    history,
  };
});

/** Hand-set dues, used by the data checks to confirm the history adds up. */
export const customerTargetDues: Record<string, number> = Object.fromEntries(DEFS.map((d) => [d.id, d.due]));

export const customerById = (id: string) => customers.find((c) => c.id === id);
