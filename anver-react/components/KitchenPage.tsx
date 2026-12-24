"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/products";
import ProductModal from "./ProductModal";
import Consult from "./rd/Consult";
import { IconBag } from "./rd/icons";
import { kitchenProducts } from "@/lib/kitchen";
import { apronProducts } from "@/lib/aprons";
import { useLang } from "@/context/LanguageContext";
import { useRd } from "@/lib/rd-i18n";
import { productRo, productMarkRo } from "@/lib/product-ro";

// «Кухня» в стиле каталога редизайна 2026-12: скатерти и фартуки карточками .ccard.

export default function KitchenPage() {
  const { t, lang } = useLang();
  const r = useRd();
  const [active, setActive] = useState<Product | null>(null);

  const card = (p: Product) => {
    const title = lang === "ro" ? productRo[p.uid]?.title ?? p.title : p.title;
    const mark = p.mark ? (lang === "ro" ? productMarkRo[p.mark] ?? p.mark : p.mark) : null;
    const from = p.sizeOptions && p.sizeOptions.length > 1;
    return (
      <div
        key={p.uid}
        className="ccard"
        role="button"
        tabIndex={0}
        style={{ cursor: "pointer" }}
        onClick={() => setActive(p)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setActive(p);
          }
        }}
      >
        <img src={p.gallery[0]} alt={title} loading="lazy" />
        {p.gallery[1] ? <img className="alt" src={p.gallery[1]} alt="" loading="lazy" /> : null}
        {mark ? <span className="badge">{mark}</span> : null}
        <span className="add" aria-hidden="true">
          <IconBag />
        </span>
        <span className="info">
          <span className="name">{title}</span>
          <span className="price">
            {from ? `${r.common.from} ` : ""}
            {p.price} {r.common.lei}
          </span>
        </span>
      </div>
    );
  };

  return (
    <div className="rd rd-page rd-catalog rd-kitchen">
      <div className="wrap">
        <nav className="crumbs" aria-label={r.common.home}>
          <Link href="/">{r.common.home}</Link>
          <span aria-hidden="true">/</span>
          <span style={{ color: "var(--text)" }}>{t("nav.kitchen")}</span>
        </nav>
        <section className="k-head">
          <h1>{t("page.kitchen")}</h1>
          <p className="cat-lead">{t("page.kitchenDescr")}</p>
        </section>

        <h2 className="k-h2">{t("page.tablecloths")}</h2>
        <section className="grid" aria-label={t("page.tablecloths")}>
          {kitchenProducts.map(card)}
        </section>

        <h2 className="k-h2">{t("page.aprons")}</h2>
        <section className="grid" aria-label={t("page.aprons")}>
          {apronProducts.map(card)}
        </section>

        <Consult />
      </div>

      <ProductModal product={active} onClose={() => setActive(null)} />
    </div>
  );
}
