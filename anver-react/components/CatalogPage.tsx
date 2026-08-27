"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { useCatalogItems } from "@/lib/useCatalog";
import { IMAGES, SATEEN_PRINT_ENABLED } from "@/lib/site";
import ProductCard from "./ProductCard";
import ProductModal from "./ProductModal";
import { useLang } from "@/context/LanguageContext";

// Панель категорий — точная копия t978 (rec1386247771) из site/ranforce.html.
const CATEGORY_GROUPS = [
  {
    labelKey: "nav.categories",
    items: [
      { labelKey: "nav.sets", href: "/sets" },
      { labelKey: "nav.bundles", href: "/bundles" },
      { labelKey: "nav.duvet", href: "/duvet-covers" },
      { labelKey: "nav.sheets", href: "/sheets" },
      { labelKey: "nav.pillowcases", href: "/pillowcases" },
    ],
  },
  {
    labelKey: "nav.fabrics",
    items: [
      // Оригинальные ссылки t978 вели на /sateen-premium, /sateen-luxe,
      // /sateen-stripes, /pure-cotton-ranforce — страниц нет (см. PROJECT.md §6).
      // Маппинг: sateen-premium→/sateen, sateen-stripes→/sateen-stripe,
      // pure-cotton-ranforce→/ranforce; Sateen Luxe убран (товаров нет в выгрузке).
      { labelKey: "nav.sateenPremium", href: "/sateen" },
      { labelKey: "nav.pureCottonRanforce", href: "/ranforce" },
      ...(SATEEN_PRINT_ENABLED ? [{ labelKey: "nav.sateenPrint", href: "/sateen-print" } as const] : []),
    ],
  },
];

const PAGE_CSS = `
.anv-catpanel { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:12px; }
.anv-catpanel__group { position:relative; }
.anv-catpanel__trigger { display:inline-flex; align-items:center; gap:7px; padding:8px 14px; font-family:var(--font); font-size:var(--step-small); font-weight:500; line-height:1.55; color:var(--color-text); border-radius:30px; transition:color 0.3s ease-in-out,background-color 0.2s ease-in-out; min-height:44px; }
.anv-catpanel__group:hover .anv-catpanel__trigger, .anv-catpanel__group:focus-within .anv-catpanel__trigger { color:var(--color-accent); background:var(--color-bg-soft); }
.anv-catpanel__arrow { width:0; height:0; border-left:4px solid var(--color-text); border-top:4px solid transparent; border-bottom:4px solid transparent; transition:border-left-color 0.3s ease-in-out; }
.anv-catpanel__group:hover .anv-catpanel__arrow, .anv-catpanel__group:focus-within .anv-catpanel__arrow { border-left-color:var(--color-accent); }
.anv-catpanel__sub { position:absolute; top:calc(100% + 6px); left:0; min-width:230px; background:var(--color-accent-light); border-radius:8px; box-shadow:0px 15px 30px -10px rgba(0,11,48,0.2); padding:10px; display:none; z-index:60; }
.anv-catpanel__group:hover .anv-catpanel__sub, .anv-catpanel__group:focus-within .anv-catpanel__sub { display:block; }
.anv-catpanel__sub a { display:flex; align-items:center; padding:8px 12px; border-radius:4px; font-family:var(--font); font-size:var(--step-small); font-weight:500; line-height:1.55; color:var(--color-text); white-space:nowrap; transition:color 0.3s ease-in-out,background-color 0.2s ease-in-out; min-height:44px; }
.anv-catpanel__sub a:hover { color:var(--color-accent); background:rgba(255,255,255,0.55); }
@media (max-width:640px){ .anv-catpanel__sub { position:static; min-width:0; } }

.anv-rating-line { display:flex; align-items:center; gap:8px; margin:0 0 var(--space-6); }
.anv-rating-line__stars { color:var(--color-stars); font-size:var(--step-small); font-weight:500; line-height:1.55; }
.anv-rating-line__text { color:var(--color-primary); font-size:var(--step-small); font-weight:500; line-height:1.55; }
`;

type CatalogPageProps = {
  titleKey: string;
  crumbKey: string;
  descrKey?: string;
  storepart?: number;
  category?: string;
  showRating?: boolean;
};

export default function CatalogPage({
  titleKey,
  crumbKey,
  descrKey,
  storepart,
  category,
  showRating = false,
}: CatalogPageProps) {
  const { t } = useLang();
  const [active, setActive] = useState<Product | null>(null);

  const items = useCatalogItems({ storepart, category });

  return (
    <section className="section" style={{ padding: "40px 0 60px" }}>
      <style>{PAGE_CSS}</style>
      <div className="container">
        {/* Панель категорий (t978) */}
        <div className="anv-catpanel" role="navigation" aria-label={t("nav.categories")}>
          {CATEGORY_GROUPS.map((group) => (
            <div className="anv-catpanel__group" key={group.labelKey}>
              <button type="button" className="anv-catpanel__trigger">
                {t(group.labelKey)}
                <span className="anv-catpanel__arrow" aria-hidden="true" />
              </button>
              <div className="anv-catpanel__sub">
                {group.items.map((item) => (
                  <Link key={item.href} href={item.href}>
                    {t(item.labelKey)}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Хлебные крошки (t758) */}
        <nav aria-label={t("nav.home")} className="anv-crumbs">
          <Link href="/">
            <img src={IMAGES.homeIcon} alt="" style={{ height: 12, width: "auto" }} />
            {t("nav.home")}
          </Link>
          <span className="anv-crumbs__divider" aria-hidden="true">
            /
          </span>
          <span className="anv-crumbs__current">{t(crumbKey)}</span>
        </nav>

        <h1 className="anv-page-title">{t(titleKey)}</h1>
        {descrKey ? <p className="anv-page-desc">{t(descrKey)}</p> : null}
        {showRating ? (
          <div className="anv-rating-line">
            <span className="anv-rating-line__stars">★★★★★</span>
            <span className="anv-rating-line__text">{t("home.rating")}</span>
          </div>
        ) : null}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: 20,
          }}
        >
          {items.map((product) => (
            <ProductCard key={product.uid} product={product} onQuickView={setActive} />
          ))}
        </div>
      </div>
      <ProductModal product={active} onClose={() => setActive(null)} />
    </section>
  );
}
