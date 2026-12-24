"use client";

import Link from "next/link";
import { useEffect } from "react";
import { formatPrice, getCartItemKey, useCart } from "@/context/CartContext";
import { useLang } from "@/context/LanguageContext";
import { useRd } from "@/lib/rd-i18n";
import { productRo, colorNameRo } from "@/lib/product-ro";
import { displayBedSizeLabel } from "@/lib/bed-sizes";
import { CROSS_SELL } from "@/lib/cross-sell";
import { IconBox } from "./rd/icons";

// Корзина редизайна 2026-12: список, итог с бесплатной почтой и переход на /checkout.
// Форма заказа живёт на странице оформления (components/CheckoutPage.tsx). Стили — app/rd.css (.rd.cart).

export default function CartDrawer() {
  const cart = useCart();
  const { t, lang } = useLang();
  const rd = useRd();
  const c = rd.checkout;
  const { isOpen, closeCart } = cart;
  const suggest = CROSS_SELL.filter((p) => !cart.items.some((i) => i.uid === p.uid)).slice(0, 2);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <>
      <div className="rd cart-ov" onClick={closeCart} />
      <aside className="rd cart" role="dialog" aria-modal="true" aria-label={c.cartTitle}>
        <div className="cart-h">
          <h2>{c.cartTitle}</h2>
          <button type="button" className="cart-x" onClick={closeCart} aria-label={rd.product.close}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {cart.items.length === 0 ? (
          <div className="cart-empty">
            <p>{c.empty}</p>
            <Link className="btn btn-primary" href="/sateen" onClick={closeCart}>
              {c.emptyBtn}
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-body">
              {cart.items.map((i) => {
                const key = getCartItemKey(i);
                const title = lang === "ro" ? productRo[i.uid]?.title ?? i.title : i.title;
                const sub = [i.color ? (lang === "ro" ? colorNameRo[i.color] ?? i.color : i.color) : null, i.size ? displayBedSizeLabel(i.size, lang) : null]
                  .filter(Boolean)
                  .join(", ");
                return (
                  <div className="line" key={key}>
                    <img src={i.image} alt="" loading="lazy" />
                    <div>
                      <b>{title}</b>
                      {sub ? <small>{sub}</small> : null}
                      <div className="line-act">
                        <div className="q">
                          <button type="button" aria-label={c.less} onClick={() => cart.updateQuantity(key, i.quantity - 1)}>
                            −
                          </button>
                          <span>{i.quantity}</span>
                          <button type="button" aria-label={c.more} onClick={() => cart.updateQuantity(key, i.quantity + 1)}>
                            +
                          </button>
                        </div>
                        <button type="button" className="rm" onClick={() => cart.removeItem(key)}>
                          {c.remove}
                        </button>
                      </div>
                    </div>
                    <em>{formatPrice(i.price * i.quantity, lang)}</em>
                  </div>
                );
              })}

              {suggest.length > 0 ? (
                <div className="cart-more">
                  <h3>{t("cart.suggested")}</h3>
                  {suggest.map((p) => {
                    const title = lang === "ro" ? productRo[p.uid]?.title ?? p.title : p.title;
                    return (
                      <div className="mini" key={p.uid}>
                        <img src={p.gallery[0]} alt="" loading="lazy" />
                        <span>
                          <b>{title}</b>
                          <em>{formatPrice(p.price, lang)}</em>
                        </span>
                        <button type="button" className="mini-add" onClick={() => cart.addItem(p)} aria-label={`${t("cart.add")}: ${title}`}>
                          +
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div className="cart-f">
              <div className="tot">
                <div>
                  <span>{c.goods}</span>
                  <span>{formatPrice(cart.total, lang)}</span>
                </div>
                <div>
                  <span>{c.shipping}</span>
                  <span className="free">{c.free}</span>
                </div>
                <div className="all">
                  <span>{c.total}</span>
                  <span>{formatPrice(cart.total, lang)}</span>
                </div>
              </div>
              <Link className="btn btn-primary" href="/checkout" onClick={closeCart}>
                {c.toCheckout}
              </Link>
              <p className="cart-note">
                <IconBox />
                {rd.product.perkShip}
              </p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
