"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ADDED_EVENT, type AddedDetail, useCart } from "@/context/CartContext";
import { useLang } from "@/context/LanguageContext";
import { useRd } from "@/lib/rd-i18n";
import { productRo, colorNameRo } from "@/lib/product-ro";
import { displayBedSizeLabel } from "@/lib/bed-sizes";
import { IconCheck } from "./icons";

// Всплывашка «Добавлено в корзину» с кнопкой оформления. Слушает событие из CartContext.addItem.

const SHOW_MS = 4500;

export default function AddedToast() {
  const { lang } = useLang();
  const c = useRd().common;
  const cart = useCart();
  const [item, setItem] = useState<(AddedDetail & { n: number }) | null>(null);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const paused = useRef(false);

  const hide = () => {
    setLeaving(true);
    setTimeout(() => {
      setItem(null);
      setLeaving(false);
    }, 200);
  };
  const arm = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => !paused.current && hide(), SHOW_MS);
  };

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<AddedDetail>).detail;
      setLeaving(false);
      setItem((prev) => ({ ...d, n: (prev?.n ?? 0) + 1 }));
      arm();
    };
    window.addEventListener(ADDED_EVENT, on);
    return () => {
      window.removeEventListener(ADDED_EVENT, on);
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!item) return null;
  const title = lang === "ro" ? productRo[item.uid]?.title ?? item.title : item.title;
  const sub = [item.color ? (lang === "ro" ? colorNameRo[item.color] ?? item.color : item.color) : null, item.size ? displayBedSizeLabel(item.size, lang) : null]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      key={item.n}
      className={`rd toast${leaving ? " is-out" : ""}`}
      role="status"
      aria-live="polite"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => {
        paused.current = false;
        arm();
      }}
      onFocus={() => (paused.current = true)}
    >
      <div className="toast-top">
        <span className="toast-ok">
          <IconCheck />
          {c.added}
        </span>
        <button type="button" className="toast-x" onClick={hide} aria-label={c.close}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className="toast-item">
        {item.image ? <img src={item.image} alt="" /> : null}
        <span>
          <b>{title}</b>
          {sub ? <small>{sub}</small> : null}
        </span>
      </div>
      <div className="toast-act">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            hide();
            cart.openCart();
          }}
        >
          {c.openCart}
        </button>
        <Link className="btn btn-primary" href="/checkout" onClick={hide}>
          {c.checkout}
        </Link>
      </div>
    </div>
  );
}
