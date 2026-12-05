"use client";

import { useEffect, type ReactNode } from "react";
import { useT } from "@/i18n/useT";
import { Logo } from "./badges";
import { DemoPanel } from "./DemoPanel";
import { Toaster } from "./Toaster";

/**
 * Mobile: the app fills the screen.
 * Desktop (≥ 900px): the app sits centred in a 390px phone frame, with demo controls beside it.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const { t, lang } = useT();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="flex h-full w-full items-center justify-center min-[900px]:gap-10 min-[900px]:bg-[radial-gradient(circle_at_30%_20%,#e6f1ec,transparent_55%),radial-gradient(circle_at_80%_90%,#f6ead2,transparent_50%)] min-[900px]:p-6">
      <aside className="hidden w-[320px] shrink-0 min-[900px]:block">
        <div className="mb-5 flex items-center gap-3">
          <Logo size={44} />
          <div>
            <div className="text-xl font-bold tracking-tight">{t("app.name")}</div>
            <div className="text-sm text-ink-2">{t("pitch")}</div>
          </div>
        </div>
        <div className="no-scrollbar max-h-[calc(100dvh-140px)] overflow-y-auto rounded-3xl border border-line bg-card/80 p-5 shadow-sm backdrop-blur">
          <div className="mb-4 text-xs font-bold tracking-wider text-ink-3 uppercase">{t("demo.title")}</div>
          <DemoPanel />
        </div>
      </aside>

      <div className="relative h-dvh w-full min-[900px]:h-[min(844px,calc(100dvh-48px))] min-[900px]:w-[390px] min-[900px]:shrink-0 min-[900px]:rounded-[48px] min-[900px]:border-[10px] min-[900px]:border-[#1b2321] min-[900px]:shadow-[0_30px_80px_-20px_rgba(10,40,35,0.45)]">
        <div id="phone" className="relative h-full w-full overflow-hidden bg-app min-[900px]:rounded-[38px]">
          {children}
          <div id="overlay-root" className="pointer-events-none absolute inset-0 z-50" />
          <Toaster />
        </div>
      </div>
    </div>
  );
}
