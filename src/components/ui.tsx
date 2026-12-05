"use client";

import { Minus, Plus, X } from "lucide-react";
import { useEffect, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";

export function cn(...xs: (string | false | null | undefined)[]): string {
  return xs.filter(Boolean).join(" ");
}

/* ---------- Buttons ---------- */

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "soft";

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md" | "lg" }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
  const sizes = { sm: "min-h-10 px-3 text-sm", md: "min-h-12 px-4 text-[15px]", lg: "min-h-14 px-5 text-base" };
  const variants: Record<BtnVariant, string> = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    secondary: "bg-white text-ink border border-line hover:bg-app",
    ghost: "text-brand hover:bg-brand-soft",
    danger: "bg-bad text-white hover:opacity-90",
    soft: "bg-brand-soft text-brand-dark hover:bg-[#d3ebe4]",
  };
  return (
    <button className={cn(base, sizes[size], variants[variant], className)} {...rest}>
      {children}
    </button>
  );
}

/* ---------- Portal into the overlay root ---------- */

const noopSubscribe = () => () => {};

export function FramePortal({ children }: { children: ReactNode }) {
  // The overlay root lives in AppFrame; it doesn't exist during prerendering.
  const el = useSyncExternalStore(
    noopSubscribe,
    () => document.getElementById("overlay-root"),
    () => null,
  );
  if (!el) return null;
  return createPortal(children, el);
}

/* ---------- Sheet: bottom sheet on mobile, centred modal (or right drawer when tall) on desktop ---------- */

export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  tall,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  tall?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <FramePortal>
      <div
        className={cn(
          "pointer-events-auto absolute inset-0 flex flex-col justify-end",
          tall ? "lg:items-end" : "lg:items-center lg:justify-center lg:p-6",
        )}
      >
        <div className="animate-fade-in absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />
        <div
          role="dialog"
          aria-modal="true"
          className={cn(
            "animate-sheet-up relative flex max-h-[92%] w-full flex-col rounded-t-3xl bg-card shadow-2xl",
            tall
              ? "h-[92%] lg:animate-slide-in lg:h-full lg:max-h-none lg:w-[480px] lg:rounded-none lg:rounded-l-3xl"
              : "lg:animate-pop-in lg:max-h-[85vh] lg:max-w-lg lg:rounded-3xl",
          )}
        >
          <div className="flex items-center gap-2 px-5 pt-3 pb-2 lg:pt-4">
            <div className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-line lg:hidden" />
            <h2 className="mt-2 flex-1 text-lg font-bold">{title}</h2>
            <button onClick={onClose} className="mt-2 -mr-2 flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-app" aria-label="Close">
              <X size={20} />
            </button>
          </div>
          <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-4 lg:px-6">{children}</div>
          {footer && <div className="border-t border-line bg-card px-5 pt-3 pb-5 lg:rounded-b-3xl lg:px-6">{footer}</div>}
        </div>
      </div>
    </FramePortal>
  );
}

/* ---------- Centered dialog (no browser alert/confirm) ---------- */

export function Dialog({
  open,
  onClose,
  title,
  children,
  actions,
  tone = "default",
  icon,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children?: ReactNode;
  actions: ReactNode;
  tone?: "default" | "bad" | "warn";
  icon?: ReactNode;
}) {
  if (!open) return null;
  return (
    <FramePortal>
      <div className="pointer-events-auto absolute inset-0 flex items-center justify-center p-5">
        <div className="animate-fade-in absolute inset-0 bg-black/45" onClick={onClose} aria-hidden />
        <div role="alertdialog" aria-modal="true" className="animate-fade-in relative w-full max-w-md rounded-3xl bg-card p-5 shadow-2xl lg:animate-pop-in lg:p-6">
          {icon && (
            <div
              className={cn(
                "mb-3 flex size-12 items-center justify-center rounded-2xl",
                tone === "bad" ? "bg-bad-soft text-bad" : tone === "warn" ? "bg-warn-soft text-warn" : "bg-brand-soft text-brand",
              )}
            >
              {icon}
            </div>
          )}
          <h2 className="text-lg font-bold">{title}</h2>
          {children && <div className="mt-2 text-[15px] leading-relaxed text-ink-2">{children}</div>}
          <div className="mt-5 flex flex-col gap-2">{actions}</div>
        </div>
      </div>
    </FramePortal>
  );
}

/* ---------- Chips & badges ---------- */

export function Chip({ active, onClick, children, count }: { active?: boolean; onClick?: () => void; children: ReactNode; count?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition",
        active ? "border-brand bg-brand text-white" : "border-line bg-card text-ink-2 hover:border-ink-3",
      )}
    >
      {children}
      {count !== undefined && <span className={cn("text-xs", active ? "text-white/80" : "text-ink-3")}>{count}</span>}
    </button>
  );
}

export type Tone = "bad" | "warn" | "ok" | "over" | "neutral" | "brand";

export const toneClasses: Record<Tone, string> = {
  bad: "bg-bad-soft text-bad",
  warn: "bg-warn-soft text-warn",
  ok: "bg-ok-soft text-ok",
  over: "bg-over-soft text-over",
  neutral: "bg-app text-ink-2",
  brand: "bg-brand-soft text-brand-dark",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap", toneClasses[tone], className)}>
      {children}
    </span>
  );
}

/* ---------- Stepper ---------- */

export function Stepper({
  value,
  onChange,
  max,
  min = 0,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  min?: number;
  label?: string;
}) {
  const atMax = max !== undefined && value >= max;
  return (
    <div className="flex items-center gap-1" aria-label={label}>
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="flex size-11 items-center justify-center rounded-xl border border-line bg-card text-ink disabled:opacity-30"
        aria-label="−"
      >
        <Minus size={18} />
      </button>
      <span className="tabular w-9 text-center text-base font-bold">{value}</span>
      <button
        onClick={() => onChange(max !== undefined ? Math.min(max, value + 1) : value + 1)}
        disabled={atMax}
        className="flex size-11 items-center justify-center rounded-xl bg-brand text-white disabled:bg-line disabled:text-ink-3"
        aria-label="+"
      >
        <Plus size={18} />
      </button>
    </div>
  );
}

/* ---------- Form fields ---------- */

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink-2">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-3">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full min-h-12 rounded-xl border border-line bg-white px-3.5 text-base text-ink outline-none placeholder:text-ink-3 focus:border-brand focus:ring-2 focus:ring-brand/20";

/** Numeric input that keeps an integer value (empty → 0). */
export function NumberInput({
  value,
  onChange,
  className,
  ...rest
}: { value: number; onChange: (v: number) => void; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <input
      type="number"
      inputMode="numeric"
      min={0}
      value={Number.isFinite(value) && value !== 0 ? value : ""}
      placeholder="0"
      onChange={(e) => {
        const v = Math.max(0, Math.floor(Number(e.target.value) || 0));
        onChange(v);
      }}
      className={cn(inputClass, "tabular", className)}
      {...rest}
    />
  );
}

/* ---------- Layout bits ---------- */

export function SectionTitle({ children, right, className }: { children: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-6 mb-2.5 flex items-center justify-between px-1", className)}>
      <h2 className="text-[15px] font-bold tracking-tight text-ink">{children}</h2>
      {right}
    </div>
  );
}

export function Card({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cn("rounded-2xl border border-line/70 bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]", onClick && "cursor-pointer", className)}>
      {children}
    </div>
  );
}

export function EmptyState({ icon, text, action }: { icon?: ReactNode; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-card/60 px-6 py-8 text-center">
      {icon && <div className="mb-2 text-ink-3">{icon}</div>}
      <p className="text-sm text-ink-2">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Horizontal progress bar with an optional marker (e.g. reorder point or limit). */
export function MeterBar({ value, max, marker, tone }: { value: number; max: number; marker?: number; tone: Tone }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const markerPct = marker !== undefined ? Math.max(0, Math.min(100, (marker / max) * 100)) : undefined;
  const fill: Record<Tone, string> = { bad: "bg-bad", warn: "bg-warn", ok: "bg-ok", over: "bg-over", neutral: "bg-ink-3", brand: "bg-brand" };
  return (
    <div className="relative h-3 w-full rounded-full bg-app">
      <div className={cn("h-3 rounded-full transition-all duration-500", fill[tone])} style={{ width: `${pct}%` }} />
      {markerPct !== undefined && <div className="absolute -top-1 h-5 w-0.5 rounded bg-ink" style={{ left: `${markerPct}%` }} />}
    </div>
  );
}
