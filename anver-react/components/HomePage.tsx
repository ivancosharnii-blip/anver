"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { useCatalogItems } from "@/lib/useCatalog";
import { reviews } from "@/lib/reviews";
import { colorHex } from "@/lib/colors";
import { productRo, colorNameRo } from "@/lib/product-ro";
import { CONTACTS, RANFORCE_STOREPART, SATEEN_STOREPART, SATEEN_PRINT_STOREPART, SATEEN_PRINT_ENABLED } from "@/lib/site";
import { useLang } from "@/context/LanguageContext";
import { useRd } from "@/lib/rd-i18n";
import ProductModal from "./ProductModal";
import Consult from "./rd/Consult";
import Marquee from "./rd/Marquee";
import Recent from "./rd/Recent";
import { colorPhotos } from "@/lib/gallery";
import { IconArrow, IconBag, IconBox, IconLeaf, IconNeedle, IconReturn } from "./rd/icons";

// Главная редизайна 2026-12 (design/home.html). Стили — app/rd.css.

const SB = "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/";
const CATEGORY_ORDER = ["Комплект", "Пододеяльник", "Простынь", "Наволочки"];

function pickFour(items: Product[]): Product[] {
  return CATEGORY_ORDER.map((c) => items.find((p) => p.category === c && !/кант/i.test(p.title))).filter(
    (p): p is Product => Boolean(p),
  );
}

function colorsOf(p: Product): string[] {
  const o = p.json_options.find((x) => x.title.toLowerCase().includes("цвет")) ?? p.json_options[0];
  return o?.values ?? [];
}

export default function HomePage() {
  const { lang } = useLang();
  const r = useRd();
  const h = r.home;
  const [active, setActive] = useState<{ p: Product; color: string } | null>(null);
  const all = useCatalogItems({});

  const fabrics = [
    { sp: RANFORCE_STOREPART, name: lang === "ro" ? "Ranforce" : "Ранфорс", href: "/ranforce", descr: h.ranforceDescr, from: 850, img: `${SB}stor3364-3931-4337-a366-356339616633/67079725.jpg` },
    { sp: SATEEN_STOREPART, name: lang === "ro" ? "Satin" : "Сатин", href: "/sateen", descr: h.sateenDescr, from: 1100, img: `${SB}stor6436-6634-4636-b733-303131613166/68042864.jpg` },
    ...(SATEEN_PRINT_ENABLED
      ? [{ sp: SATEEN_PRINT_STOREPART, name: lang === "ro" ? "Satin imprimat" : "Сатин с принтом", href: "/sateen-print", descr: h.printDescr, from: 1100, img: "/photos/7812.webp" }]
      : []),
  ];

  const sizes = [
    [r.common.single, "150×225", "150×240"],
    [r.common.double, "180×225", "200×240"],
    [r.common.euro, "200×225", "260×240"],
  ];

  return (
    <div className="rd rd-page">
      <section className="hero">
        <div className="wrap">
          <div className="hero-txt">
            <h1>{h.heroTitle}</h1>
            <p className="hero-lead">{h.heroLead}</p>
            <div className="hero-cta">
              <a className="btn btn-primary" href="#fabrics">
                {h.heroBtn}
              </a>
              <a className="btn btn-link" href="#sizes">
                {r.common.sizesTable}
              </a>
            </div>
            <p className="hero-trust">{h.heroTrust}</p>
          </div>
          <div className="hero-photo">
            <img src="/photos/7922.webp" alt={h.heroAlt} fetchPriority="high" />
          </div>
        </div>
      </section>

      <Marquee />

      <section className="sec" id="fabrics">
        <div className="wrap">
          <div className="sec-head">
            <h2>{h.fabricsTitle}</h2>
            <p>{h.fabricsLead}</p>
          </div>
          <div className="fabrics">
            {fabrics.map((f) => (
              <Link className="fcard" href={f.href} key={f.href}>
                <img src={f.img} alt={f.name} loading="lazy" />
                <div className="blur">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="info">
                  <h3>{f.name}</h3>
                  <p>{f.descr}</p>
                  <div className="more">
                    <span>
                      {h.setFrom} {f.from} {r.common.lei}
                    </span>
                    <span>
                      {r.common.see} <IconArrow />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="catalog" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <FabricPager
            title={h.catalogTitle}
            label={h.fabricTabs}
            tabs={fabrics.map((f) => ({ id: f.sp, name: f.name, items: pickFour(all.filter((p) => p.storepart === f.sp)) }))}
            start={SATEEN_STOREPART}
            onOpen={(p, color) => setActive({ p, color })}
          />
        </div>
      </section>

      <section className="sec" id="new" style={{ paddingTop: 0 }}>
        <div className="wrap new">
          <div className="new-photos">
            <img src="/photos/7788.webp" alt={h.newSalvie} loading="lazy" />
            <img src="/photos/7849.webp" alt={h.newCrem} loading="lazy" />
          </div>
          <div>
            <h2>{h.newTitle}</h2>
            <p>{h.newText}</p>
            <div className="colors">
              <span>
                <i style={{ background: "#5F7059" }} />
                {h.newSalvie}
              </span>
              <span>
                <i style={{ background: "#EDE5D3" }} />
                {h.newCrem}
              </span>
            </div>
            <Link className="btn btn-primary" href="/sateen">
              {h.newBtn}
            </Link>
          </div>
        </div>
      </section>

      <section className="sec why">
        <div className="wrap">
          <div className="why-grid">
            <div className="why-item">
              <IconLeaf />
              <h3>{h.whyCotton}</h3>
              <p>{h.whyCottonSub}</p>
            </div>
            <div className="why-item">
              <IconNeedle />
              <h3>{h.whyHand}</h3>
              <p>{h.whyHandSub}</p>
            </div>
            <div className="why-item">
              <IconBox />
              <h3>{h.whyShip}</h3>
              <p>{h.whyShipSub}</p>
            </div>
            <div className="why-item">
              <IconReturn />
              <h3>{h.whyReturn}</h3>
              <p>{h.whyReturnSub}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="about">
        <div className="wrap about">
          <div>
            <h2>{h.aboutTitle}</h2>
            <p>{h.about1}</p>
            <p>{h.about2}</p>
            <p className="sign">{h.aboutSign}</p>
          </div>
          <div className="about-photos">
            <img src="/photos/7929.webp" alt="" loading="lazy" />
            <img src="/photos/7924.webp" alt="" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="sec" id="reviews">
        <div className="wrap">
          <div className="sec-head">
            <h2>{h.reviewsTitle}</h2>
            <p>{h.reviewsLead}</p>
          </div>
          <div className="reviews">
            {reviews.map((rv) => {
              const name = lang === "ro" ? rv.nameRo ?? rv.name : rv.name;
              return (
                <figure className="rev" key={rv.id}>
                  <img src={rv.image} alt={lang === "ro" ? rv.altRo : rv.altRu} loading="lazy" />
                  <figcaption>
                    <q>{lang === "ro" ? rv.textRo : rv.textRu}</q>
                    {name ? <b>{name}</b> : null}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="gift">
            <img src="/photos/7893.webp" alt={h.giftTitle} loading="lazy" />
            <div className="gift-txt">
              <h2>{h.giftTitle}</h2>
              <p>{h.giftText}</p>
              <a className="btn btn-primary" href="#catalog">
                {h.giftBtn}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="sizes" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <h2>{h.sizesTitle}</h2>
            <p>{h.sizesLead}</p>
          </div>
          <table className="sizes">
            <thead>
              <tr>
                <th>{r.common.set}</th>
                <th>{r.common.duvet}</th>
                <th>{r.common.sheet}</th>
                <th>{r.common.pillows}</th>
              </tr>
            </thead>
            <tbody>
              {sizes.map(([n, d, s]) => (
                <tr key={n}>
                  <td>{n}</td>
                  <td data-l={r.common.duvet}>{d} {lang === "ro" ? "cm" : "см"}</td>
                  <td data-l={r.common.sheet}>{s} {lang === "ro" ? "cm" : "см"}</td>
                  <td data-l={r.common.pillows}>{r.common.pcs2}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="sizes-note">{h.sizesNote}</p>
        </div>
      </section>

      <section className="sec" id="faq" style={{ paddingTop: 0 }}>
        <div className="wrap faq">
          <div className="faq-side">
            <h2>{h.faqTitle}</h2>
            <p>
              {h.faqLead} <a href={CONTACTS.phoneLink}>{CONTACTS.phoneDisplay}</a>.
            </p>
          </div>
          <div>
            {h.faq.map((f, i) => (
              <details className="qa" key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <div>
                  {f.a.map((x) => (
                    <p key={x}>{x}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Recent />

      <section className="sec" id="contacts" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Consult />
        </div>
      </section>

      <ProductModal product={active?.p ?? null} initialColor={active?.color} onClose={() => setActive(null)} />
    </div>
  );
}

/** Карточка товара на главной: точки цветов под курсором меняют фото, клик открывает выбранный цвет. */
function PCard({ p, onOpen }: { p: Product; onOpen: (color: string) => void }) {
  const { lang } = useLang();
  const r = useRd();
  const cs = colorsOf(p);
  const [color, setColor] = useState(cs[0] ?? "");
  const ro = lang === "ro" ? productRo[p.uid] : undefined;
  const title = ro?.title ?? p.title;
  const g = color ? colorPhotos(p, color) : p.gallery;
  const img = g[0] ?? p.gallery[0];
  const shown = cs.slice(0, 5);
  return (
    <div
      className="pcard"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(color)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(color);
        }
      }}
      style={{ cursor: "pointer" }}
    >
      <img key={img} className="pcard-img" src={img} alt={color ? `${title}, ${lang === "ro" ? colorNameRo[color] ?? color : color}` : title} loading="lazy" />
      <div className="blur">
        <span />
        <span />
        <span />
        <span />
      </div>
      <span className="add" aria-hidden="true">
        <IconBag />
      </span>
      <div className="info">
        <span className="name">{title}</span>
        <div className="row">
          <span className="price">
            {p.price} {r.common.lei}
            {p.priceold ? (
              <s>
                {p.priceold} {r.common.lei}
              </s>
            ) : null}
          </span>
          <span className="swatches">
            {shown.map((c) => (
              <i
                key={c}
                className={c === color ? "on" : undefined}
                title={lang === "ro" ? colorNameRo[c] ?? c : c}
                style={{ background: colorHex(c) ?? "#ccc" }}
                onMouseEnter={() => setColor(c)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (c === color) onOpen(c);
                  else setColor(c);
                }}
              />
            ))}
            {cs.length > shown.length ? <em>+{cs.length - shown.length}</em> : null}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Переключатель тканей как на iPhone: подсветка едет за свайпом, товары листаются страницами.
 * Клик по вкладке плавно прокручивает к нужной странице.
 */
/** Шаг страницы листалки: ширина плюс промежуток (column-gap в .pager). */
const step = (el: HTMLElement) => Math.max(1, el.clientWidth + (parseFloat(getComputedStyle(el).columnGap) || 0));

function FabricPager({
  title,
  label,
  tabs,
  start,
  onOpen,
}: {
  title: string;
  label: string;
  tabs: { id: number; name: string; items: Product[] }[];
  start: number;
  onOpen: (p: Product, color: string) => void;
}) {
  const startIdx = Math.max(0, tabs.findIndex((t) => t.id === start));
  const [idx, setIdx] = useState(startIdx);
  const pager = useRef<HTMLDivElement>(null);
  const seg = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);

  // Подсветка: положение и ширина между соседними вкладками по доле прокрутки.
  const place = useCallback((pos: number) => {
    const btns = seg.current ? Array.from(seg.current.querySelectorAll<HTMLButtonElement>("[role=tab]")) : [];
    if (!btns.length || !thumb.current) return;
    const i = Math.max(0, Math.min(btns.length - 1, Math.floor(pos)));
    const j = Math.min(btns.length - 1, i + 1);
    const t = Math.max(0, Math.min(1, pos - i));
    const x = btns[i].offsetLeft + (btns[j].offsetLeft - btns[i].offsetLeft) * t;
    const w = btns[i].offsetWidth + (btns[j].offsetWidth - btns[i].offsetWidth) * t;
    thumb.current.style.transform = `translateX(${x}px)`;
    thumb.current.style.width = `${w}px`;
  }, []);

  useEffect(() => {
    const el = pager.current;
    if (!el) return;
    el.scrollLeft = startIdx * step(el);
    place(startIdx);
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const pos = el.scrollLeft / step(el);
        place(pos);
        setIdx(Math.round(pos));
      });
    };
    const onResize = () => {
      const i = Math.round(el.scrollLeft / step(el));
      place(i);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => place(el.scrollLeft / step(el)));
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, tabs.length]);

  const go = (i: number) => {
    const el = pager.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * step(el), behavior: smooth ? "smooth" : "auto" });
  };

  // Перетаскивание плашки мышкой или пальцем: плашка едет за указателем, товары листаются следом.
  const drag = useRef<{ id: number; x0: number; grab: number; moved: boolean; pos: number } | null>(null);
  const centers = () =>
    seg.current
      ? Array.from(seg.current.querySelectorAll<HTMLButtonElement>("[role=tab]")).map((b) => b.offsetLeft + b.offsetWidth / 2)
      : [];
  const posAt = (cx: number) => {
    const c = centers();
    if (c.length < 2 || cx <= c[0]) return 0;
    for (let k = 0; k < c.length - 1; k++) if (cx <= c[k + 1]) return k + (cx - c[k]) / (c[k + 1] - c[k]);
    return c.length - 1;
  };
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[role=tab]");
    if (!btn || btn.getAttribute("aria-selected") !== "true" || !seg.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const left = seg.current.getBoundingClientRect().left;
    drag.current = { id: e.pointerId, x0: e.clientX, grab: e.clientX - left - (btn.offsetLeft + btn.offsetWidth / 2), moved: false, pos: idx };
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = pager.current;
    if (!d || d.id !== e.pointerId || !seg.current || !el) return;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x0) < 4) return;
      d.moved = true;
      seg.current.setPointerCapture(e.pointerId);
      seg.current.classList.add("is-drag");
      el.style.scrollSnapType = "none";
    }
    const cx = e.clientX - seg.current.getBoundingClientRect().left - d.grab;
    d.pos = posAt(cx);
    el.scrollLeft = d.pos * step(el);
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = pager.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved || !el) return;
    seg.current?.classList.remove("is-drag");
    const done = () => {
      el.style.scrollSnapType = "";
      el.removeEventListener("scrollend", done);
    };
    el.addEventListener("scrollend", done);
    setTimeout(done, 700);
    go(Math.round(d.pos));
    // Клик после перетаскивания не должен переключать вкладку под указателем.
    const stop = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); };
    seg.current?.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => seg.current?.removeEventListener("click", stop, { capture: true }), 300);
  };

  return (
    <>
      <div className="sec-head">
        <h2>{title}</h2>
        <div
          className="tabs seg"
          role="tablist"
          aria-label={label}
          ref={seg}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            e.preventDefault();
            const n = (idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
            go(n);
            seg.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[n]?.focus();
          }}
        >
          <span className="seg-thumb" ref={thumb} aria-hidden="true" />
          {tabs.map((t, i) => (
            <button
              key={t.id}
              id={`fab-tab-${t.id}`}
              className="tab"
              role="tab"
              type="button"
              aria-selected={idx === i}
              aria-controls={`fab-page-${t.id}`}
              tabIndex={idx === i ? 0 : -1}
              onClick={() => go(i)}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>
      <div className="pager" ref={pager}>
        {tabs.map((t, i) => (
          <div key={t.id} id={`fab-page-${t.id}`} className="products" role="tabpanel" aria-labelledby={`fab-tab-${t.id}`} inert={idx !== i}>
            {t.items.map((p) => (
              <PCard key={p.uid} p={p} onOpen={(color) => onOpen(p, color)} />
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
