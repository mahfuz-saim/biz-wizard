"use client";

/**
 * Auto-play for the demo: runs DEMO_STEPS one by one with an adjustable delay, so every change
 * shows up live in the UI. Can pause / resume, change the delay while playing, or skip to the end.
 */
import { create } from "zustand";
import { translate } from "@/i18n/translate";
import { DEMO_STEPS, type DemoKind } from "@/lib/demoScript";
import { useShop } from "./useShopStore";

export type PlayerStatus = "idle" | "playing" | "paused" | "done";

export const DEFAULT_DELAY = 0.5;
export const MIN_DELAY = 0.1;
export const MAX_DELAY = 5;

interface PlayerState {
  status: PlayerStatus;
  /** Number of steps already played. */
  index: number;
  /** Seconds between transactions. */
  delay: number;
  last: { kind: DemoKind; message: string } | null;

  play: () => void;
  pause: () => void;
  resume: () => void;
  skipToEnd: () => void;
  stop: () => void;
  setDelay: (seconds: number) => void;
}

let timer: ReturnType<typeof setTimeout> | null = null;
const clear = () => {
  if (timer) clearTimeout(timer);
  timer = null;
};

export const TOTAL_STEPS = DEMO_STEPS.length;

export const useDemoPlayer = create<PlayerState>((set, get) => {
  /** Runs the next step. Returns false when nothing is left or the step failed. */
  const runNext = (quiet: boolean): boolean => {
    const { index } = get();
    const step = DEMO_STEPS[index];
    if (!step) return false;
    const shop = useShop.getState();
    // The user left the demo shop (e.g. started a new shop): stop instead of failing.
    if (shop.seed.kind !== "demo") {
      clear();
      set({ status: "idle" });
      return false;
    }
    try {
      const message = step.run(shop.lang);
      set({ index: index + 1, last: { kind: step.kind, message } });
      if (!quiet) shop.toast(message);
      return true;
    } catch (err) {
      console.error(err);
      clear();
      set({ status: "idle" });
      return false;
    }
  };

  const finish = () => {
    clear();
    set({ status: "done" });
    const shop = useShop.getState();
    shop.toast(translate(shop.lang, "play.done", { n: get().index }));
  };

  const schedule = () => {
    clear();
    timer = setTimeout(() => {
      if (get().status !== "playing") return;
      if (!runNext(false)) return;
      if (get().index >= TOTAL_STEPS) finish();
      else schedule();
    }, get().delay * 1000);
  };

  return {
    status: "idle",
    index: 0,
    delay: DEFAULT_DELAY,
    last: null,

    play: () => {
      clear();
      useShop.getState().loadDemo();
      set({ status: "playing", index: 0, last: null });
      schedule();
    },

    pause: () => {
      if (get().status !== "playing") return;
      clear();
      set({ status: "paused" });
    },

    resume: () => {
      if (get().status !== "paused") return;
      set({ status: "playing" });
      schedule();
    },

    skipToEnd: () => {
      clear();
      // From idle or done, start over so the steps run on fresh demo data.
      if (get().status === "idle" || get().status === "done") {
        useShop.getState().loadDemo();
        set({ index: 0, last: null });
      }
      set({ status: "playing" });
      while (get().index < TOTAL_STEPS) if (!runNext(true)) return;
      finish();
    },

    stop: () => {
      clear();
      set({ status: "idle", index: 0, last: null });
    },

    setDelay: (seconds) => {
      const delay = Math.round(Math.min(MAX_DELAY, Math.max(MIN_DELAY, seconds)) * 10) / 10;
      set({ delay });
      // Apply the new delay to the transaction that is currently waiting.
      if (get().status === "playing") schedule();
    },
  };
});
