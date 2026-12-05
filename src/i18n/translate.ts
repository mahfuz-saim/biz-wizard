import type { Lang } from "@/lib/types";
import { fmtNum } from "@/lib/format";
import { bn } from "./bn";
import { en, type TKey } from "./en";

export type TVars = Record<string, string | number>;

const dicts = { en, bn } as const;

/** Look up a UI string and fill {placeholders}. Numbers are formatted with the right digits. */
export function translate(lang: Lang, key: TKey, vars?: TVars): string {
  let s: string = dicts[lang][key] ?? en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      const val = typeof v === "number" ? fmtNum(v, lang, Number.isInteger(v) ? 0 : 1) : v;
      s = s.split(`{${k}}`).join(val);
    }
  }
  return s;
}

export type { TKey };
