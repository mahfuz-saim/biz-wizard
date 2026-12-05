"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";

/** Mobile: top bar + scrolling page + bottom tabs. Desktop (lg+): sidebar + top bar + scrolling page. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const scroller = useRef<HTMLElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main ref={scroller} id="scroller" className="no-scrollbar flex-1 overflow-y-auto lg:[scrollbar-width:thin]">
          <div className="mx-auto h-full w-full max-w-7xl">{children}</div>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
