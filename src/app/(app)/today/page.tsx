"use client";

import { Banknote, Boxes, Plus, Sparkles, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ActionCards } from "@/components/ActionCards";
import { ActivityList } from "@/components/ActivityList";
import { CashForecastChart } from "@/components/CashForecastChart";
import { ExpenseSheet } from "@/components/sheets";
import { Button, Card, cn, SectionTitle } from "@/components/ui";
import { useT } from "@/i18n/useT";
import { useDerived, useShop } from "@/store/useShopStore";

export default function TodayPage() {
  const d = useDerived();
  const { t, tk, lang } = useT();
  const loadDemo = useShop((s) => s.loadDemo);
  const router = useRouter();
  const [expense, setExpense] = useState(false);
  const shop = lang === "bn" ? d.seed.shopNameBn : d.seed.shopNameEn;

  return (
    <div className="px-4 pt-4 pb-8 lg:px-8 lg:pt-6">
      <div className="grid grid-cols-3 gap-2 lg:grid-cols-4 lg:gap-4">
        <Stat icon={<Banknote size={16} />} label={t("today.cashInHand")} value={tk(d.cash)} strong tone={d.cash < 0 ? "bad" : undefined} />
        <Stat icon={<Users size={16} />} label={t("today.bakiOut")} value={tk(d.bakiTotal)} href="/customers/" />
        <Stat icon={<Boxes size={16} />} label={t("today.stockValue")} value={tk(d.stockValue)} href="/products/" />
        <div className="hidden lg:block">
          <Stat icon={<TrendingUp size={16} />} label={t("today.salesToday")} value={tk(d.today.sales)} href="/sell/" />
        </div>
      </div>
      {d.today.count > 0 && (
        <div className="mt-2 flex items-center justify-between rounded-xl bg-card px-3 py-2 text-sm lg:hidden">
          <span className="text-ink-2">{t("today.salesToday")}</span>
          <span className="font-bold tabular">{tk(d.today.sales)}</span>
        </div>
      )}

      <div className="lg:mt-2 lg:grid lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-7 xl:col-span-8">
          {d.seed.hasHistory ? (
            <>
              <div className="mt-4">
                <CashForecastChart />
              </div>
              <SectionTitle>{t("actions.title")}</SectionTitle>
              <ActionCards />
            </>
          ) : (
            <Card className="mt-4 bg-brand-soft/60 lg:p-6">
              <div className="flex gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
                  <Sparkles size={22} />
                </div>
                <div>
                  <h2 className="font-bold lg:text-lg">{t("new.title", { shop })}</h2>
                  <p className="mt-1 text-sm leading-snug text-ink-2">{t("new.learning")}</p>
                </div>
              </div>
              <div className="mt-4 grid gap-2 md:grid-cols-2">
                <Button className="w-full" onClick={() => router.push("/sell/")}>
                  {t("new.start")}
                </Button>
                <Button variant="secondary" className="w-full" onClick={() => loadDemo()}>
                  {t("new.seeDemo")}
                </Button>
              </div>
            </Card>
          )}
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <SectionTitle
            right={
              <Button variant="soft" size="sm" onClick={() => setExpense(true)}>
                <Plus size={16} /> {t("today.addExpense")}
              </Button>
            }
          >
            {t("activity.title")}
          </SectionTitle>
          <ActivityList />
        </div>
      </div>

      <ExpenseSheet open={expense} onClose={() => setExpense(false)} />
    </div>
  );
}

function Stat({ icon, label, value, strong, tone, href }: { icon: React.ReactNode; label: string; value: string; strong?: boolean; tone?: "bad"; href?: string }) {
  const body = (
    <div className={cn("h-full rounded-2xl border border-line/70 p-3 transition lg:p-5", strong ? "bg-brand text-white" : "bg-card", href && "lg:hover:border-brand/40 lg:hover:shadow-sm")}>
      <div className={cn("flex min-h-[2.1em] items-start gap-1 text-[11px] leading-tight font-semibold lg:min-h-0 lg:gap-1.5 lg:text-sm", strong ? "text-white/80" : "text-ink-3")}>
        <span className="mt-px shrink-0">{icon}</span>
        <span>{label}</span>
      </div>
      <div className={cn("mt-1 text-[17px] leading-tight font-bold tabular transition-all lg:mt-2 lg:text-[28px]", tone === "bad" && "text-red-200")}>{value}</div>
    </div>
  );
  return href ? (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}
