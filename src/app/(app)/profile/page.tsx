"use client";

import { Clock, Lock, RefreshCw, Rocket, Share2, ShieldCheck, TrendingUp, Wallet } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/badges";
import { Badge, Button, Card, cn, EmptyState, Sheet } from "@/components/ui";
import { useT } from "@/i18n/useT";
import { useDerived } from "@/store/useShopStore";

/** One-screen shop health summary (precomputed sample data) showing the B2B side of the model. */
export default function ProfilePage() {
  const d = useDerived();
  const { t, tk, num, lang } = useT();
  const [share, setShare] = useState(false);
  const prof = d.seed.profile;
  const shop = lang === "bn" ? d.seed.shopNameBn : d.seed.shopNameEn;
  const area = lang === "bn" ? d.seed.areaBn : d.seed.areaEn;

  if (!prof) {
    return (
      <div className="px-4 pt-4 pb-8 lg:px-8 lg:pt-6">
        <h1 className="mb-3 text-xl font-bold">{t("prof.title")}</h1>
        <EmptyState text={t("prof.noData")} />
      </div>
    );
  }

  const metrics = [
    { icon: <TrendingUp size={18} />, label: t("prof.monthlySales"), value: tk(d.seed.monthlySales) },
    { icon: <Clock size={18} />, label: t("prof.recovery"), value: t("common.days", { n: num(prof.avgRecoveryDays) }) },
    { icon: <Wallet size={18} />, label: t("prof.onTime"), value: `${num(Math.round(prof.onTimeShare * 100))}%` },
    { icon: <RefreshCw size={18} />, label: t("prof.turnover"), value: t("prof.perMonth", { n: num(prof.stockTurnoverPerMonth, 1) }) },
  ];

  const summary = (
    <Card className="@container overflow-hidden p-0!">
      <div className="bg-brand px-4 py-4 text-white">
        <div className="flex items-center gap-3">
          <Logo size={40} />
          <div>
            <div className="text-lg font-bold">{shop}</div>
            <div className="text-sm text-white/75">{area}</div>
          </div>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="text-xs font-semibold text-white/75">{t("prof.health")}</div>
            <div className="text-2xl font-bold">{t(`band.${prof.healthBand}`)}</div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold tabular">{num(prof.healthScore)}</div>
            <div className="text-xs text-white/75">/ {num(100)}</div>
          </div>
        </div>
        <div className="mt-3 h-2 rounded-full bg-white/20">
          <div className="h-2 rounded-full bg-[#f6c453]" style={{ width: `${prof.healthScore}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-2 @xl:grid-cols-4">
        {metrics.map((m, i) => (
          <div key={i} className={cn("border-line/70 p-4", i % 2 === 1 && "border-l", i > 1 && "border-t @xl:border-t-0", i === 2 && "@xl:border-l")}>
            <div className="flex items-center gap-1.5 text-brand">{m.icon}</div>
            <div className="mt-1 text-xs leading-tight font-semibold text-ink-3">{m.label}</div>
            <div className="mt-0.5 text-lg font-bold tabular">{m.value}</div>
          </div>
        ))}
      </div>
    </Card>
  );

  return (
    <div className="px-4 pt-4 pb-8 lg:px-8 lg:pt-6">
      <h1 className="text-xl font-bold">{t("prof.title")}</h1>
      <p className="mb-3 text-sm text-ink-3 lg:mb-5">{t("prof.sample")}</p>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-6">
      {summary}

      <div>
      <Button className="mt-4 w-full lg:mt-0" size="lg" onClick={() => setShare(true)}>
        <Share2 size={18} /> {t("prof.share")}
      </Button>
      <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-ink-3">
        <Lock size={12} /> {t("prof.permission")}
      </p>

      <Card className="mt-4 flex items-center gap-3 border-dashed bg-[#fff9ea]">
        <Rocket size={22} className="shrink-0 text-warn" />
        <span className="text-sm font-semibold">{t("prof.soon")}</span>
      </Card>
      </div>
      </div>

      <Sheet open={share} onClose={() => setShare(false)} title={t("prof.previewTitle")}>
        <p className="mb-3 text-sm text-ink-2">{t("restock.to")}</p>
        {summary}
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-brand-soft p-3 text-sm text-brand-dark">
          <ShieldCheck size={18} className="shrink-0" /> {t("prof.permission")}
        </div>
        <div className="mt-2 flex justify-center">
          <Badge tone="warn">{t("prof.soon")}</Badge>
        </div>
        <p className="mt-3 text-center text-xs text-ink-3">{t("prof.previewNote")}</p>
        <Button variant="soft" className="mt-4 w-full" onClick={() => setShare(false)}>
          {t("common.done")}
        </Button>
      </Sheet>
    </div>
  );
}
