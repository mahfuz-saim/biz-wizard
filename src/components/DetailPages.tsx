"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useT } from "@/i18n/useT";
import { CustomerDetail } from "./CustomerDetail";
import { ProductDetail } from "./ProductDetail";

function Back({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mb-2 inline-flex min-h-11 items-center gap-1.5 rounded-full pr-3 text-sm font-semibold text-brand hover:bg-brand-soft">
      <ArrowLeft size={18} /> {label}
    </Link>
  );
}

export function CustomerDetailPage({ id }: { id: string }) {
  const { t } = useT();
  return (
    <div className="px-4 pt-2 pb-8 lg:px-8 lg:pt-5">
      <Back href="/customers/" label={t("custs.title")} />
      <CustomerDetail id={id} />
    </div>
  );
}

export function ProductDetailPage({ id }: { id: string }) {
  const { t } = useT();
  return (
    <div className="px-4 pt-2 pb-8 lg:px-8 lg:pt-5">
      <Back href="/products/" label={t("prods.title")} />
      <ProductDetail id={id} />
    </div>
  );
}
