"use client";

import { useEffect, type ReactNode } from "react";
import { useT } from "@/i18n/useT";
import { DemoPlayerBar } from "./DemoPlayer";
import { Toaster } from "./Toaster";

/**
 * Full-viewport app frame. Pages decide their own layout per breakpoint:
 * mobile gets the phone-style UI, desktop (lg+) gets the sidebar shell from (app)/layout.
 * Sheets, dialogs and toasts render into #overlay-root, fixed over the viewport.
 */
export function AppFrame({ children }: { children: ReactNode }) {
  const { lang } = useT();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-app">
      {children}
      <div id="overlay-root" className="pointer-events-none fixed inset-0 z-50" />
      <DemoPlayerBar />
      <Toaster />
    </div>
  );
}
