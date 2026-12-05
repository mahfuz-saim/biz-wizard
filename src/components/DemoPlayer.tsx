"use client";

import {
  Banknote,
  BellRing,
  FastForward,
  HandCoins,
  Layers,
  Minus,
  PackageCheck,
  PackagePlus,
  PauseCircle,
  Pause,
  Play,
  Plus,
  Receipt,
  RotateCcw,
  ShoppingBag,
  ShoppingCart,
  Split,
  UserPlus,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useT } from "@/i18n/useT";
import type { DemoKind } from "@/lib/demoScript";
import { MAX_DELAY, MIN_DELAY, TOTAL_STEPS, useDemoPlayer } from "@/store/useDemoPlayer";
import { Button, cn } from "./ui";

const KIND: Record<DemoKind, { icon: ReactNode; tone: string }> = {
  sale: { icon: <ShoppingCart size={16} />, tone: "bg-ok-soft text-ok" },
  baki: { icon: <HandCoins size={16} />, tone: "bg-warn-soft text-warn" },
  split: { icon: <Split size={16} />, tone: "bg-warn-soft text-warn" },
  payment: { icon: <Banknote size={16} />, tone: "bg-ok-soft text-ok" },
  expense: { icon: <Receipt size={16} />, tone: "bg-bad-soft text-bad" },
  purchase: { icon: <ShoppingBag size={16} />, tone: "bg-brand-soft text-brand" },
  restock: { icon: <PackageCheck size={16} />, tone: "bg-brand-soft text-brand" },
  skip: { icon: <Layers size={16} />, tone: "bg-over-soft text-over" },
  hold: { icon: <PauseCircle size={16} />, tone: "bg-bad-soft text-bad" },
  reminder: { icon: <BellRing size={16} />, tone: "bg-brand-soft text-brand" },
  newCustomer: { icon: <UserPlus size={16} />, tone: "bg-brand-soft text-brand" },
  newProduct: { icon: <PackagePlus size={16} />, tone: "bg-brand-soft text-brand" },
};

const PRESETS = [0.2, 0.5, 1, 2, 3];

function Progress({ className }: { className?: string }) {
  const index = useDemoPlayer((s) => s.index);
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-line/70", className)}>
      <div className="h-full rounded-full bg-brand transition-all duration-300" style={{ width: `${(index / TOTAL_STEPS) * 100}%` }} />
    </div>
  );
}

function LastStep({ compact }: { compact?: boolean }) {
  const { t } = useT();
  const last = useDemoPlayer((s) => s.last);
  const status = useDemoPlayer((s) => s.status);
  const k = last ? KIND[last.kind] : null;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", k ? k.tone : "bg-app text-ink-3")}>{k ? k.icon : <Play size={16} />}</span>
      <div className="min-w-0 flex-1">
        {last && <div className="text-[11px] font-bold tracking-wide text-ink-3 uppercase">{t(`kind.${last.kind}`)}</div>}
        <div className={cn("text-sm leading-snug font-semibold", compact && "truncate")}>{last ? last.message : status === "playing" ? t("play.starting") : t("play.ready")}</div>
      </div>
    </div>
  );
}

function DelayStepper() {
  const { t, num } = useT();
  const delay = useDemoPlayer((s) => s.delay);
  const setDelay = useDemoPlayer((s) => s.setDelay);
  // 0.1s steps below 1s, 0.5s steps above.
  const step = (dir: 1 | -1) => setDelay(dir > 0 ? delay + (delay >= 1 ? 0.5 : 0.1) : delay - (delay > 1 ? 0.5 : 0.1));
  return (
    <div className="flex items-center rounded-lg border border-line" title={t("play.delay")}>
      <button onClick={() => step(-1)} disabled={delay <= MIN_DELAY} className="flex size-8 items-center justify-center text-ink-2 disabled:opacity-30" aria-label={t("play.faster")}>
        <Minus size={14} />
      </button>
      <span className="min-w-10 text-center text-xs font-bold tabular">{t("play.seconds", { n: num(delay, delay % 1 ? 1 : 0) })}</span>
      <button onClick={() => step(1)} disabled={delay >= MAX_DELAY} className="flex size-8 items-center justify-center text-ink-2 disabled:opacity-30" aria-label={t("play.slower")}>
        <Plus size={14} />
      </button>
    </div>
  );
}

/** Full controls, shown at the top of the Demo controls panel. */
export function DemoPlayerControls({ onStart }: { onStart?: () => void }) {
  const { t, num } = useT();
  const router = useRouter();
  const p = useDemoPlayer();
  const active = p.status === "playing" || p.status === "paused";

  const start = (fn: () => void) => {
    fn();
    router.push("/today/");
    onStart?.();
  };

  return (
    <div className="rounded-2xl border border-brand/30 bg-brand-soft/40 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-brand-dark">
          <Play size={16} /> {t("play.title")}
        </div>
        <span className="text-xs font-semibold text-ink-3 tabular">{t("play.progress", { i: num(p.index), n: num(TOTAL_STEPS) })}</span>
      </div>
      <p className="mt-1 text-xs leading-snug text-ink-2">{t("play.sub", { n: TOTAL_STEPS })}</p>
      <Progress className="mt-3" />
      {(active || p.status === "done") && (
        <div className="mt-3 rounded-xl bg-card p-2.5">
          <LastStep />
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        {p.status === "playing" ? (
          <Button onClick={p.pause}>
            <Pause size={17} /> {t("play.pause")}
          </Button>
        ) : p.status === "paused" ? (
          <Button onClick={() => start(p.resume)}>
            <Play size={17} /> {t("play.resume")}
          </Button>
        ) : (
          <Button onClick={() => start(p.play)}>
            {p.status === "done" ? <RotateCcw size={17} /> : <Play size={17} />} {p.status === "done" ? t("play.replay") : t("play.play")}
          </Button>
        )}
        <Button variant="secondary" onClick={() => start(p.skipToEnd)} disabled={p.status === "done"}>
          <FastForward size={17} /> {t("play.skip")}
        </Button>
      </div>
      {active && (
        <Button variant="ghost" size="sm" className="mt-1 w-full" onClick={p.stop}>
          <X size={16} /> {t("play.stop")}
        </Button>
      )}

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs font-semibold text-ink-2">
          <label htmlFor="demo-delay">{t("play.delay")}</label>
          <span className="font-bold text-ink tabular">{t("play.seconds", { n: num(p.delay, p.delay % 1 ? 1 : 0) })}</span>
        </div>
        <input
          id="demo-delay"
          type="range"
          min={MIN_DELAY}
          max={MAX_DELAY}
          step={0.1}
          value={p.delay}
          onChange={(e) => p.setDelay(Number(e.target.value))}
          className="mt-2 w-full accent-brand"
        />
        <div className="mt-1 flex flex-wrap gap-1.5">
          {PRESETS.map((s) => (
            <button
              key={s}
              onClick={() => p.setDelay(s)}
              className={cn(
                "min-h-8 rounded-full border px-2.5 text-xs font-semibold transition",
                p.delay === s ? "border-brand bg-brand text-white" : "border-line bg-card text-ink-2 hover:border-ink-3",
              )}
            >
              {t("play.seconds", { n: num(s, s % 1 ? 1 : 0) })}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Floating mini player, visible on every screen while the demo is playing, paused or just finished. */
export function DemoPlayerBar() {
  const { t, num } = useT();
  const p = useDemoPlayer();
  if (p.status === "idle") return null;

  return (
    <div
      className="animate-toast-in fixed inset-x-3 bottom-[calc(80px+env(safe-area-inset-bottom))] z-40 rounded-2xl border border-line bg-card/95 p-3 shadow-[0_12px_40px_-12px_rgba(10,40,35,0.35)] backdrop-blur lg:right-6 lg:bottom-6 lg:left-auto lg:w-[400px]"
      role="region"
      aria-label={t("play.title")}
    >
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <LastStep compact />
        </div>
        <span className="shrink-0 text-xs font-semibold text-ink-3 tabular">{t("play.progress", { i: num(p.index), n: num(TOTAL_STEPS) })}</span>
      </div>
      <Progress className="mt-2.5" />
      <div className="mt-2.5 flex items-center gap-1.5">
        {p.status === "playing" ? (
          <IconBtn label={t("play.pause")} onClick={p.pause} primary>
            <Pause size={16} />
          </IconBtn>
        ) : p.status === "paused" ? (
          <IconBtn label={t("play.resume")} onClick={p.resume} primary>
            <Play size={16} />
          </IconBtn>
        ) : (
          <IconBtn label={t("play.replay")} onClick={p.play} primary>
            <RotateCcw size={16} />
          </IconBtn>
        )}
        <IconBtn label={t("play.skip")} onClick={p.skipToEnd} disabled={p.status === "done"}>
          <FastForward size={16} />
        </IconBtn>
        <div className="flex-1" />
        <DelayStepper />
        <IconBtn label={p.status === "done" ? t("common.close") : t("play.stop")} onClick={p.stop}>
          <X size={16} />
        </IconBtn>
      </div>
    </div>
  );
}

function IconBtn({ children, label, onClick, disabled, primary }: { children: ReactNode; label: string; onClick: () => void; disabled?: boolean; primary?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cn(
        "flex size-9 items-center justify-center rounded-lg transition disabled:opacity-30",
        primary ? "bg-brand text-white hover:bg-brand-dark" : "border border-line text-ink-2 hover:bg-app",
      )}
    >
      {children}
    </button>
  );
}
