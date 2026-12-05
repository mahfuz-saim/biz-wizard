"use client";

import { MessageSquareText, Send } from "lucide-react";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import { DEMO_TODAY, dateForDay } from "@/lib/dates";
import { fmtTk } from "@/lib/format";
import type { Customer, ExpenseCategory, Product, Unit } from "@/lib/types";
import { useDerived, useShop } from "@/store/useShopStore";
import { Button, Chip, cn, Field, inputClass, NumberInput, Sheet } from "./ui";

/* ---------- Record payment ---------- */

export function PaymentSheet({ customerId, open, onClose }: { customerId: string; open: boolean; onClose: () => void }) {
  const d = useDerived();
  const c = d.customerMap.get(customerId);
  if (!open || !c) return null;
  return <PaymentSheetInner key={`${customerId}-${c.due}`} c={c} cash={d.cash} onClose={onClose} />;
}

function PaymentSheetInner({ c, cash, onClose }: { c: Customer; cash: number; onClose: () => void }) {
  const { t, tk, name } = useT();
  const add = useShop((s) => s.add);
  const [amount, setAmount] = useState(c.due);
  const tooMuch = amount > c.due;
  const valid = amount > 0 && !tooMuch;
  return (
    <Sheet
      open
      onClose={onClose}
      title={t("pay.title", { name: name(c) })}
      footer={
        <Button
          className="w-full"
          size="lg"
          disabled={!valid}
          onClick={() => {
            add({ type: "payment", customerId: c.id, amount }, t("toast.payment", { amount: tk(amount), name: name(c) }));
            onClose();
          }}
        >
          {t("pay.confirm", { amount: tk(amount) })}
        </Button>
      }
    >
      <div className="mb-4 flex items-center justify-between rounded-xl bg-app px-4 py-3">
        <span className="text-sm text-ink-2">{t("cust.due")}</span>
        <span className="text-lg font-bold tabular">{tk(c.due)}</span>
      </div>
      <Field label={t("pay.amount")} hint={tooMuch ? <span className="font-semibold text-bad">{t("pay.max", { due: tk(c.due) })}</span> : t("pay.cashAfter", { amount: tk(cash + (valid ? amount : 0)) })}>
        <div className="flex gap-2">
          <NumberInput value={amount} onChange={setAmount} max={c.due} autoFocus className={cn("text-lg font-bold", tooMuch && "border-bad")} />
          <Button variant="soft" onClick={() => setAmount(c.due)} className="shrink-0">
            {t("pay.full")}
          </Button>
        </div>
      </Field>
    </Sheet>
  );
}

/* ---------- SMS reminder (mock) ---------- */

export function reminderTextBn(c: Customer, shopBn: string): string {
  const due = fmtTk(c.due, "bn");
  return `আসসালামু আলাইকুম ${c.nameBn || c.nameEn}, ${shopBn} থেকে বলছি। আপনার মোট বাকি ${due} হয়েছে। সুবিধামতো সময়ে পরিশোধ করলে খুব উপকার হয়। বিকাশে দিতে পারেন: bkash.com/pay/maa-store-demo (ডেমো লিংক)। ধন্যবাদ।`;
}

export function ReminderSheet({ customerId, open, onClose }: { customerId: string; open: boolean; onClose: () => void }) {
  const d = useDerived();
  const { t, name, lang } = useT();
  const markReminder = useShop((s) => s.markReminder);
  const toast = useShop((s) => s.toast);
  const c = d.customerMap.get(customerId);
  if (!open || !c) return null;
  return (
    <Sheet
      open
      onClose={onClose}
      title={t("rem.title")}
      footer={
        <Button
          className="w-full"
          size="lg"
          onClick={() => {
            markReminder(c.id);
            toast(t("toast.reminder", { name: name(c) }));
            onClose();
          }}
        >
          <Send size={18} /> {t("rem.send")}
        </Button>
      }
    >
      <p className="mb-3 text-sm text-ink-2">{t("rem.to", { name: name(c), phone: lang === "bn" ? c.phone.replace(/[0-9]/g, (x) => "০১২৩৪৫৬৭৮৯"[+x]) : c.phone })}</p>
      <div className="rounded-2xl bg-[#eef3f1] p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink-3">
          <MessageSquareText size={14} /> SMS
        </div>
        <div lang="bn" className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-[15px] leading-relaxed shadow-sm">
          {reminderTextBn(c, d.seed.shopNameBn)}
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-ink-3">{t("rem.note")}</p>
    </Sheet>
  );
}

/* ---------- Add expense ---------- */

const CATS: ExpenseCategory[] = ["rent", "electricity", "transport", "staff", "owner", "other"];

export function ExpenseSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return <ExpenseSheetInner onClose={onClose} />;
}

function ExpenseSheetInner({ onClose }: { onClose: () => void }) {
  const d = useDerived();
  const { t, tk, date, lang } = useT();
  const add = useShop((s) => s.add);
  const [cat, setCat] = useState<ExpenseCategory>("transport");
  const [amount, setAmount] = useState(0);
  // A matching scheduled bill/rent in the forecast can be marked as paid by this expense.
  const scheduled = d.outflows.find((f) => (cat === "rent" && f.kind === "rent") || (cat === "electricity" && f.kind === "bill"));
  const [linkFlow, setLinkFlow] = useState(true);

  return (
    <Sheet
      open
      onClose={onClose}
      title={t("exp.add")}
      footer={
        <Button
          className="w-full"
          size="lg"
          disabled={amount <= 0}
          onClick={() => {
            add(
              { type: "expense", category: cat, amount, flowId: scheduled && linkFlow ? scheduled.id : undefined },
              t("toast.expense", { amount: tk(amount) }),
            );
            onClose();
          }}
        >
          {t("exp.add")} {amount > 0 && `· ${tk(amount)}`}
        </Button>
      }
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <Chip
            key={c}
            active={cat === c}
            onClick={() => {
              setCat(c);
              const f = d.outflows.find((f) => (c === "rent" && f.kind === "rent") || (c === "electricity" && f.kind === "bill"));
              if (f && amount === 0) setAmount(f.amount);
            }}
          >
            {t(`cat.${c}`)}
          </Chip>
        ))}
      </div>
      <Field label={t("exp.amount")}>
        <NumberInput value={amount} onChange={setAmount} autoFocus className="text-lg font-bold" />
      </Field>
      {scheduled && (
        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3">
          <input type="checkbox" checked={linkFlow} onChange={(e) => setLinkFlow(e.target.checked)} className="mt-1 size-5 accent-[var(--color-brand)]" />
          <span className="text-sm text-ink-2">
            {t("exp.linkFlow", { label: lang === "bn" ? scheduled.labelBn : scheduled.labelEn.toLowerCase(), amount: tk(scheduled.amount), date: date(dateForDay(scheduled.day)) })}
          </span>
        </label>
      )}
    </Sheet>
  );
}

/* ---------- Add customer ---------- */

export function AddCustomerSheet({
  open,
  onClose,
  onAdded,
  initialName = "",
}: {
  open: boolean;
  onClose: () => void;
  onAdded?: (id: string) => void;
  initialName?: string;
}) {
  if (!open) return null;
  return <AddCustomerInner onClose={onClose} onAdded={onAdded} initialName={initialName} />;
}

function AddCustomerInner({ onClose, onAdded, initialName }: { onClose: () => void; onAdded?: (id: string) => void; initialName: string }) {
  const { t } = useT();
  const add = useShop((s) => s.add);
  const nextId = useShop((s) => s.nextId);
  const isBangla = /[ঀ-৿]/.test(initialName);
  const [nameEn, setNameEn] = useState(isBangla ? "" : initialName);
  const [nameBn, setNameBn] = useState(isBangla ? initialName : "");
  const [phone, setPhone] = useState("");
  const [due, setDue] = useState(0);
  const valid = (nameEn.trim() || nameBn.trim()).length > 0;

  const save = () => {
    const id = nextId("cn");
    const customer = newCustomer(id, nameEn.trim(), nameBn.trim(), phone.trim(), due);
    add({ type: "addCustomer", customer }, t("toast.addCustomer", { name: customer.nameEn || customer.nameBn }));
    onAdded?.(id);
    onClose();
  };

  return (
    <Sheet
      open
      onClose={onClose}
      title={t("addc.title")}
      footer={
        <Button className="w-full" size="lg" disabled={!valid} onClick={save}>
          {t("addc.save")}
        </Button>
      }
    >
      <div className="space-y-3.5">
        <Field label={t("addc.nameEn")}>
          <input className={inputClass} value={nameEn} onChange={(e) => setNameEn(e.target.value)} autoFocus placeholder="Rina Akter" />
        </Field>
        <Field label={t("addc.nameBn")}>
          <input className={inputClass} lang="bn" value={nameBn} onChange={(e) => setNameBn(e.target.value)} placeholder="রিনা আক্তার" />
        </Field>
        <Field label={t("addc.phone")}>
          <input className={inputClass} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXX-XXXXXX" />
        </Field>
        <Field label={t("addc.due")}>
          <NumberInput value={due} onChange={setDue} />
        </Field>
        <p className="rounded-xl bg-brand-soft p-3 text-sm text-brand-dark">{t("addc.limitNote")}</p>
      </div>
    </Sheet>
  );
}

export function newCustomer(id: string, nameEn: string, nameBn: string, phone: string, due: number): Customer {
  return {
    id,
    nameEn: nameEn || nameBn,
    nameBn: nameBn || nameEn,
    phone: phone || "—",
    due,
    creditLimit: 500,
    risk: "new",
    reasonEn: "New customer. Limit grows as they repay on time.",
    reasonBn: "নতুন কাস্টমার। সময়মতো শোধ করলে লিমিট বাড়বে।",
    paydayDay: null,
    predictedPayDate: null,
    history: due > 0 ? [{ date: DEMO_TODAY, type: "baki", amount: due, noteEn: "Opening due", noteBn: "শুরুর বাকি" }] : [],
    isNew: true,
  };
}

/* ---------- Add product ---------- */

const UNITS: Unit[] = ["kg", "pc", "pack", "bottle", "hali", "box", "litre"];

export function AddProductSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return <AddProductInner onClose={onClose} />;
}

function AddProductInner({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const add = useShop((s) => s.add);
  const nextId = useShop((s) => s.nextId);
  const [nameEn, setNameEn] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [unit, setUnit] = useState<Unit>("pc");
  const [sell, setSell] = useState(0);
  const [cost, setCost] = useState(0);
  const [stock, setStock] = useState(0);
  const valid = (nameEn.trim() || nameBn.trim()).length > 0 && sell > 0;

  const save = () => {
    const product = newProduct(nextId("pn"), nameEn.trim(), nameBn.trim(), unit, sell, cost || sell, stock);
    add({ type: "addProduct", product }, t("toast.addProduct", { name: product.nameEn }));
    onClose();
  };

  return (
    <Sheet
      open
      onClose={onClose}
      title={t("addp.title")}
      footer={
        <Button className="w-full" size="lg" disabled={!valid} onClick={save}>
          {t("addp.save")}
        </Button>
      }
    >
      <div className="space-y-3.5">
        <Field label={t("addp.nameEn")}>
          <input className={inputClass} value={nameEn} onChange={(e) => setNameEn(e.target.value)} autoFocus placeholder="Mustard oil 1L" />
        </Field>
        <Field label={t("addp.nameBn")}>
          <input className={inputClass} lang="bn" value={nameBn} onChange={(e) => setNameBn(e.target.value)} placeholder="সরিষার তেল ১ লি." />
        </Field>
        <Field label={t("addp.unit")}>
          <div className="flex flex-wrap gap-2">
            {UNITS.map((u) => (
              <Chip key={u} active={unit === u} onClick={() => setUnit(u)}>
                {t(`unit.${u}`)}
              </Chip>
            ))}
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("addp.sell")}>
            <NumberInput value={sell} onChange={setSell} />
          </Field>
          <Field label={t("addp.cost")}>
            <NumberInput value={cost} onChange={setCost} />
          </Field>
        </div>
        <Field label={t("addp.stock")}>
          <NumberInput value={stock} onChange={setStock} />
        </Field>
        <p className="rounded-xl bg-app p-3 text-sm text-ink-2">{t("prod.learning")}</p>
      </div>
    </Sheet>
  );
}

export function newProduct(id: string, nameEn: string, nameBn: string, unit: Unit, sell: number, cost: number, stock: number): Product {
  return {
    id,
    nameEn: nameEn || nameBn,
    nameBn: nameBn || nameEn,
    unit,
    sellPrice: sell,
    costPrice: cost,
    stock,
    avgDailySales: 0,
    leadTimeDays: 2,
    safetyStock: 0,
    reorderPoint: 0,
    targetCoverDays: 7,
    status: "learning",
    isNew: true,
  };
}
