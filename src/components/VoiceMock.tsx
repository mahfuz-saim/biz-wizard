"use client";

import { Mic } from "lucide-react";
import { useEffect, useState } from "react";
import { voicePhrases, type VoicePhrase } from "@/data/voice";
import { useT } from "@/i18n/useT";
import { useShop } from "@/store/useShopStore";
import { Button, Sheet } from "./ui";

/**
 * Mock voice entry. No microphone access and no speech recognition:
 * a short "listening" animation, then the next of 3 scripted Bangla phrases.
 */
export function VoiceMock({ onResult }: { onResult: (p: VoicePhrase) => void }) {
  const { t, lang } = useT();
  const nextVoice = useShop((s) => s.nextVoice);
  const [phase, setPhase] = useState<"idle" | "listening" | "heard">("idle");
  const [phrase, setPhrase] = useState<VoicePhrase | null>(null);

  useEffect(() => {
    if (phase !== "listening") return;
    const id = setTimeout(() => setPhase("heard"), 1600);
    return () => clearTimeout(id);
  }, [phase]);

  const start = () => {
    setPhrase(voicePhrases[nextVoice() % voicePhrases.length]);
    setPhase("listening");
  };

  return (
    <>
      <button
        onClick={start}
        className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-3 text-sm font-bold text-white shadow-sm hover:bg-brand-dark"
        aria-label={t("voice.label")}
      >
        <Mic size={18} />
        <span>{t("voice.label")}</span>
      </button>
      <Sheet open={phase !== "idle"} onClose={() => setPhase("idle")} title={t("voice.label")}>
        <div className="flex flex-col items-center py-4 text-center">
          <div className="relative flex size-20 items-center justify-center rounded-full bg-brand text-white">
            {phase === "listening" && <span className="absolute inset-0 animate-ping rounded-full bg-brand/40" />}
            <Mic size={34} />
          </div>
          {phase === "listening" ? (
            <>
              <div className="mt-5 flex h-10 items-center gap-1" aria-hidden>
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <span key={i} className="voice-bar h-full w-1.5 rounded-full bg-brand" style={{ animationDelay: `${i * 0.12}s` }} />
                ))}
              </div>
              <p className="mt-3 font-semibold text-ink-2">{t("voice.listening")}</p>
            </>
          ) : (
            phrase && (
              <>
                <p className="mt-5 text-xs font-semibold tracking-wide text-ink-3 uppercase">{t("voice.heard")}</p>
                <p lang="bn" className="mt-1 text-xl leading-snug font-bold">“{phrase.transcriptBn}”</p>
                {lang === "en" && <p className="mt-1 text-sm text-ink-3">{phrase.transcriptEn}</p>}
                <Button
                  className="mt-5 w-full"
                  size="lg"
                  onClick={() => {
                    onResult(phrase);
                    setPhase("idle");
                  }}
                >
                  {t("voice.use")}
                </Button>
              </>
            )
          )}
          <p className="mt-4 text-xs text-ink-3">{t("voice.note")}</p>
        </div>
      </Sheet>
    </>
  );
}
