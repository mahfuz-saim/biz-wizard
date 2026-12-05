import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { derive, isConsistent } from "./derive";
import { DEMO_STEPS } from "./demoScript";
import { useDemoPlayer } from "@/store/useDemoPlayer";
import { useShop } from "@/store/useShopStore";

const derived = () => {
  const s = useShop.getState();
  return derive(s.seed, s.log, s.holds);
};

describe("demo auto-play script", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useShop.getState().loadDemo();
    useDemoPlayer.getState().stop();
  });
  afterEach(() => {
    useDemoPlayer.getState().stop();
    vi.useRealTimers();
  });

  it("covers many transaction types", () => {
    expect(new Set(DEMO_STEPS.map((s) => s.kind)).size).toBeGreaterThanOrEqual(10);
  });

  it("skip to end runs every step and leaves the shop consistent", () => {
    const before = derived();
    useDemoPlayer.getState().skipToEnd();
    const p = useDemoPlayer.getState();
    expect(p.status).toBe("done");
    expect(p.index).toBe(DEMO_STEPS.length);

    const d = derived();
    expect(isConsistent(d)).toBe(true);
    // Collect card finished: Shirin, Jamal and Nasir paid, so the cash guard is green.
    expect(before.shortDay).not.toBeNull();
    expect(d.shortDay).toBeNull();
    expect(d.today.count).toBeGreaterThan(0);
    expect(useShop.getState().holds.c04).toBe(true);
    expect(useShop.getState().reminders.c12).toBe(true);
    expect(d.customerMap.has("cn-demo-1")).toBe(true);
    expect(d.productMap.has("pn-demo-1")).toBe(true);
  });

  it("plays one transaction per delay, and the delay can change while playing", () => {
    const p = useDemoPlayer.getState();
    expect(p.delay).toBe(0.5);
    p.play();
    expect(useDemoPlayer.getState().index).toBe(0);
    vi.advanceTimersByTime(500);
    expect(useDemoPlayer.getState().index).toBe(1);
    expect(useShop.getState().log.length).toBe(1);
    vi.advanceTimersByTime(500);
    expect(useDemoPlayer.getState().index).toBe(2);

    useDemoPlayer.getState().setDelay(2);
    vi.advanceTimersByTime(1000);
    expect(useDemoPlayer.getState().index).toBe(2);
    vi.advanceTimersByTime(1000);
    expect(useDemoPlayer.getState().index).toBe(3);

    useDemoPlayer.getState().pause();
    vi.advanceTimersByTime(10_000);
    expect(useDemoPlayer.getState().index).toBe(3);
    useDemoPlayer.getState().resume();
    vi.advanceTimersByTime(2000);
    expect(useDemoPlayer.getState().index).toBe(4);

    useDemoPlayer.getState().skipToEnd();
    expect(useDemoPlayer.getState().index).toBe(DEMO_STEPS.length);
    expect(isConsistent(derived())).toBe(true);
  });
});
