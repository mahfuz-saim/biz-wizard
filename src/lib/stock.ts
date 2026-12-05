import type { Product, ProductStatus } from "./types";

/** Days of cover = stock / avg daily sales. */
export function daysOfCover(p: Pick<Product, "stock" | "avgDailySales">): number | null {
  if (!p.avgDailySales) return null;
  return p.stock / p.avgDailySales;
}

/** Below reorder point = understock; more than 3× normal cover = overstock; otherwise healthy. */
export function stockStatus(p: Product): ProductStatus {
  if (p.isNew || !p.avgDailySales) return "learning";
  if (p.stock < p.reorderPoint) return "understock";
  const cover = p.stock / p.avgDailySales;
  if (cover > 3 * p.targetCoverDays) return "overstock";
  return "healthy";
}

/** Cash tied up in stock beyond the normal cover for this item. */
export function cashTiedUp(p: Product): number {
  if (!p.avgDailySales) return 0;
  const normalStock = p.avgDailySales * p.targetCoverDays;
  return Math.max(0, Math.round((p.stock - normalStock) * p.costPrice));
}
