"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/products";
import ProductCard from "./ProductCard";
import ProductModal from "./ProductModal";
import { kitchenProducts } from "@/lib/kitchen";
import { apronProducts } from "@/lib/aprons";
import { IMAGES } from "@/lib/site";
import { useLang } from "@/context/LanguageContext";

const PAGE_CSS = `
.anv-section-title { font-family:var(--font-display); font-size:var(--step-h3); font-weight:500; line-height:1.4; color:var(--color-text); margin:var(--space-7) 0 var(--space-4); padding-bottom:8px; border-bottom:1px solid var(--color-border-warm); }
`;

export default function KitchenPage() {
  const { t } = useLang();
  const [active, setActive] = useState<Product | null>(null);

  return (
    <section className="section" style={{ padding: "40px 0 60px" }}>
      <style>{PAGE_CSS}</style>
      <div className="container">
        <nav aria-label={t("nav.home")} className="anv-crumbs">
          <Link href="/">
            <img src={IMAGES.homeIcon} alt="" style={{ height: 12, width: "auto" }} />
            {t("nav.home")}
          </Link>
          <span className="anv-crumbs__divider" aria-hidden="true">/</span>
          <span className="anv-crumbs__current">{t("nav.kitchen")}</span>
        </nav>

        <h1 className="anv-page-title">{t("page.kitchen")}</h1>
        <p className="anv-page-desc">{t("page.kitchenDescr")}</p>

        {/* --- Скатерти --- */}
        <h2 className="anv-section-title">{t("page.tablecloths")}</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: 20,
            marginBottom: 20,
          }}
        >
          {kitchenProducts.map((product) => (
            <ProductCard key={product.uid} product={product} onQuickView={setActive} />
          ))}
        </div>

        {/* --- Фартуки --- */}
        <h2 className="anv-section-title">{t("page.aprons")}</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: 20,
          }}
        >
          {apronProducts.map((product) => (
            <ProductCard key={product.uid} product={product} onQuickView={setActive} />
          ))}
        </div>
      </div>

      <ProductModal product={active} onClose={() => setActive(null)} />
    </section>
  );
}