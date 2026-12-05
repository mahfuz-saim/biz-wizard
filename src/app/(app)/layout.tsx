"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const scroller = useRef<HTMLElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <main ref={scroller} id="scroller" className="no-scrollbar flex-1 overflow-y-auto">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
