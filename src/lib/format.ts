import type { Lang } from "./types";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

export function toBnDigits(s: string): string {
  return s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function localDigits(s: string, lang: Lang): string {
  return lang === "bn" ? toBnDigits(s) : s;
}

/** Bangladeshi / Indian digit grouping: 125000 → "1,25,000". */
export function groupIndian(n: number): string {
  const s = Math.round(Math.abs(n)).toString();
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  let rest = s.slice(0, -3);
  const parts: string[] = [];
  while (rest.length > 2) {
    parts.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) parts.unshift(rest);
  return `${parts.join(",")},${last3}`;
}

export function fmtNum(n: number, lang: Lang, decimals = 0): string {
  let body: string;
  if (decimals > 0) {
    const fixed = Math.abs(n).toFixed(decimals);
    const [int, frac] = fixed.split(".");
    const trimmed = frac.replace(/0+$/, "");
    body = groupIndian(Number(int)) + (trimmed ? `.${trimmed}` : "");
  } else {
    body = groupIndian(n);
  }
  const sign = n < 0 && Math.round(Math.abs(n) * 10 ** decimals) !== 0 ? "−" : "";
  return localDigits(sign + body, lang);
}

/** ৳1,25,000 / ৳১,২৫,০০০ ; negative → −৳3,400 */
export function fmtTk(n: number, lang: Lang): string {
  const sign = Math.round(n) < 0 ? "−" : "";
  return `${sign}৳${localDigits(groupIndian(n), lang)}`;
}

/** Compact taka for chart axes: ৳32k / ৳৩২হা */
export function fmtTkShort(n: number, lang: Lang): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  if (abs >= 1000) {
    const k = Math.round(abs / 100) / 10;
    const kStr = (Number.isInteger(k) ? k.toFixed(0) : k.toFixed(1));
    return `${sign}৳${localDigits(kStr, lang)}${lang === "bn" ? "হা" : "k"}`;
  }
  return `${sign}৳${localDigits(String(abs), lang)}`;
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_BN = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_BN = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"];

/** "Dec 12" / "১২ ডিসেম্বর" (deterministic, no Intl or time zones). */
export function fmtDate(iso: string, lang: Lang, opts: { weekday?: boolean; year?: boolean } = {}): string {
  const [y, m, d] = iso.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (lang === "bn") {
    let s = `${toBnDigits(String(d))} ${MONTHS_BN[m - 1]}`;
    if (opts.year) s += ` ${toBnDigits(String(y))}`;
    if (opts.weekday) s = `${WEEKDAYS_BN[wd]}বার, ${s}`;
    return s;
  }
  let s = `${MONTHS_EN[m - 1]} ${d}`;
  if (opts.year) s += `, ${y}`;
  if (opts.weekday) s = `${WEEKDAYS_EN[wd]}, ${s}`;
  return s;
}

/** Short axis label: "12" for chart ticks. */
export function fmtDayNum(iso: string, lang: Lang): string {
  return localDigits(String(Number(iso.slice(8, 10))), lang);
}

export function fmtTime(hhmm: string, lang: Lang): string {
  return localDigits(hhmm, lang);
}

export function ordinalEn(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${s}`;
}

/** Join names: "A, B and C" / "A, B ও C" */
export function joinNames(names: string[], lang: Lang): string {
  if (names.length <= 1) return names.join("");
  const and = lang === "bn" ? " ও " : " and ";
  return `${names.slice(0, -1).join(", ")}${and}${names[names.length - 1]}`;
}
