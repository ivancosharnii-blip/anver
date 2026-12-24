"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { formatPrice, getCartItemKey, useCart } from "@/context/CartContext";
import { useLang } from "@/context/LanguageContext";
import { useRd } from "@/lib/rd-i18n";
import { productRo, colorNameRo } from "@/lib/product-ro";
import { displayBedSizeLabel } from "@/lib/bed-sizes";
import { RAIONS } from "@/lib/moldova";
import { normalizeMdPhone } from "@/lib/phone";
import { postJson } from "@/lib/post-json";
import { IconBox, IconPhone, IconTg, IconViber, IconWa } from "./rd/icons";

// Оформление заказа редизайна 2026-12 (design/checkout.html): доставка только почтой,
// бесплатно; оплата переводом на карту после подтверждения. Стили — app/rd.css (.rd.rd-checkout).

const METHODS = [
  { id: "Telegram", icon: <IconTg /> },
  { id: "WhatsApp", icon: <IconWa /> },
  { id: "Viber", icon: <IconViber /> },
  { id: "call", icon: <IconPhone /> },
] as const;

type Field = "name" | "phone" | "raion" | "city";

export default function CheckoutPage() {
  const cart = useCart();
  const { lang } = useLang();
  const c = useRd().checkout;
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState<(typeof METHODS)[number]["id"]>("Telegram");
  const [raion, setRaion] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [comment, setComment] = useState("");
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const errors: Partial<Record<Field, string>> = {};
  if (!name.trim()) errors.name = c.nameErr;
  if (!normalizeMdPhone(phone)) errors.phone = c.phoneErr;
  if (!raion) errors.raion = c.raionErr;
  if (!city.trim()) errors.city = c.cityErr;
  const show = (f: Field) => (tried ? errors[f] : undefined);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setTried(true);
    if (Object.keys(errors).length) {
      const first = (["name", "phone", "raion", "city"] as Field[]).find((f) => errors[f]);
      if (first) document.getElementById(`co-${first}`)?.focus();
      return;
    }
    setSending(true);
    setFailed(false);
    const { ok, data } = await postJson(
      "/api/order",
      {
        name: name.trim(),
        contact: normalizeMdPhone(phone),
        method: method === "call" ? c.call : method,
        raion,
        city: city.trim(),
        zip: zip.trim(),
        message: comment.trim(),
        payment: "card",
        delivery: "post",
        lang,
        items: cart.items.map((i) => ({
          uid: i.uid,
          qty: i.quantity,
          options: { ...(i.color ? { color: i.color } : {}), ...(i.size ? { size: i.size } : {}) },
        })),
      },
      10000,
    );
    if (ok) {
      const id = (data as { id?: string } | null)?.id;
      cart.clear();
      router.push(id ? `/success?id=${encodeURIComponent(id)}` : "/success");
      return;
    }
    setFailed(true);
    setSending(false);
  };

  if (cart.items.length === 0 && !sending) {
    return (
      <div className="rd rd-page rd-checkout">
        <main className="wrap co-empty">
          <h1>{c.empty}</h1>
          <Link className="btn btn-primary" href="/sateen">
            {c.emptyBtn}
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="rd rd-page rd-checkout">
      <main className="wrap">
        <form className="co" onSubmit={submit} noValidate>
          <div>
            <h1>{c.title}</h1>
            <p className="co-lead">{c.lead}</p>

            <fieldset>
              <legend>{c.contacts}</legend>
              <div className="f2">
                <div className={`fld${show("name") ? " err" : ""}`}>
                  <label htmlFor="co-name">{c.name}</label>
                  <input id="co-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} aria-invalid={!!show("name")} />
                  {show("name") ? <span className="hint">{show("name")}</span> : null}
                </div>
                <div className={`fld${show("phone") ? " err" : ""}`}>
                  <label htmlFor="co-phone">{c.phone}</label>
                  <input
                    id="co-phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="+373 60 123 456"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    maxLength={20}
                    aria-invalid={!!show("phone")}
                  />
                  {show("phone") ? <span className="hint">{show("phone")}</span> : null}
                </div>
              </div>
              <div className="fld">
                <label id="co-method">{c.messenger}</label>
                <div className="chips" role="group" aria-labelledby="co-method">
                  {METHODS.map((m) => (
                    <button key={m.id} type="button" className="chip" aria-pressed={method === m.id} onClick={() => setMethod(m.id)}>
                      {m.icon}
                      {m.id === "call" ? c.call : m.id}
                    </button>
                  ))}
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend>{c.delivery}</legend>
              <div className="ship">
                <IconBox />
                <div>
                  <b>{c.shipTitle}</b>
                  <p>{c.shipText}</p>
                </div>
              </div>
              <div className="f2">
                <div className={`fld${show("raion") ? " err" : ""}`}>
                  <label htmlFor="co-raion">{c.raion}</label>
                  <select id="co-raion" value={raion} onChange={(e) => setRaion(e.target.value)} aria-invalid={!!show("raion")}>
                    <option value="" disabled>
                      {c.raionPick}
                    </option>
                    {RAIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {lang === "ro" ? r.ro : r.ru}
                      </option>
                    ))}
                  </select>
                  {show("raion") ? <span className="hint">{show("raion")}</span> : null}
                </div>
                <div className={`fld${show("city") ? " err" : ""}`}>
                  <label htmlFor="co-city">{c.city}</label>
                  <input id="co-city" autoComplete="address-level2" placeholder={c.cityPh} value={city} onChange={(e) => setCity(e.target.value)} maxLength={120} aria-invalid={!!show("city")} />
                  {show("city") ? <span className="hint">{show("city")}</span> : null}
                </div>
              </div>
              <div className="fld half">
                <label htmlFor="co-zip">
                  {c.zip} <small>{c.zipOpt}</small>
                </label>
                <input id="co-zip" inputMode="numeric" autoComplete="postal-code" placeholder="MD-6100" value={zip} onChange={(e) => setZip(e.target.value)} maxLength={10} />
                <span className="hint">{c.zipHint}</span>
              </div>
              <div className="fld">
                <label htmlFor="co-comment">
                  {c.comment} <small>{c.commentOpt}</small>
                </label>
                <textarea id="co-comment" placeholder={c.commentPh} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} />
              </div>
            </fieldset>

            <fieldset>
              <legend>{c.payment}</legend>
              <div className="pay">
                <b>{c.payTitle}</b>
                <p>{c.payText}</p>
              </div>
            </fieldset>
          </div>

          <aside className="sum" aria-label={c.summary}>
            <h2>{c.summary}</h2>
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
                    <div className="q">
                      <button type="button" aria-label={c.less} onClick={() => cart.updateQuantity(key, i.quantity - 1)}>
                        −
                      </button>
                      <span>{i.quantity}</span>
                      <button type="button" aria-label={c.more} onClick={() => cart.updateQuantity(key, i.quantity + 1)}>
                        +
                      </button>
                    </div>
                  </div>
                  <em>{formatPrice(i.price * i.quantity, lang)}</em>
                </div>
              );
            })}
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
            <button className="btn btn-primary" type="submit" disabled={sending}>
              {sending ? c.sending : c.submit}
            </button>
            {failed ? (
              <p className="co-fail" role="alert">
                {c.fail}
              </p>
            ) : null}
            <p className="note">{c.hours}</p>
          </aside>
        </form>
      </main>
    </div>
  );
}
