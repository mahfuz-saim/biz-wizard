"use client";

import { ChevronRight, Home, Menu, Receipt, ShoppingCart, SlidersHorizontal, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import { DEMO_TODAY } from "@/lib/dates";
import { useShop } from "@/store/useShopStore";
import { Logo } from "./badges";
import { DemoPanel } from "./DemoPanel";
import { Sheet } from "./ui";

export function TopBar() {
  const { t, date, lang } = useT();
  const seed = useShop((s) => s.seed);
  const toggleLang = useShop((s) => s.toggleLang);
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [demo, setDemo] = useState(false);
  const shopName = lang === "bn" ? seed.shopNameBn : seed.shopNameEn;

  const item = (href: string, icon: React.ReactNode, label: string) => (
    <Link href={href} onClick={() => setMenu(false)} className="flex min-h-14 items-center gap-3 rounded-xl px-2 text-[15px] font-semibold hover:bg-app">
      <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">{icon}</span>
      <span className="flex-1">{label}</span>
      <ChevronRight size={18} className="text-ink-3" />
    </Link>
  );

  return (
    <header className="z-20 flex items-center gap-2 border-b border-line/70 bg-card/95 px-3 pt-3 pb-2.5 backdrop-blur lg:gap-3 lg:px-8 lg:py-3.5">
      <Link href="/today/" className="flex min-w-0 flex-1 items-center gap-2.5 lg:hidden" aria-label={t("nav.today")}>
        <Logo size={36} />
        <div className="min-w-0">
          <div className="truncate text-[15px] leading-tight font-bold">{shopName}</div>
          <div className="text-xs text-ink-3">{date(DEMO_TODAY, { weekday: true })}</div>
        </div>
      </Link>
      <div className="hidden min-w-0 flex-1 lg:block">
        <div className="truncate text-lg leading-tight font-bold">{shopName}</div>
        <div className="text-sm text-ink-3">{date(DEMO_TODAY, { weekday: true })}</div>
      </div>
      <Link
        href="/sell/"
        className="hidden min-h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white transition hover:bg-brand-dark lg:inline-flex"
      >
        <ShoppingCart size={17} /> {t("top.newSale")}
      </Link>
      <button
        onClick={toggleLang}
        className="flex min-h-11 items-center rounded-full border border-line bg-card px-3 text-sm font-bold text-ink-2 hover:border-brand"
        aria-label="Language"
      >
        {lang === "en" ? "বাংলা" : "EN"}
      </button>
      <button onClick={() => setMenu(true)} className="flex size-11 items-center justify-center rounded-full hover:bg-app lg:hidden" aria-label={t("menu.title")}>
        <Menu size={22} />
      </button>

      <Sheet open={menu} onClose={() => setMenu(false)} title={t("menu.title")}>
        <div className="flex flex-col gap-1 pb-2">
          {item("/expenses/", <Receipt size={20} />, t("menu.expenses"))}
          {item("/profile/", <Store size={20} />, t("menu.profile"))}
          <button
            onClick={() => {
              setMenu(false);
              setDemo(true);
            }}
            className="flex min-h-14 items-center gap-3 rounded-xl px-2 text-left text-[15px] font-semibold hover:bg-app"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <SlidersHorizontal size={20} />
            </span>
            <span className="flex-1">{t("menu.demo")}</span>
            <ChevronRight size={18} className="text-ink-3" />
          </button>
          <button
            onClick={() => {
              setMenu(false);
              router.push("/");
            }}
            className="flex min-h-14 items-center gap-3 rounded-xl px-2 text-left text-[15px] font-semibold text-ink-2 hover:bg-app"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-app text-ink-2">
              <Home size={20} />
            </span>
            <span className="flex-1">{t("menu.intro")}</span>
          </button>
        </div>
      </Sheet>

      <Sheet open={demo} onClose={() => setDemo(false)} title={t("demo.title")} tall>
        <DemoPanel onNavigate={() => setDemo(false)} />
      </Sheet>
    </header>
  );
}
