"use client";

/**
 * In-memory app state (Zustand). Nothing is persisted: refreshing the page resets the demo.
 * State = the seed shop + a log of entries. Every number shown is derived from these,
 * so Undo is simply "remove the entry from the log".
 */
import { useMemo } from "react";
import { create } from "zustand";
import { demoShop } from "@/data/demoShop";
import { translate } from "@/i18n/translate";
import { derive, dependentsOf, isConsistent, type Derived, type Entry, type NewEntry } from "@/lib/derive";
import type { Lang, ShopSeed } from "@/lib/types";

export interface Toast {
  id: number;
  message: string;
  undoId?: string;
  tone?: "ok" | "warn";
}

interface ShopState {
  seed: ShopSeed;
  log: Entry[];
  holds: Record<string, boolean>;
  reminders: Record<string, boolean>;
  lang: Lang;
  toasts: Toast[];
  seq: number;
  voiceIndex: number;

  loadDemo: () => void;
  startShop: (seed: ShopSeed) => void;
  add: (entry: NewEntry, toastMessage?: string) => string;
  undo: (id: string, opts?: { silent?: boolean }) => boolean;
  setHold: (customerId: string, on: boolean) => void;
  markReminder: (customerId: string) => void;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  toast: (message: string, opts?: { undoId?: string; tone?: Toast["tone"] }) => void;
  dismissToast: (id: number) => void;
  nextVoice: () => number;
  nextId: (prefix: string) => string;
}

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

let toastSeq = 0;

export const useShop = create<ShopState>((set, get) => ({
  seed: demoShop,
  log: [],
  holds: {},
  reminders: {},
  lang: "en",
  toasts: [],
  seq: 0,
  voiceIndex: 0,

  loadDemo: () => set({ seed: demoShop, log: [], holds: {}, reminders: {}, toasts: [], voiceIndex: 0 }),

  startShop: (seed) => set({ seed, log: [], holds: {}, reminders: {}, toasts: [], voiceIndex: 0 }),

  nextId: (prefix) => {
    const seq = get().seq + 1;
    set({ seq });
    return `${prefix}${seq}`;
  },

  add: (entry, toastMessage) => {
    const seq = get().seq + 1;
    const id = `e${seq}`;
    const full = { ...entry, id, seq, time: nowTime() } as Entry;
    set((s) => ({ seq, log: [...s.log, full] }));
    if (toastMessage) get().toast(toastMessage, { undoId: id });
    return id;
  },

  undo: (id, opts) => {
    const { log, seed, holds, lang } = get();
    const entry = log.find((e) => e.id === id);
    if (!entry) return false;
    const remove = new Set([id, ...dependentsOf(log, entry).map((e) => e.id)]);
    const next = log.filter((e) => !remove.has(e.id));
    if (!isConsistent(derive(seed, next, holds))) {
      get().toast(translate(lang, "common.cantUndo"), { tone: "warn" });
      return false;
    }
    set((s) => ({ log: next, toasts: s.toasts.filter((t) => t.undoId !== id) }));
    if (!opts?.silent) get().toast(translate(lang, "common.undone"));
    return true;
  },

  setHold: (customerId, on) => set((s) => ({ holds: { ...s.holds, [customerId]: on } })),

  markReminder: (customerId) => set((s) => ({ reminders: { ...s.reminders, [customerId]: true } })),

  setLang: (lang) => set({ lang }),
  toggleLang: () => set((s) => ({ lang: s.lang === "en" ? "bn" : "en" })),

  toast: (message, opts) => {
    const id = ++toastSeq;
    // Only the latest toast is kept, so closing it never reveals an older one.
    set({ toasts: [{ id, message, undoId: opts?.undoId, tone: opts?.tone ?? "ok" }] });
    setTimeout(() => get().dismissToast(id), opts?.undoId ? 6000 : 3500);
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  nextVoice: () => {
    const i = get().voiceIndex;
    set({ voiceIndex: i + 1 });
    return i;
  },
}));

// Shared memo so every component reads the same derived snapshot.
let memo: { seed: ShopSeed; log: Entry[]; holds: Record<string, boolean>; value: Derived } | null = null;

function getDerived(seed: ShopSeed, log: Entry[], holds: Record<string, boolean>): Derived {
  if (memo && memo.seed === seed && memo.log === log && memo.holds === holds) return memo.value;
  const value = derive(seed, log, holds);
  memo = { seed, log, holds, value };
  return value;
}

/** All live numbers (cash, stock, dues, forecast, insight progress). */
export function useDerived(): Derived {
  const seed = useShop((s) => s.seed);
  const log = useShop((s) => s.log);
  const holds = useShop((s) => s.holds);
  return useMemo(() => getDerived(seed, log, holds), [seed, log, holds]);
}
