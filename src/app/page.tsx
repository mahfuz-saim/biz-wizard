"use client";

import { ArrowRight, HandCoins, PackageCheck, ShieldCheck, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/badges";
import { cn } from "@/components/ui";
import { emptyShop } from "@/data/emptyShop";
import { useT } from "@/i18n/useT";
import { useShop } from "@/store/useShopStore";

export default function IntroPage() {
  const { t, lang } = useT();
  const router = useRouter();
  const loadDemo = useShop((s) => s.loadDemo);
  const startShop = useShop((s) => s.startShop);
  const toggleLang = useShop((s) => s.toggleLang);

  const benefits = [
    { icon: <PackageCheck size={20} />, title: t("intro.b1"), desc: t("intro.b1d"), tone: "bg-bad-soft text-bad" },
    { icon: <HandCoins size={20} />, title: t("intro.b2"), desc: t("intro.b2d"), tone: "bg-warn-soft text-warn" },
    { icon: <ShieldCheck size={20} />, title: t("intro.b3"), desc: t("intro.b3d"), tone: "bg-ok-soft text-ok" },
  ];

  return (
    <div className="no-scrollbar flex h-full flex-col overflow-y-auto bg-[linear-gradient(180deg,#0d6b5c_0%,#0d6b5c_38%,#f5f3ee_38%)]">
      <div className="flex justify-end px-4 pt-4">
        <button onClick={toggleLang} className="min-h-11 rounded-full border border-white/30 px-4 text-sm font-bold text-white hover:bg-white/10">
          {lang === "en" ? "বাংলা" : "English"}
        </button>
      </div>

      <div className="px-6 pt-2 text-white">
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

      <div className="mt-6 flex flex-1 flex-col px-4 pb-6">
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

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            onClick={() => {
              loadDemo();
              router.push("/today/");
            }}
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
            onClick={() => {
              startShop(emptyShop);
              router.push("/onboarding/");
            }}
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
  );
}
