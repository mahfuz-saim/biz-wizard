"use client";

import { AlertTriangle, CheckCircle2, Layers, PauseCircle, Sparkles, TrendingDown } from "lucide-react";
import { useT } from "@/i18n/useT";
import type { ProductStatus, RiskBand } from "@/lib/types";
import { Badge, type Tone } from "./ui";

export const statusTone: Record<ProductStatus, Tone> = {
  understock: "bad",
  healthy: "ok",
  overstock: "over",
  learning: "neutral",
};

export function StatusChip({ status }: { status: ProductStatus }) {
  const { t } = useT();
  const Icon = status === "understock" ? TrendingDown : status === "overstock" ? Layers : status === "healthy" ? CheckCircle2 : Sparkles;
  return (
    <Badge tone={statusTone[status]}>
      <Icon size={12} strokeWidth={2.5} />
      {t(`status.${status}`)}
    </Badge>
  );
}

export const riskTone: Record<RiskBand, Tone> = { low: "ok", medium: "warn", high: "bad", new: "brand" };

export function RiskBadge({ risk }: { risk: RiskBand }) {
  const { t } = useT();
  return (
    <Badge tone={riskTone[risk]}>
      {risk === "high" && <AlertTriangle size={12} strokeWidth={2.5} />}
      {t(`risk.${risk}`)}
    </Badge>
  );
}

export function HoldBadge() {
  const { t } = useT();
  return (
    <Badge tone="bad">
      <PauseCircle size={12} strokeWidth={2.5} />
      {t("badge.onHold")}
    </Badge>
  );
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <rect width="48" height="48" rx="14" fill="#0d6b5c" />
      {/* shop awning */}
      <path d="M10 17h28l-2.5-6.5h-23z" fill="#f6c453" />
      <path d="M10 17c0 2.2 1.6 4 3.5 4s3.5-1.8 3.5-4c0 2.2 1.6 4 3.5 4s3.5-1.8 3.5-4c0 2.2 1.6 4 3.5 4s3.5-1.8 3.5-4c0 2.2 1.6 4 3.5 4s3.5-1.8 3.5-4" fill="#f6c453" />
      {/* rising line */}
      <path d="M13 36l7-7 5 4 10-10" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="35" cy="23" r="2.6" fill="#fff" />
    </svg>
  );
}
