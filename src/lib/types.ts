export type Lang = "en" | "bn";

export type Unit = "kg" | "pc" | "pack" | "bottle" | "hali" | "box" | "litre";

export type ProductStatus = "understock" | "healthy" | "overstock" | "learning";

export type RiskBand = "low" | "medium" | "high" | "new";

export interface Product {
  id: string;
  nameEn: string;
  nameBn: string;
  unit: Unit;
  sellPrice: number;
  costPrice: number;
  stock: number;
  /** Precomputed from the last 30 days of demo sales. */
  avgDailySales: number;
  leadTimeDays: number;
  safetyStock: number;
  reorderPoint: number;
  /** Normal days of cover for this item; overstock = more than 3× this. */
  targetCoverDays: number;
  /** Precomputed status for the seed stock level. Live status is re-derived after every entry. */
  status: ProductStatus;
  /** Added during this session: no history yet. */
  isNew?: boolean;
}

export interface CustomerEntry {
  date: string;
  type: "baki" | "payment";
  amount: number;
  noteEn?: string;
  noteBn?: string;
}

export interface Customer {
  id: string;
  nameEn: string;
  nameBn: string;
  phone: string;
  /** Derived from history: sum(baki) − sum(payments). */
  due: number;
  creditLimit: number;
  /** Limit before it was lowered (high-risk customers). */
  previousLimit?: number;
  risk: RiskBand;
  reasonEn: string;
  reasonBn: string;
  /** Day of month the customer usually pays, e.g. 10 → "around the 10th". */
  paydayDay: number | null;
  predictedPayDate: string | null;
  history: CustomerEntry[];
  isNew?: boolean;
}

export type FlowKind = "collection" | "restock" | "rent" | "bill" | "distributor" | "supplier";

export interface Flow {
  id: string;
  /** Day offset from DEMO_TODAY (1 … 14). */
  day: number;
  amount: number;
  kind: FlowKind;
  customerId?: string;
  productIds?: string[];
  labelEn: string;
  labelBn: string;
}

export type ExpenseCategory = "rent" | "electricity" | "transport" | "staff" | "owner" | "other";

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
}

export interface RestockLine {
  productId: string;
  qty: number;
}

export type Insight =
  | {
      id: string;
      kind: "collect";
      customerIds: string[];
      /** Expected amount per customer (equals their due). */
      amounts: Record<string, number>;
      /** Day the cash runs short and the outflow that causes it. */
      shortDay: number;
      causeFlowId: string;
    }
  | { id: string; kind: "restock"; flowId: string; budget: number; lines: RestockLine[] }
  | { id: string; kind: "skip"; productId: string; flowId: string }
  | { id: string; kind: "hold"; customerId: string };

export interface ShopProfile {
  avgRecoveryDays: number;
  onTimeShare: number;
  stockTurnoverPerMonth: number;
  healthScore: number;
  healthBand: "strong" | "good" | "watch";
}

export interface ShopSeed {
  kind: "demo" | "new";
  shopNameEn: string;
  shopNameBn: string;
  areaEn: string;
  areaBn: string;
  cash: number;
  avgDailyCashIn: number;
  avgDailySmallCosts: number;
  products: Product[];
  customers: Customer[];
  inflows: Flow[];
  outflows: Flow[];
  insights: Insight[];
  /** productId → last 30 days of units sold (oldest first). */
  sales30: Record<string, number[]>;
  /** Expenses already recorded this month before today. */
  monthExpenses: Expense[];
  /** Revenue over the last 30 days (for the shop profile). */
  monthlySales: number;
  profile: ShopProfile | null;
  hasHistory: boolean;
}
