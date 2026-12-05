"use client";

import { Info, Languages, ListChecks, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import { useDemoPlayer } from "@/store/useDemoPlayer";
import { useShop } from "@/store/useShopStore";
import { DemoPlayerControls } from "./DemoPlayer";
import { Button, cn, Dialog } from "./ui";

const STEPS = [
  { title: "demo.step1", desc: "demo.step1d", href: "/today/" },
  { title: "demo.step2", desc: "demo.step2d", href: "/today/" },
  { title: "demo.step3", desc: "demo.step3d", href: "/today/" },
  { title: "demo.step4", desc: "demo.step4d", href: "/sell/" },
  { title: "demo.step5", desc: "demo.step5d", href: "/today/" },
] as const;

/** Auto-play, language, the step-by-step guide and reset. Desktop sidebar drawer and mobile menu sheet. */
export function DemoPanel({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) {
  const { t, lang } = useT();
  const router = useRouter();
  const setLang = useShop((s) => s.setLang);
  const loadDemo = useShop((s) => s.loadDemo);
  const toast = useShop((s) => s.toast);
  const stopPlayer = useDemoPlayer((s) => s.stop);
  const [confirmReset, setConfirmReset] = useState(false);

  const go = (href: string) => {
    if (useShop.getState().seed.kind !== "demo") loadDemo();
    router.push(href);
    onNavigate?.();
  };

  return (
    <div className="flex flex-col gap-5">
      <DemoPlayerControls onStart={onNavigate} />

      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink-2">
          <Languages size={16} /> {t("demo.lang")}
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-app p-1">
          {(["en", "bn"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={cn("min-h-11 rounded-lg text-sm font-semibold transition", lang === l ? "bg-card text-ink shadow-sm" : "text-ink-3")}
            >
              {l === "en" ? "English" : "বাংলা"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink-2">
          <ListChecks size={16} /> {t("play.guide")}
        </div>
        <ol className="flex flex-col gap-2">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <button onClick={() => go(s.href)} className="group flex w-full gap-3 rounded-xl border border-line bg-card p-3 text-left transition hover:border-brand">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                  {lang === "bn" ? "১২৩৪৫"[i] : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink group-hover:text-brand">{t(s.title)}</span>
                  {!compact && <span className="mt-0.5 block text-xs leading-snug text-ink-3">{t(s.desc)}</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <Button variant="secondary" className="w-full" onClick={() => setConfirmReset(true)}>
          <RotateCcw size={16} /> {t("demo.reset")}
        </Button>
        <p className="mt-2 text-xs text-ink-3">{t("demo.note")}</p>
      </div>

      <p className="flex gap-2 rounded-xl bg-brand-soft p-3 text-xs leading-snug text-brand-dark">
        <Info size={14} className="mt-0.5 shrink-0" />
        {t("demo.precomputed")}
      </p>

      <Dialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title={t("demo.resetTitle")}
        tone="warn"
        icon={<RotateCcw size={22} />}
        actions={
          <>
            <Button
              variant="danger"
              onClick={() => {
                stopPlayer();
                loadDemo();
                setConfirmReset(false);
                toast(t("toast.reset"));
                router.push("/today/");
                onNavigate?.();
              }}
            >
              {t("demo.resetYes")}
            </Button>
            <Button variant="secondary" onClick={() => setConfirmReset(false)}>
              {t("common.cancel")}
            </Button>
          </>
        }
      >
        {t("demo.resetBody")}
      </Dialog>
    </div>
  );
}
