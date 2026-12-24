"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice, useCart } from "@/context/CartContext";
import { useLang } from "@/context/LanguageContext";
import { useRd } from "@/lib/rd-i18n";
import { productRo, productMarkRo, colorNameRo } from "@/lib/product-ro";
import { colorHex } from "@/lib/colors";
import { colorsOf, colorPhotos, orderedPhotos } from "@/lib/gallery";
import { displayBedSizeLabel, BED_SIZE_BY_RU } from "@/lib/bed-sizes";
import { RANFORCE_STOREPART } from "@/lib/site";
import { IconBox, IconCheck, IconReturn } from "./rd/icons";
import { flyToCart } from "@/lib/fx";
import { pushRecent } from "@/lib/recent";

// Карточка товара редизайна 2026-12 (design/product.html) в окне поверх страницы.
// Стили — app/rd.css (.rd.rd-product и .pm-*).

type ProductModalProps = {
  product: Product | null;
  onClose: () => void;
  /** Расцветка, с которой открыть окно (карточка цвета в каталоге). */
  initialColor?: string;
};

export default function ProductModal({ product, onClose, initialColor }: ProductModalProps) {
  if (!product) return null;
  return <Inner key={`${product.uid}:${initialColor ?? ""}`} product={product} onClose={onClose} initialColor={initialColor} />;
}

function sentences(text: string): string[] {
  return text
    .split(/(?:\.\s+|\s*•\s*)/)
    .map((x) => x.trim().replace(/\.$/, ""))
    .filter(Boolean);
}

function Inner({ product, onClose, initialColor }: { product: Product; onClose: () => void; initialColor?: string }) {
  const { addItem } = useCart();
  const { t, lang } = useLang();
  const r = useRd().product;
  const foot = useRd().foot;

  const colors = colorsOf(product);
  const [color, setColor] = useState(initialColor && colors.includes(initialColor) ? initialColor : colors[0] ?? "");
  const sizes = product.sizeOptions ?? [];
  const isBed = BED_SIZE_BY_RU[sizes[0]?.label ?? ""] !== undefined;
  const [size, setSize] = useState(sizes[0]?.label ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [gi, setGi] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const price = sizes.find((s) => s.label === size)?.price ?? product.price;
  const old = product.priceold && product.priceold > price ? product.priceold : null;

  const ro = lang === "ro" ? productRo[product.uid] : undefined;
  const title = ro?.title ?? product.title;
  const text = ro?.text ?? product.text;
  const mark = product.mark ? (lang === "ro" ? productMarkRo[product.mark] ?? product.mark : product.mark) : null;
  const colorName = (c: string) => (lang === "ro" ? colorNameRo[c] ?? c : c);
  const fabric = product.fabric ? r.fabric[product.fabric] ?? product.fabric : null;
  const kitchen = product.category === "Кухня" || product.category === "Фартуки";
  const photos = orderedPhotos(product, color);
  const care = product.fabric
    ? product.storepart === RANFORCE_STOREPART
      ? r.careRanforce
      : r.careSateen
    : t("modal.careText");
  const bed = BED_SIZE_BY_RU[size];

  // Запомнить для ленты «Вы смотрели».
  useEffect(() => {
    pushRecent(Number(product.uid), initialColor && colors.includes(initialColor) ? initialColor : colors[0] ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [onClose]);

  const add = () => {
    flyToCart(document.querySelector(".pm .gal img"));
    addItem(product, color || undefined, qty, sizes.length ? size : undefined);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="rd rd-product pm-ov" onClick={onClose}>
      <div className="pm" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="pm-x" onClick={onClose} aria-label={r.close}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <section className="pdp">
          <div className="pm-media">
          <div
            className="gal"
            onScroll={(e) => {
              const el = e.currentTarget;
              const first = el.firstElementChild as HTMLElement | null;
              if (!first) return;
              setGi(Math.round(el.scrollLeft / (first.offsetWidth + 12)));
            }}
          >
            {photos.map((src, i) => (
              <img key={src} src={src} alt={color ? `${title}, ${colorName(color)}` : title} loading={i < 2 ? "eager" : "lazy"} />
            ))}
            {kitchen ? (
              <video src="/aprons/waterproof-demo.mp4" controls muted loop playsInline preload="metadata" aria-label={t("modal.waterproofVideo")} />
            ) : null}
          </div>
          {photos.length > 1 ? (
            <div className="pm-dots" aria-hidden="true">
              {photos.map((src, i) => (
                <span key={src} className={i === gi ? "on" : undefined} />
              ))}
            </div>
          ) : null}
          </div>

          <div className="panel">
            {mark ? <span className="pm-mark">{mark}</span> : null}
            <h1>{title}</h1>
            {fabric ? <p className="fab">{/хлоп/i.test(product.fabric) ? r.cotton : `${fabric}, ${r.cotton}`}</p> : null}
            <p className="pr">
              {formatPrice(price, lang)}
              {old ? <s>{formatPrice(old, lang)}</s> : null}
            </p>

            {colors.length > 0 ? (
              <div className="opt">
                <div className="opt-h">
                  {`${r.colorLabel}: ${colorName(color)}`}
                  {colors.length > 1 ? <span>{r.colorsN(colors.length)}</span> : null}
                </div>
                <div className="sws">
                  {colors.map((c) => {
                    const hex = colorHex(c);
                    const thumb = colorPhotos(product, c)[0];
                    const bg = hex ?? (thumb ? `url("${thumb}") center/cover` : "var(--surface)");
                    return (
                      <button
                        key={c}
                        type="button"
                        className="sw"
                        aria-pressed={c === color}
                        aria-label={colorName(c)}
                        title={colorName(c)}
                        style={{ ["--c" as string]: bg }}
                        onClick={() => {
                          setColor(c);
                          setGi(0);
                          document.querySelector(".pm .gal")?.scrollTo({ left: 0 });
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            ) : null}

            {sizes.length > 0 ? (
              <div className="opt">
                <div className="opt-h">
                  {r.size}
                  {isBed ? (
                    <Link href="/#sizes" onClick={onClose}>
                      {r.sizeTable}
                    </Link>
                  ) : null}
                </div>
                <div className="sizes3">
                  {sizes.map((s) => {
                    const b = BED_SIZE_BY_RU[s.label];
                    const dim = b
                      ? product.category === "Простынь"
                        ? b.sheet
                        : product.category === "Наволочки"
                          ? "50×70"
                          : b.duvet
                      : null;
                    return (
                      <button key={s.label} type="button" className="size" aria-pressed={s.label === size} onClick={() => setSize(s.label)}>
                        <b>{displayBedSizeLabel(s.label, lang)}</b>
                        <span>{formatPrice(s.price, lang)}</span>
                        {dim ? <small>{dim}</small> : null}
                      </button>
                    );
                  })}
                </div>
                {product.category === "Комплект" && bed ? (
                  <div className="inset">
                    <b>{r.inSet}</b>
                    {r.inSetText(bed.duvet, bed.sheet)}
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="buy">
              <div className="qty">
                <button type="button" aria-label={r.less} onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  −
                </button>
                <span aria-live="polite">{qty}</span>
                <button type="button" aria-label={r.more} onClick={() => setQty((q) => Math.min(20, q + 1))}>
                  +
                </button>
              </div>
              <button className={`btn btn-primary${added ? " is-added" : ""}`} type="button" onClick={add}>
                {added ? (
                  <>
                    <IconCheck /> {r.added}
                  </>
                ) : (
                  `${r.add}, ${formatPrice(price * qty, lang)}`
                )}
              </button>
            </div>

            <div className="perks">
              <div>
                <IconBox />
                {r.perkShip}
              </div>
              <div>
                <IconReturn />
                {r.perkReturn}
              </div>
            </div>

            <div className="acc">
              <details className="qa" open>
                <summary>{r.about}</summary>
                <div>
                  {text ? <p dangerouslySetInnerHTML={{ __html: text }} /> : null}
                  {colors.length > 1 ? <p>{r.shade}</p> : null}
                </div>
              </details>
              <details className="qa">
                <summary>{r.care}</summary>
                <div>
                  <ul>
                    {sentences(care).map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              </details>
              <details className="qa">
                <summary>{r.delivery}</summary>
                <div>
                  <p>{r.deliveryText}</p>
                  <p>
                    {r.perkReturn}.{" "}
                    <Link href="/contacts#returns" onClick={onClose}>
                      {foot.returns}
                    </Link>
                  </p>
                </div>
              </details>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
