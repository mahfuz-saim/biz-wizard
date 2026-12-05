"use client";

import { Home, Package, ShoppingBag, ShoppingCart, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/i18n/useT";
import type { TKey } from "@/i18n/translate";
import { cn } from "./ui";

export const TABS: { href: string; key: TKey; icon: typeof Home }[] = [
  { href: "/today/", key: "nav.today", icon: Home },
  { href: "/sell/", key: "nav.sell", icon: ShoppingCart },
  { href: "/buy/", key: "nav.buy", icon: ShoppingBag },
  { href: "/customers/", key: "nav.customers", icon: Users },
  { href: "/products/", key: "nav.products", icon: Package },
];

/** Tab matching shared with the desktop sidebar. */
export const isActive = (pathname: string, href: string) => pathname.startsWith(href.slice(0, -1));

export function BottomNav() {
  const pathname = usePathname() ?? "";
  const { t } = useT();
  return (
    <nav className="z-20 grid grid-cols-5 border-t lg:hidden border-line bg-card px-1 pt-1 pb-[max(6px,env(safe-area-inset-bottom))]">
      {TABS.map(({ href, key, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className={cn("flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition", active ? "text-brand" : "text-ink-3 hover:text-ink-2")}
            aria-current={active ? "page" : undefined}
          >
            <span className={cn("flex h-8 w-14 items-center justify-center rounded-full transition", active && "bg-brand-soft")}>
              <Icon size={21} strokeWidth={active ? 2.4 : 2} />
            </span>
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );
}
