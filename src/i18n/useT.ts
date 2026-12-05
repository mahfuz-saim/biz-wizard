"use client";

import { useCallback } from "react";
import { fmtDate, fmtNum, fmtTk } from "@/lib/format";
import type { Lang } from "@/lib/types";
import { useShop } from "@/store/useShopStore";
import { translate, type TKey, type TVars } from "./translate";

export function useT() {
  const lang = useShop((s) => s.lang);
  const t = useCallback((key: TKey, vars?: TVars) => translate(lang, key, vars), [lang]);
  const tk = useCallback((n: number) => fmtTk(n, lang), [lang]);
  const num = useCallback((n: number, decimals = 0) => fmtNum(n, lang, decimals), [lang]);
  const date = useCallback((iso: string, opts?: { weekday?: boolean; year?: boolean }) => fmtDate(iso, lang, opts), [lang]);
  /** Pick the right script for a bilingual name. */
  const name = useCallback((x: { nameEn: string; nameBn: string }) => (lang === "bn" ? x.nameBn || x.nameEn : x.nameEn || x.nameBn), [lang]);
  return { t, tk, num, date, name, lang: lang as Lang };
}
