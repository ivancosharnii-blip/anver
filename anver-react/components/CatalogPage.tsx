"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { useCatalogItems } from "@/lib/useCatalog";
import { colorHex } from "@/lib/colors";
import { productRo, colorNameRo } from "@/lib/product-ro";
import { RANFORCE_STOREPART, SATEEN_STOREPART, SATEEN_PRINT_STOREPART, SATEEN_PRINT_ENABLED } from "@/lib/site";
import { useLang } from "@/context/LanguageContext";
import { useRd } from "@/lib/rd-i18n";
import ProductModal from "./ProductModal";
import Consult from "./rd/Consult";
import { IconBag, IconCheck } from "./rd/icons";

// Каталог редизайна 2026-12 (design/catalog.html): каждая расцветка — своя карточка.
// Стили — app/rd.css (.rd.rd-catalog).

const SB = "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/";
const CATS = ["Комплект", "Пододеяльник", "Простынь", "Наволочки"] as const;

// Порядок фото в галерее комплекта: 0 стопка, 1 спальня. У Powder (сатин) спальня на 5, стопка на 1.
const PICK: Record<string, [number, number]> = { "565706235402:Powder": [5, 1] };

type Card = { key: string; product: Product; color: string; title: string; main: string; alt: string; isNew: boolean };

function colorsOf(p: Product): string[] {
  const o = p.json_options.find((x) => x.title.toLowerCase().includes("цвет")) ?? p.json_options[0];
  return o?.values ?? [];
}

function toCards(list: Product[], lang: "ru" | "ro", setWord: string): Card[] {
  const out: Card[] = [];
  for (const p of list) {
    const cs = colorsOf(p);
    const per = cs.length ? Math.max(1, Math.floor(p.gallery.length / cs.length)) : p.gallery.length;
    const isNew = /кант/i.test(p.title);
    const full = lang === "ro" ? productRo[p.uid]?.title ?? p.title : p.title;
    // «Комплект постельного белья» в карточке — просто «Комплект»: цвет и так в названии.
    const base = p.category === "Комплект" && !isNew ? setWord : full;
    const list2 = cs.length ? cs : [""];
    list2.forEach((c, i) => {
      const g = p.gallery.slice(i * per, (i + 1) * per);
      const [a, b] = PICK[`${p.uid}:${c}`] ?? (p.category === "Комплект" && per >= 7 ? [1, 0] : [0, 1]);
      const cn = lang === "ro" ? colorNameRo[c] ?? c : c;
      out.push({
        key: `${p.uid}:${c}`,
        product: p,
        color: c,
        title: c ? `${base}, ${cn}` : base,
        main: g[a] ?? g[0] ?? p.gallery[0],
        alt: g[b] ?? g[0] ?? p.gallery[0],
        isNew,
      });
    });
  }
  // Новинки первыми
  return out.sort((x, y) => Number(y.isNew) - Number(x.isNew));
}

type CatalogPageProps = {
  titleKey: string;
  crumbKey: string;
  descrKey?: string;
  storepart?: number;
  category?: string;
  showRating?: boolean;
};

export default function CatalogPage({ titleKey, crumbKey, descrKey, storepart, category }: CatalogPageProps) {
  const { t, lang } = useLang();
  const r = useRd();
  const c = r.catalog;
  const all = useCatalogItems({});
  const [active, setActive] = useState<{ p: Product; color: string } | null>(null);
  const [color, setColor] = useState<string>("");

  const isFabric = storepart !== undefined;
  const scope = useMemo(
    () => all.filter((p) => (isFabric ? p.storepart === storepart : p.category === category)),
    [all, isFabric, storepart, category],
  );

  // Чипы: на странице ткани — виды изделий, на странице вида — ткани.
  const fabricName = (sp: number) =>
    sp === RANFORCE_STOREPART ? t("nav.ranforce") : sp === SATEEN_STOREPART ? t("nav.sateen") : t("nav.sateenPrint");
  const chips = isFabric
    ? CATS.map((k) => ({
        id: k,
        label: k === "Комплект" ? c.sets : k === "Пододеяльник" ? c.duvets : k === "Простынь" ? c.sheets : c.pillows,
        match: (p: Product) => p.category === k,
      }))
    : [RANFORCE_STOREPART, SATEEN_STOREPART, ...(SATEEN_PRINT_ENABLED ? [SATEEN_PRINT_STOREPART] : [])].map((sp) => ({
        id: String(sp),
        label: fabricName(sp),
        match: (p: Product) => p.storepart === sp,
      }));
  const withCounts = chips
    .map((ch) => ({ ...ch, n: scope.filter(ch.match).reduce((s, p) => s + Math.max(1, colorsOf(p).length), 0) }))
    .filter((ch) => ch.n > 0);
  const [chip, setChip] = useState<string>("");
  const curChip = withCounts.find((x) => x.id === chip) ?? (isFabric ? withCounts[0] : undefined);

  const shown = scope.filter((p) => (curChip ? curChip.match(p) : true));
  let cards = toCards(shown, lang, r.common.set);
  const palette = Array.from(new Set(shown.flatMap(colorsOf)));
  if (color) cards = cards.filter((x) => x.color === color);

  const lead = isFabric
    ? storepart === RANFORCE_STOREPART
      ? c.lead.ranforce
      : storepart === SATEEN_STOREPART
        ? c.lead.sateen
        : c.lead.print
    : descrKey
      ? t(descrKey)
      : "";
  const photo =
    storepart === SATEEN_STOREPART
      ? "/photos/7839.webp"
      : storepart === RANFORCE_STOREPART
        ? `${SB}stor3364-3931-4337-a366-356339616633/67079725.jpg`
        : storepart === SATEEN_PRINT_STOREPART
          ? "/photos/7812.webp"
          : "/photos/7922.webp";
  const otherFabrics = [
    { sp: RANFORCE_STOREPART, href: "/ranforce" },
    { sp: SATEEN_STOREPART, href: "/sateen" },
    ...(SATEEN_PRINT_ENABLED ? [{ sp: SATEEN_PRINT_STOREPART, href: "/sateen-print" }] : []),
  ].filter((f) => f.sp !== storepart);

  // Блок «Сатин или ранфорс?» — только на этих двух страницах.
  const showVs = storepart === RANFORCE_STOREPART || storepart === SATEEN_STOREPART;
  const ranSet = all.find((p) => p.storepart === RANFORCE_STOREPART && p.category === "Комплект");
  const satSet = all.find((p) => p.storepart === SATEEN_STOREPART && p.category === "Комплект" && !/кант/i.test(p.title));
  const ranPhoto = (() => {
    if (!ranSet) return "";
    const cs = colorsOf(ranSet);
    const per = Math.floor(ranSet.gallery.length / Math.max(1, cs.length));
    const i = Math.max(0, cs.indexOf("Olive"));
    return ranSet.gallery[i * per + 1] ?? ranSet.gallery[0];
  })();

  const sizeTile = (
    <div className="size-tile" key="size-tile">
      <div>
        <h3>{c.sizeTitle}</h3>
        <p>{c.sizeText}</p>
        <Link className="btn-link btn" href="/#sizes">
          {c.sizeLink}
        </Link>
      </div>
      <table>
        <tbody>
          <tr>
            <th />
            <th>{r.common.duvet}</th>
            <th>{r.common.sheet}</th>
          </tr>
          <tr>
            <td>{r.common.single}</td>
            <td>150×225</td>
            <td>150×240</td>
          </tr>
          <tr>
            <td>{r.common.double}</td>
            <td>180×225</td>
            <td>200×240</td>
          </tr>
          <tr>
            <td>{r.common.euro}</td>
            <td>200×225</td>
            <td>260×240</td>
          </tr>
        </tbody>
      </table>
    </div>
  );

  const cardEls = cards.map((x) => (
    <div
      key={x.key}
      className="ccard"
      role="button"
      tabIndex={0}
      style={{ cursor: "pointer" }}
      onClick={() => setActive({ p: x.product, color: x.color })}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setActive({ p: x.product, color: x.color });
        }
      }}
    >
      <img src={x.main} alt={x.title} loading="lazy" />
      <img className="alt" src={x.alt} alt="" loading="lazy" />
      {x.isNew ? <span className="badge">{r.common.new}</span> : null}
      <span className="add" aria-hidden="true">
        <IconBag />
      </span>
      <span className="info">
        <span className="name">{x.title}</span>
        <span className="price">
          {r.common.from} {x.product.price} {r.common.lei}
          {x.product.priceold ? (
            <s>
              {x.product.priceold} {r.common.lei}
            </s>
          ) : null}
        </span>
      </span>
    </div>
  ));
  // Плитка размеров встаёт после 8 карточек и занимает 3 колонки — ряды остаются полными.
  const gridEls = cardEls.length > 8 ? [...cardEls.slice(0, 8), sizeTile, ...cardEls.slice(8)] : [...cardEls];

  return (
    <div className="rd rd-page rd-catalog">
      <div className="wrap">
        <nav className="crumbs" aria-label={r.common.home}>
          <Link href="/">{r.common.home}</Link>
          <span aria-hidden="true">/</span>
          <span>{r.common.bedding}</span>
          <span aria-hidden="true">/</span>
          <span style={{ color: "var(--text)" }}>{t(crumbKey)}</span>
        </nav>
        <section className="cat-head">
          <div className="cat-txt">
            <h1>{t(titleKey)}</h1>
            {lead ? <p className="cat-lead">{lead}</p> : null}
            <ul className="cat-facts">
              {c.facts.map((f) => (
                <li key={f}>
                  <IconCheck />
                  {f}
                </li>
              ))}
              {palette.length > 0 ? (
                <li>
                  <IconCheck />
                  {c.colorsFact(Array.from(new Set(scope.flatMap(colorsOf))).length)}
                </li>
              ) : null}
            </ul>
            {isFabric ? (
              <p className="other">
                {c.other}:{" "}
                {otherFabrics.map((f, i) => (
                  <span key={f.href}>
                    {i > 0 ? ", " : ""}
                    <Link href={f.href}>{fabricName(f.sp)}</Link>
                  </span>
                ))}
              </p>
            ) : null}
          </div>
          <div className="cat-photo">
            <img src={photo} alt={t(titleKey)} />
          </div>
        </section>
      </div>

      <div className="bar">
        <div className="wrap">
          <div className="chips">
            {!isFabric ? (
              <button className="chip" type="button" aria-pressed={!curChip} onClick={() => setChip("")}>
                {c.all}
              </button>
            ) : null}
            {withCounts.map((ch) => (
              <button
                key={ch.id}
                className="chip"
                type="button"
                aria-pressed={curChip?.id === ch.id}
                onClick={() => {
                  setChip(ch.id);
                  setColor("");
                }}
              >
                {ch.label} <small>{ch.n}</small>
              </button>
            ))}
          </div>
          {isFabric && palette.length > 1 ? (
            <div className="swatch-row">
              <span>{c.color}</span>
              {palette.map((p) => (
                <button
                  key={p}
                  type="button"
                  className="sw"
                  aria-pressed={color === p}
                  aria-label={lang === "ro" ? colorNameRo[p] ?? p : p}
                  title={lang === "ro" ? colorNameRo[p] ?? p : p}
                  style={{ ["--c" as string]: colorHex(p) ?? "#ccc" }}
                  onClick={() => setColor(color === p ? "" : p)}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="wrap">
        <section className="grid" aria-label={t(titleKey)}>
          {gridEls.length ? gridEls : <p style={{ gridColumn: "1/-1", color: "var(--muted)" }}>{c.empty}</p>}
        </section>

        {showVs ? (
          <section style={{ paddingBottom: 96 }}>
            <div className="sec-head">
              <h2 style={{ fontSize: "clamp(32px,3.2vw,46px)", lineHeight: 1.08 }}>{c.vsTitle}</h2>
              <p style={{ color: "var(--muted)", maxWidth: "44ch" }}>{c.vsLead}</p>
            </div>
            <div className="vs">
              {[
                { sp: SATEEN_STOREPART, name: t("nav.sateen"), img: "/photos/7845.webp", list: c.vsSateen, price: satSet?.price, href: "/sateen", see: c.seeSateen },
                { sp: RANFORCE_STOREPART, name: t("nav.ranforce"), img: ranPhoto, list: c.vsRanforce, price: ranSet?.price, href: "/ranforce", see: c.seeRanforce },
              ].map((f) => {
                const cur = f.sp === storepart;
                return (
                  <div className={`vs-card${cur ? " cur" : ""}`} key={f.sp}>
                    {f.img ? <img src={f.img} alt={f.name} loading="lazy" /> : <div />}
                    <div className="vs-body">
                      <h3>{f.name}</h3>
                      <span className="tag">
                        {cur ? `${c.vsHere}, ` : ""}
                        {r.home.setFrom.toLowerCase()} {f.price} {r.common.lei}
                      </span>
                      <ul>
                        {f.list.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                      {!cur ? (
                        <Link className="btn btn-link" href={f.href}>
                          {f.see}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Consult />
        </div>
      </section>

      <ProductModal product={active?.p ?? null} initialColor={active?.color} onClose={() => setActive(null)} />
    </div>
  );
}
