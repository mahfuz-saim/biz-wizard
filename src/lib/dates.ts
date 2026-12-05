/** The demo runs on a fixed date so the story never drifts. Never use the real clock for "today". */
export const DEMO_TODAY = "2026-12-05";

const DAY_MS = 86_400_000;

function toUtc(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(iso: string, n: number): string {
  return new Date(toUtc(iso) + n * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from b to a (a − b). */
export function diffDays(a: string, b: string): number {
  return Math.round((toUtc(a) - toUtc(b)) / DAY_MS);
}

/** 0 = Sunday … 6 = Saturday */
export function weekday(iso: string): number {
  return new Date(toUtc(iso)).getUTCDay();
}

export function dayOfMonth(iso: string): number {
  return Number(iso.slice(8, 10));
}

export function monthIndex(iso: string): number {
  return Number(iso.slice(5, 7)) - 1;
}

export function dayOffset(iso: string): number {
  return diffDays(iso, DEMO_TODAY);
}

export function dateForDay(day: number): string {
  return addDays(DEMO_TODAY, day);
}
