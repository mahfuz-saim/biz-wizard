"use client";

import { Banknote, Home, Receipt, SlidersHorizontal, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import { DEMO_TODAY } from "@/lib/dates";
import { useDerived } from "@/store/useShopStore";
import { Logo } from "./badges";
import { isActive, TABS } from "./BottomNav";
import { DemoPanel } from "./DemoPanel";
import { cn, Sheet } from "./ui";

/** Desktop navigation (lg+). On mobile the BottomNav + TopBar menu cover the same links. */
export function Sidebar() {
  const pathname = usePathname() ?? "";
  const d = useDerived();
  const { t, tk, date, lang } = useT();
  const [demo, setDemo] = useState(false);
  const shopName = lang === "bn" ? d.seed.shopNameBn : d.seed.shopNameEn;
  const area = lang === "bn" ? d.seed.areaBn : d.seed.areaEn;

  const link = (href: string, Icon: typeof Home, label: string) => {
    const active = href !== "/" && isActive(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition",
          active ? "bg-brand-soft text-brand-dark" : "text-ink-2 hover:bg-app hover:text-ink",
        )}
      >
        <Icon size={19} strokeWidth={active ? 2.4 : 2} className={active ? "text-brand" : "text-ink-3"} />
        {label}
      </Link>
    );
  };

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-line/70 bg-card lg:flex">
      <Link href="/" className="flex items-center gap-2.5 px-5 pt-5 pb-4">
        <Logo size={34} />
        <span className="text-lg font-bold tracking-tight">{t("app.name")}</span>
      </Link>

      <div className="mx-3 rounded-2xl border border-line/70 bg-app/60 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">{shopName.charAt(0)}</span>
          <div className="min-w-0">
            <div className="truncate text-sm leading-tight font-bold">{shopName}</div>
            <div className="truncate text-xs text-ink-3">{area || date(DEMO_TODAY)}</div>
          </div>
        </div>
      </div>

      <nav className="thin-scrollbar mt-4 flex-1 overflow-y-auto px-3">
        <div className="px-3 pb-1.5 text-[11px] font-bold tracking-wider text-ink-3 uppercase">{t("side.shop")}</div>
        <div className="flex flex-col gap-0.5">{TABS.map(({ href, key, icon }) => link(href, icon, t(key)))}</div>
        <div className="mt-5 px-3 pb-1.5 text-[11px] font-bold tracking-wider text-ink-3 uppercase">{t("side.manage")}</div>
        <div className="flex flex-col gap-0.5">
          {link("/expenses/", Receipt, t("menu.expenses"))}
          {link("/profile/", Store, t("menu.profile"))}
          <button
            onClick={() => setDemo(true)}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold text-ink-2 transition hover:bg-app hover:text-ink"
          >
            <SlidersHorizontal size={19} className="text-ink-3" />
            {t("menu.demo")}
          </button>
          {link("/", Home, t("menu.intro"))}
        </div>
      </nav>

      <div className="m-3 rounded-2xl bg-brand p-4 text-white">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-white/75">
          <Banknote size={14} /> {t("today.cashInHand")}
        </div>
        <div className={cn("mt-1 text-xl font-bold tabular", d.cash < 0 && "text-red-200")}>{tk(d.cash)}</div>
        <div className="mt-0.5 text-xs text-white/70">{date(DEMO_TODAY, { weekday: true })}</div>
      </div>

      <Sheet open={demo} onClose={() => setDemo(false)} title={t("demo.title")} tall>
        <DemoPanel onNavigate={() => setDemo(false)} />
      </Sheet>
    </aside>
  );
}
