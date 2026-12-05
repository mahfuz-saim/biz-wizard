/**
 * Demo products for "Maa Store". Prices, stock, lead times and target sales rates
 * are hand-written; the 90-day sales history is generated from them with a fixed seed,
 * and avg daily sales / reorder points are then derived from that history.
 * Nothing here is a forecast: it is static sample data.
 */
import { generateDailyUnits, HISTORY_DAYS } from "@/lib/generate";
import { stockStatus } from "@/lib/stock";
import type { Product, Unit } from "@/lib/types";

interface ProductDef {
  id: string;
  nameEn: string;
  nameBn: string;
  unit: Unit;
  sellPrice: number;
  costPrice: number;
  stock: number;
  /** Target rate the history generator aims for. */
  targetDaily: number;
  leadTimeDays: number;
  /** Days of safety stock to hold. */
  safetyDays?: number;
  targetCoverDays?: number;
  /** > 0: item is slowing down (used for the slow movers). */
  trend?: number;
}

const DEFS: ProductDef[] = [
  // Story: running out soon (the 5 items in the Restock card)
  { id: "rice-miniket", nameEn: "Miniket rice", nameBn: "মিনিকেট চাল", unit: "kg", sellPrice: 82, costPrice: 74, stock: 30, targetDaily: 14, leadTimeDays: 2 },
  { id: "dal-deshi", nameEn: "Masoor dal (deshi)", nameBn: "দেশি মসুর ডাল", unit: "kg", sellPrice: 140, costPrice: 122, stock: 6, targetDaily: 4, leadTimeDays: 2 },
  { id: "oil-soy-1l", nameEn: "Soybean oil 1L", nameBn: "সয়াবিন তেল ১ লি.", unit: "bottle", sellPrice: 190, costPrice: 176, stock: 9, targetDaily: 6, leadTimeDays: 3 },
  { id: "sugar", nameEn: "Sugar", nameBn: "চিনি", unit: "kg", sellPrice: 135, costPrice: 125, stock: 5, targetDaily: 3.5, leadTimeDays: 2 },
  { id: "atta-2kg", nameEn: "Atta 2kg pack", nameBn: "আটা ২ কেজি প্যাকেট", unit: "pack", sellPrice: 150, costPrice: 134, stock: 3, targetDaily: 2, leadTimeDays: 2 },

  // Story: overstocked (cash tied up)
  { id: "oil-mustard", nameEn: "Mustard oil 500ml", nameBn: "সরিষার তেল ৫০০ মি.লি.", unit: "bottle", sellPrice: 165, costPrice: 150, stock: 26, targetDaily: 0.8, leadTimeDays: 3, trend: 0.25 },
  { id: "oil-soy-5l", nameEn: "Soybean oil 5L", nameBn: "সয়াবিন তেল ৫ লি.", unit: "bottle", sellPrice: 930, costPrice: 885, stock: 18, targetDaily: 0.6, leadTimeDays: 3, trend: 0.2 },
  { id: "juice-mango", nameEn: "Mango juice 250ml", nameBn: "আমের জুস ২৫০ মি.লি.", unit: "bottle", sellPrice: 30, costPrice: 25, stock: 140, targetDaily: 4, leadTimeDays: 3, trend: 0.3 },

  // Everyday items, healthy stock
  { id: "rice-nazirshail", nameEn: "Nazirshail rice", nameBn: "নাজিরশাইল চাল", unit: "kg", sellPrice: 92, costPrice: 84, stock: 55, targetDaily: 6, leadTimeDays: 2 },
  { id: "dal-mota", nameEn: "Masoor dal (bold)", nameBn: "মোটা মসুর ডাল", unit: "kg", sellPrice: 112, costPrice: 100, stock: 32, targetDaily: 4, leadTimeDays: 2 },
  { id: "salt", nameEn: "Salt 1kg", nameBn: "লবণ ১ কেজি", unit: "pack", sellPrice: 45, costPrice: 40, stock: 40, targetDaily: 3, leadTimeDays: 2 },
  { id: "eggs", nameEn: "Eggs", nameBn: "ডিম", unit: "hali", sellPrice: 52, costPrice: 46, stock: 36, targetDaily: 9, leadTimeDays: 1 },
  { id: "onion", nameEn: "Onion", nameBn: "পেঁয়াজ", unit: "kg", sellPrice: 70, costPrice: 60, stock: 30, targetDaily: 7, leadTimeDays: 1 },
  { id: "potato", nameEn: "Potato", nameBn: "আলু", unit: "kg", sellPrice: 35, costPrice: 28, stock: 45, targetDaily: 8, leadTimeDays: 1 },
  { id: "garlic", nameEn: "Garlic", nameBn: "রসুন", unit: "kg", sellPrice: 200, costPrice: 180, stock: 7, targetDaily: 1, leadTimeDays: 2 },
  { id: "tea-400g", nameEn: "Tea leaves 400g", nameBn: "চা পাতা ৪০০ গ্রাম", unit: "pack", sellPrice: 260, costPrice: 236, stock: 14, targetDaily: 1.2, leadTimeDays: 4 },
  { id: "biscuit", nameEn: "Glucose biscuits", nameBn: "গ্লুকোজ বিস্কুট", unit: "pack", sellPrice: 20, costPrice: 17, stock: 90, targetDaily: 12, leadTimeDays: 3 },
  { id: "noodles", nameEn: "Instant noodles", nameBn: "ইনস্ট্যান্ট নুডলস", unit: "pack", sellPrice: 25, costPrice: 21, stock: 64, targetDaily: 8, leadTimeDays: 3 },
  { id: "soap", nameEn: "Bath soap", nameBn: "গোসলের সাবান", unit: "pc", sellPrice: 65, costPrice: 57, stock: 30, targetDaily: 2.5, leadTimeDays: 4 },
  { id: "detergent", nameEn: "Detergent 500g", nameBn: "ডিটারজেন্ট ৫০০ গ্রাম", unit: "pack", sellPrice: 75, costPrice: 66, stock: 25, targetDaily: 2, leadTimeDays: 4 },
  { id: "toothpaste", nameEn: "Toothpaste 100g", nameBn: "টুথপেস্ট ১০০ গ্রাম", unit: "pc", sellPrice: 95, costPrice: 84, stock: 16, targetDaily: 1, leadTimeDays: 4 },
  { id: "chanachur", nameEn: "Chanachur 150g", nameBn: "চানাচুর ১৫০ গ্রাম", unit: "pack", sellPrice: 40, costPrice: 34, stock: 35, targetDaily: 3, leadTimeDays: 3 },
  { id: "soft-drink", nameEn: "Soft drink 500ml", nameBn: "কোমল পানীয় ৫০০ মি.লি.", unit: "bottle", sellPrice: 40, costPrice: 34, stock: 50, targetDaily: 6, leadTimeDays: 3 },
  { id: "water", nameEn: "Drinking water 500ml", nameBn: "খাবার পানি ৫০০ মি.লি.", unit: "bottle", sellPrice: 20, costPrice: 15, stock: 50, targetDaily: 6, leadTimeDays: 3 },
  { id: "milk-powder", nameEn: "Milk powder 500g", nameBn: "গুঁড়া দুধ ৫০০ গ্রাম", unit: "pack", sellPrice: 450, costPrice: 415, stock: 12, targetDaily: 0.9, leadTimeDays: 4 },
  { id: "bread", nameEn: "Bread", nameBn: "পাউরুটি", unit: "pack", sellPrice: 50, costPrice: 42, stock: 18, targetDaily: 5, leadTimeDays: 1 },
  { id: "chira", nameEn: "Flattened rice (chira)", nameBn: "চিড়া", unit: "kg", sellPrice: 90, costPrice: 78, stock: 15, targetDaily: 1.5, leadTimeDays: 2 },
  { id: "suji", nameEn: "Semolina (suji) 500g", nameBn: "সুজি ৫০০ গ্রাম", unit: "pack", sellPrice: 45, costPrice: 38, stock: 18, targetDaily: 1.5, leadTimeDays: 3 },
  { id: "turmeric", nameEn: "Turmeric powder 200g", nameBn: "হলুদ গুঁড়া ২০০ গ্রাম", unit: "pack", sellPrice: 90, costPrice: 78, stock: 14, targetDaily: 1, leadTimeDays: 4 },
  { id: "chili", nameEn: "Chili powder 200g", nameBn: "মরিচ গুঁড়া ২০০ গ্রাম", unit: "pack", sellPrice: 95, costPrice: 82, stock: 13, targetDaily: 1, leadTimeDays: 4 },
  { id: "mosquito-coil", nameEn: "Mosquito coil", nameBn: "মশার কয়েল", unit: "box", sellPrice: 70, costPrice: 60, stock: 20, targetDaily: 2, leadTimeDays: 3 },
];

/** Full 90-day unit history per product (oldest first). */
export const productUnitHistory: Record<string, number[]> = Object.fromEntries(
  DEFS.map((d) => [d.id, generateDailyUnits(d.id, d.targetDaily, d.trend ?? 0)]),
);

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export const products: Product[] = DEFS.map((d) => {
  const last30 = productUnitHistory[d.id].slice(HISTORY_DAYS - 30);
  const avgDailySales = round1(last30.reduce((a, b) => a + b, 0) / 30);
  const safetyStock = Math.ceil(avgDailySales * (d.safetyDays ?? 1.5));
  const reorderPoint = Math.ceil(avgDailySales * d.leadTimeDays + safetyStock);
  const p: Product = {
    id: d.id,
    nameEn: d.nameEn,
    nameBn: d.nameBn,
    unit: d.unit,
    sellPrice: d.sellPrice,
    costPrice: d.costPrice,
    stock: d.stock,
    avgDailySales,
    leadTimeDays: d.leadTimeDays,
    safetyStock,
    reorderPoint,
    targetCoverDays: d.targetCoverDays ?? 7,
    status: "healthy",
  };
  p.status = stockStatus(p);
  return p;
});

export const productById = (id: string) => products.find((p) => p.id === id);
