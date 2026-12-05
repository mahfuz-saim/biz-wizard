"use client";

import { ArrowRight, HandCoins, Monitor, PackageCheck, ShieldCheck, Smartphone, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/badges";
import { cn } from "@/components/ui";
import { demoShop } from "@/data/demoShop";
import { emptyShop } from "@/data/emptyShop";
import { useT } from "@/i18n/useT";
import { useShop } from "@/store/useShopStore";

export default function IntroPage() {
  const { t, tk, num, lang } = useT();
  const router = useRouter();
  const loadDemo = useShop((s) => s.loadDemo);
  const startShop = useShop((s) => s.startShop);
  const toggleLang = useShop((s) => s.toggleLang);

  const benefits = [
    { icon: <PackageCheck size={20} />, title: t("intro.b1"), desc: t("intro.b1d"), tone: "bg-bad-soft text-bad" },
    { icon: <HandCoins size={20} />, title: t("intro.b2"), desc: t("intro.b2d"), tone: "bg-warn-soft text-warn" },
    { icon: <ShieldCheck size={20} />, title: t("intro.b3"), desc: t("intro.b3d"), tone: "bg-ok-soft text-ok" },
  ];

  const openDemo = () => {
    loadDemo();
    router.push("/today/");
  };
  const newShop = () => {
    startShop(emptyShop);
    router.push("/onboarding/");
  };

  const benefitList = (
    <div className="rounded-3xl bg-card p-2 shadow-lg">
      {benefits.map((b, i) => (
        <div key={i} className={cn("flex items-center gap-3 p-3", i > 0 && "border-t border-line/70")}>
          <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", b.tone)}>{b.icon}</div>
          <div>
            <div className="font-bold">{b.title}</div>
            <div className="text-sm leading-snug text-ink-2">{b.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );

  const bakiTotal = demoShop.customers.reduce((s, c) => s + c.due, 0);
  const preview = [
    { label: t("today.cashInHand"), value: tk(demoShop.cash) },
    { label: t("today.bakiOut"), value: tk(bakiTotal) },
    { label: t("nav.customers"), value: num(demoShop.customers.length) },
    { label: t("nav.products"), value: num(demoShop.products.length) },
  ];

  return (
    <>
    {/* Desktop / large tablet: split hero */}
    <div className="thin-scrollbar hidden h-full overflow-y-auto lg:grid lg:grid-cols-2">
      <section className="relative flex min-h-full flex-col overflow-hidden bg-brand px-12 py-10 text-white xl:px-16">
        <div className="pointer-events-none absolute -top-32 -right-32 size-[28rem] rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 size-[32rem] rounded-full bg-black/10" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/10 p-1.5">
              <Logo size={44} />
            </div>
            <span className="text-2xl font-bold tracking-tight">{t("app.name")}</span>
          </div>
          <button onClick={toggleLang} className="min-h-11 rounded-full border border-white/30 px-4 text-sm font-bold text-white hover:bg-white/10">
            {lang === "en" ? "বাংলা" : "English"}
          </button>
        </div>

        <div className="relative my-auto max-w-xl py-12">
          <p className="text-sm font-semibold tracking-wide text-white/70 uppercase">{t("intro.tagline")}</p>
          <h1 className="mt-4 text-5xl leading-[1.1] font-bold tracking-tight xl:text-6xl">{t("pitch")}</h1>
          <div className="mt-10 flex flex-col gap-3 xl:flex-row">
            <button
              onClick={openDemo}
              className="flex min-h-16 flex-1 items-center gap-3 rounded-2xl bg-white px-5 text-left text-brand-dark shadow-lg transition hover:bg-brand-soft active:scale-[0.99]"
            >
              <Store size={24} className="shrink-0 text-brand" />
              <span className="flex-1">
                <span className="block text-base font-bold">{t("intro.openDemo")}</span>
                <span className="block text-xs text-ink-3">{t("intro.openDemoSub")}</span>
              </span>
              <ArrowRight size={20} />
            </button>
            <button
              onClick={newShop}
              className="flex min-h-16 flex-1 items-center gap-3 rounded-2xl border border-white/30 px-5 text-left text-white transition hover:bg-white/10 active:scale-[0.99]"
            >
              <span className="flex size-6 shrink-0 items-center justify-center text-xl font-bold">+</span>
              <span className="flex-1">
                <span className="block text-base font-bold">{t("intro.newShop")}</span>
                <span className="block text-xs text-white/70">{t("intro.newShopSub")}</span>
              </span>
              <ArrowRight size={20} className="text-white/70" />
            </button>
          </div>
        </div>

        <p className="relative max-w-xl text-xs leading-snug text-white/60">{t("intro.note")}</p>
      </section>

      <section className="flex min-h-full items-center justify-center px-12 py-10">
        <div className="w-full max-w-lg space-y-5">
          {benefitList}
          <div className="rounded-3xl border border-line/70 bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold tracking-wider text-ink-3 uppercase">{t("intro.preview")}</div>
                <div className="mt-0.5 font-bold">{lang === "bn" ? demoShop.shopNameBn : demoShop.shopNameEn}</div>
              </div>
              <span className="text-sm text-ink-3">{lang === "bn" ? demoShop.areaBn : demoShop.areaEn}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {preview.map((x, i) => (
                <div key={i} className={cn("rounded-2xl p-3", i === 0 ? "bg-brand text-white" : "bg-app")}>
                  <div className={cn("text-xs font-semibold", i === 0 ? "text-white/75" : "text-ink-3")}>{x.label}</div>
                  <div className="mt-0.5 text-xl font-bold tabular">{x.value}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-ink-3">
            <Smartphone size={16} />
            <Monitor size={16} />
            {t("intro.desktopNote")}
          </div>
        </div>
      </section>
    </div>

    {/* Mobile / small tablet */}
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto bg-[linear-gradient(180deg,#0d6b5c_0%,#0d6b5c_38%,#f5f3ee_38%)] lg:hidden">
      <div className="flex justify-end px-4 pt-4">
        <button onClick={toggleLang} className="min-h-11 rounded-full border border-white/30 px-4 text-sm font-bold text-white hover:bg-white/10">
          {lang === "en" ? "বাংলা" : "English"}
        </button>
      </div>

      <div className="mx-auto w-full max-w-xl px-6 pt-2 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/10 p-1.5">
            <Logo size={52} />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("app.name")}</h1>
            <p className="text-sm text-white/75">{t("intro.tagline")}</p>
          </div>
        </div>
        <p className="mt-6 text-[26px] leading-[1.2] font-bold">{t("pitch")}</p>
      </div>

      <div className="mx-auto mt-6 flex w-full max-w-xl flex-1 flex-col px-4 pb-6">
        {benefitList}

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            onClick={openDemo}
            className="flex min-h-16 items-center gap-3 rounded-2xl bg-brand px-4 text-left text-white shadow-md transition hover:bg-brand-dark active:scale-[0.99]"
          >
            <Store size={24} className="shrink-0" />
            <span className="flex-1">
              <span className="block text-base font-bold">{t("intro.openDemo")}</span>
              <span className="block text-xs text-white/75">{t("intro.openDemoSub")}</span>
            </span>
            <ArrowRight size={20} />
          </button>
          <button
            onClick={newShop}
            className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-card px-4 text-left transition hover:border-brand active:scale-[0.99]"
          >
            <span className="flex size-6 shrink-0 items-center justify-center text-xl font-bold text-brand">+</span>
            <span className="flex-1">
              <span className="block text-base font-bold">{t("intro.newShop")}</span>
              <span className="block text-xs text-ink-3">{t("intro.newShopSub")}</span>
            </span>
            <ArrowRight size={20} className="text-ink-3" />
          </button>
        </div>

        <p className="mt-auto pt-6 text-center text-xs leading-snug text-ink-3">{t("intro.note")}</p>
      </div>
    </div>
    </>
  );
}
