"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/products";
import { useCatalogItems } from "@/lib/useCatalog";
import { readRecent, RECENT_EVENT, type RecentEntry } from "@/lib/recent";
import { colorPhotos, pickIdx } from "@/lib/gallery";
import { useLang } from "@/context/LanguageContext";
import { useRd } from "@/lib/rd-i18n";
import { productRo, colorNameRo } from "@/lib/product-ro";
import ProductModal from "../ProductModal";

// Лента «Вы смотрели»: появляется, когда человек открыл хотя бы два товара.

export default function Recent() {
  const all = useCatalogItems({});
  const { lang } = useLang();
  const r = useRd();
  const [list, setList] = useState<RecentEntry[]>([]);
  const [active, setActive] = useState<{ p: Product; color: string } | null>(null);

  useEffect(() => {
    const on = () => setList(readRecent());
    on();
    window.addEventListener(RECENT_EVENT, on);
    return () => window.removeEventListener(RECENT_EVENT, on);
  }, []);

  const items = list
    .map((e) => ({ e, p: all.find((x) => Number(x.uid) === e.uid) }))
    .filter((x): x is { e: RecentEntry; p: Product } => !!x.p);
  if (items.length < 2) return null;

  return (
    <section className="recent wrap" aria-label={r.common.recent}>
      <h2>{r.common.recent}</h2>
      <div className="recent-row">
        {items.map(({ e, p }) => {
          const g = e.color ? colorPhotos(p, e.color) : p.gallery;
          const img = g[e.color ? pickIdx(p, e.color)[0] : 0] ?? g[0] ?? p.gallery[0];
          const base = lang === "ro" ? productRo[p.uid]?.title ?? p.title : p.title;
          const cn = e.color ? (lang === "ro" ? colorNameRo[e.color] ?? e.color : e.color) : "";
          return (
            <button key={`${e.uid}:${e.color}`} type="button" className="recent-card" onClick={() => setActive({ p, color: e.color })}>
              <img src={img} alt="" loading="lazy" />
              <b>{base}</b>
              <small>{cn ? `${cn}, ` : ""}{r.common.from} {p.price} {r.common.lei}</small>
            </button>
          );
        })}
      </div>
      <ProductModal product={active?.p ?? null} initialColor={active?.color} onClose={() => setActive(null)} />
    </section>
  );
}
