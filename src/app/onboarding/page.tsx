"use client";

import { ArrowLeft, Check, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { newCustomer, newProduct } from "@/components/sheets";
import { Button, cn, Field, inputClass, NumberInput, Stepper } from "@/components/ui";
import { emptyShop, starterCatalog } from "@/data/emptyShop";
import { useT } from "@/i18n/useT";
import { useShop } from "@/store/useShopStore";

interface CustRow {
  name: string;
  phone: string;
  due: number;
}

export default function OnboardingPage() {
  const { t, tk, name, lang, num } = useT();
  const router = useRouter();
  const startShop = useShop((s) => s.startShop);
  const toggleLang = useShop((s) => s.toggleLang);

  const [step, setStep] = useState(1);
  const [shopName, setShopName] = useState("");
  const [cash, setCash] = useState(0);
  const [stock, setStock] = useState<Record<string, number>>({});
  const [custs, setCusts] = useState<CustRow[]>([{ name: "", phone: "", due: 0 }]);

  const selected = starterCatalog.filter((c) => stock[c.id] !== undefined);

  const finish = () => {
    const nm = shopName.trim();
    const products = selected.map((c, i) => newProduct(`pn-onb-${i}`, c.nameEn, c.nameBn, c.unit, c.sellPrice, c.costPrice, stock[c.id] ?? 0));
    const customers = custs
      .filter((c) => c.name.trim())
      .map((c, i) => {
        const bn = /[ঀ-৿]/.test(c.name);
        return newCustomer(`cn-onb-${i}`, bn ? "" : c.name.trim(), bn ? c.name.trim() : "", c.phone.trim(), c.due);
      });
    startShop({
      ...emptyShop,
      shopNameEn: nm || emptyShop.shopNameEn,
      shopNameBn: nm || emptyShop.shopNameBn,
      cash,
      products,
      customers,
    });
    router.push("/today/");
  };

  const next = () => (step < 3 ? setStep(step + 1) : finish());

  return (
    <div className="flex h-full flex-col bg-app md:items-center md:justify-center md:bg-[radial-gradient(circle_at_20%_10%,#e3f1ed,transparent_50%),radial-gradient(circle_at_85%_90%,#f6ead2,transparent_45%)] md:p-8">
      <div className="flex h-full w-full flex-col md:h-auto md:max-h-full md:max-w-xl md:overflow-hidden md:rounded-3xl md:border md:border-line/70 md:bg-app md:shadow-xl">
      <header className="bg-card px-4 pt-4 pb-3 md:px-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : router.push("/"))}
            className="flex size-11 items-center justify-center rounded-full hover:bg-app"
            aria-label={t("onb.back")}
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 text-sm font-semibold text-ink-2">{t("onb.step", { n: step })}</div>
          <button onClick={toggleLang} className="min-h-11 rounded-full border border-line px-3 text-sm font-bold text-ink-2">
            {lang === "en" ? "বাংলা" : "EN"}
          </button>
          <button onClick={next} className="min-h-11 rounded-full px-3 text-sm font-bold text-brand hover:bg-brand-soft">
            {t("onb.skip")}
          </button>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step}>
          {[1, 2, 3].map((s) => (
            <div key={s} className={cn("h-1.5 rounded-full transition-colors", s <= step ? "bg-brand" : "bg-line")} />
          ))}
        </div>
      </header>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-5 pb-4 md:px-6 md:pb-6">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold">{t("onb.s1")}</h1>
              <p className="text-sm text-ink-2">{t("onb.s1d")}</p>
            </div>
            <Field label={t("onb.shopName")}>
              <input className={inputClass} value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder={t("onb.shopNamePh")} autoFocus />
            </Field>
            <Field label={t("onb.cash")}>
              <NumberInput value={cash} onChange={setCash} className="text-lg font-bold" />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="text-2xl font-bold">{t("onb.s2")}</h1>
            <p className="text-sm text-ink-2">{t("onb.s2d")}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {starterCatalog.map((c) => {
                const on = stock[c.id] !== undefined;
                return (
                  <button
                    key={c.id}
                    onClick={() =>
                      setStock((s) => {
                        const n = { ...s };
                        if (on) delete n[c.id];
                        else n[c.id] = 10;
                        return n;
                      })
                    }
                    className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition", on ? "border-brand bg-brand text-white" : "border-line bg-card text-ink")}
                    aria-pressed={on}
                  >
                    {on ? <Check size={15} /> : <Plus size={15} />}
                    {name(c)}
                  </button>
                );
              })}
            </div>
            {selected.length > 0 && (
              <>
                <div className="mt-6 mb-2 flex items-baseline justify-between">
                  <h2 className="font-bold">{t("onb.openingStock")}</h2>
                  <span className="text-sm text-ink-3">{t("onb.selected", { n: selected.length })}</span>
                </div>
                <ul className="overflow-hidden rounded-2xl border border-line/70 bg-card">
                  {selected.map((c, i) => (
                    <li key={c.id} className={cn("flex items-center gap-2 px-3 py-2", i > 0 && "border-t border-line/70")}>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{name(c)}</span>
                        <span className="block text-xs text-ink-3">
                          {tk(c.sellPrice)} / {t(`unit.${c.unit}`)}
                        </span>
                      </span>
                      <Stepper value={stock[c.id]} onChange={(v) => setStock((s) => ({ ...s, [c.id]: v }))} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        {step === 3 && (
          <div>
            <h1 className="text-2xl font-bold">{t("onb.s3")}</h1>
            <p className="text-sm text-ink-2">{t("onb.s3d")}</p>
            <div className="mt-4 space-y-3">
              {custs.map((c, i) => (
                <div key={i} className="rounded-2xl border border-line/70 bg-card p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-bold">{t("onb.customerN", { n: i + 1 })}</span>
                    {custs.length > 1 && (
                      <button onClick={() => setCusts((cs) => cs.filter((_, j) => j !== i))} className="flex size-10 items-center justify-center rounded-full text-ink-3 hover:bg-app" aria-label={t("onb.remove")}>
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    <input className={inputClass} placeholder={t("onb.name")} value={c.name} onChange={(e) => setCusts((cs) => cs.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                    <div className="grid grid-cols-2 gap-2">
                      <input className={inputClass} inputMode="tel" placeholder={t("onb.phone")} value={c.phone} onChange={(e) => setCusts((cs) => cs.map((x, j) => (j === i ? { ...x, phone: e.target.value } : x)))} />
                      <NumberInput value={c.due} onChange={(v) => setCusts((cs) => cs.map((x, j) => (j === i ? { ...x, due: v } : x)))} placeholder={t("onb.due")} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {custs.length < 5 && (
              <Button variant="secondary" className="mt-3 w-full border-dashed" onClick={() => setCusts((cs) => [...cs, { name: "", phone: "", due: 0 }])}>
                <Plus size={18} /> {t("onb.addAnother")}
              </Button>
            )}
            <p className="mt-3 text-xs text-ink-3">{t("addc.limitNote")}</p>
          </div>
        )}
      </div>

      <div className="border-t border-line bg-card px-4 py-3 md:px-6 md:py-4">
        <Button size="lg" className="w-full" onClick={next}>
          {step < 3 ? t("onb.next") : t("onb.finish")}
          {step === 2 && selected.length > 0 && ` · ${num(selected.length)}`}
        </Button>
      </div>
      </div>
    </div>
  );
}
