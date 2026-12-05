import type { ShopSeed, Unit } from "@/lib/types";

/** A nearly empty shop for the onboarding flow: no products, no customers, cash 0. */
export const emptyShop: ShopSeed = {
  kind: "new",
  shopNameEn: "My Shop",
  shopNameBn: "আমার দোকান",
  areaEn: "",
  areaBn: "",
  cash: 0,
  avgDailyCashIn: 0,
  avgDailySmallCosts: 0,
  products: [],
  customers: [],
  inflows: [],
  outflows: [],
  insights: [],
  sales30: {},
  monthExpenses: [],
  monthlySales: 0,
  profile: null,
  hasHistory: false,
};

export interface CatalogItem {
  id: string;
  nameEn: string;
  nameBn: string;
  unit: Unit;
  sellPrice: number;
  costPrice: number;
}

/** 20 common FMCG items with typical prices, offered during onboarding. */
export const starterCatalog: CatalogItem[] = [
  { id: "rice-miniket", nameEn: "Miniket rice", nameBn: "মিনিকেট চাল", unit: "kg", sellPrice: 82, costPrice: 74 },
  { id: "dal-deshi", nameEn: "Masoor dal (deshi)", nameBn: "দেশি মসুর ডাল", unit: "kg", sellPrice: 140, costPrice: 122 },
  { id: "oil-soy-1l", nameEn: "Soybean oil 1L", nameBn: "সয়াবিন তেল ১ লি.", unit: "bottle", sellPrice: 190, costPrice: 176 },
  { id: "oil-soy-5l", nameEn: "Soybean oil 5L", nameBn: "সয়াবিন তেল ৫ লি.", unit: "bottle", sellPrice: 930, costPrice: 885 },
  { id: "sugar", nameEn: "Sugar", nameBn: "চিনি", unit: "kg", sellPrice: 135, costPrice: 125 },
  { id: "salt", nameEn: "Salt 1kg", nameBn: "লবণ ১ কেজি", unit: "pack", sellPrice: 45, costPrice: 40 },
  { id: "atta-2kg", nameEn: "Atta 2kg pack", nameBn: "আটা ২ কেজি প্যাকেট", unit: "pack", sellPrice: 150, costPrice: 134 },
  { id: "eggs", nameEn: "Eggs", nameBn: "ডিম", unit: "hali", sellPrice: 52, costPrice: 46 },
  { id: "onion", nameEn: "Onion", nameBn: "পেঁয়াজ", unit: "kg", sellPrice: 70, costPrice: 60 },
  { id: "potato", nameEn: "Potato", nameBn: "আলু", unit: "kg", sellPrice: 35, costPrice: 28 },
  { id: "tea-400g", nameEn: "Tea leaves 400g", nameBn: "চা পাতা ৪০০ গ্রাম", unit: "pack", sellPrice: 260, costPrice: 236 },
  { id: "biscuit", nameEn: "Glucose biscuits", nameBn: "গ্লুকোজ বিস্কুট", unit: "pack", sellPrice: 20, costPrice: 17 },
  { id: "noodles", nameEn: "Instant noodles", nameBn: "ইনস্ট্যান্ট নুডলস", unit: "pack", sellPrice: 25, costPrice: 21 },
  { id: "soap", nameEn: "Bath soap", nameBn: "গোসলের সাবান", unit: "pc", sellPrice: 65, costPrice: 57 },
  { id: "detergent", nameEn: "Detergent 500g", nameBn: "ডিটারজেন্ট ৫০০ গ্রাম", unit: "pack", sellPrice: 75, costPrice: 66 },
  { id: "toothpaste", nameEn: "Toothpaste 100g", nameBn: "টুথপেস্ট ১০০ গ্রাম", unit: "pc", sellPrice: 95, costPrice: 84 },
  { id: "chanachur", nameEn: "Chanachur 150g", nameBn: "চানাচুর ১৫০ গ্রাম", unit: "pack", sellPrice: 40, costPrice: 34 },
  { id: "soft-drink", nameEn: "Soft drink 500ml", nameBn: "কোমল পানীয় ৫০০ মি.লি.", unit: "bottle", sellPrice: 40, costPrice: 34 },
  { id: "bread", nameEn: "Bread", nameBn: "পাউরুটি", unit: "pack", sellPrice: 50, costPrice: 42 },
  { id: "milk-powder", nameEn: "Milk powder 500g", nameBn: "গুঁড়া দুধ ৫০০ গ্রাম", unit: "pack", sellPrice: 450, costPrice: 415 },
];
