"use client";

import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { CONTACTS, DELIVERY, IMAGES } from "@/lib/site";
import { formatPrice, getCartItemKey, useCart } from "@/context/CartContext";
import { useLang } from "@/context/LanguageContext";
import { productRo } from "@/lib/product-ro";
import { displayBedSizeLabel } from "@/lib/bed-sizes";
import { postJson } from "@/lib/post-json";
import { CROSS_SELL } from "@/lib/cross-sell";

const overlayStyle: CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 1099,
  background: "rgba(0, 0, 0, 0.4)",
  backdropFilter: "blur(2px)",
};

const drawerStyle: CSSProperties = {
  position: "fixed",
  top: 0,
  right: 0,
  zIndex: 1100,
  ...({ height: "100vh" } as CSSProperties),
  ...({ height: "100dvh" } as CSSProperties),
  width: "min(560px, 100%)",
  background: "var(--color-bg)",
  boxShadow: "-8px 0 24px rgba(0, 0, 0, 0.15)",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
};

// Скроллируемая область под шапкой: все ниже заголовка — линии, кросс-селл, форма, итоги и кнопка
// живут в одном скролле, чтобы на любом экране всё было достижимо.
// flex:1 + minHeight:0 позволяет сжиматься, -webkit-overflow-scrolling даёт инерцию на iOS,
// env(safe-area-inset-bottom) уважает вырез на телефонах с чёлкой.
const scrollBodyStyle: CSSProperties = {
  flex: "1 1 auto",
  minHeight: 0,
  overflowY: "auto",
  // @ts-ignore — вендорное свойство для инерционного скролла на iOS
  WebkitOverflowScrolling: "touch",
  display: "flex",
  flexDirection: "column",
};

const qtyBtnStyle: CSSProperties = {
  width: 28,
  height: 28,
  border: "1px solid var(--color-border)",
  borderRadius: 6,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 16,
  lineHeight: 1,
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "12px 16px",
  background: "var(--color-bg-soft)",
  borderRadius: 8,
  border: "none",
  color: "var(--color-text)",
  fontSize: 16,
  fontFamily: "var(--font)",
  boxSizing: "border-box",
};

const errorStyle: CSSProperties = {
  fontSize: 13,
  color: "var(--color-brand)",
  marginTop: 6,
  fontFamily: "var(--font)",
};

export default function CartDrawer() {
  const ctx = useCart();
  const { t, lang } = useLang();
  const router = useRouter();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<"card" | "cash">("card");
  const [delivery, setDelivery] = useState<"courier" | "pickup">("courier");
  const [errors, setErrors] = useState<{ name?: boolean; contact?: boolean; address?: boolean }>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<null | "network" | "server" | "rateLimited">(null);

  const remaining = DELIVERY.freeFrom - ctx.total;
  const freeActive = remaining <= 0;
  const deliveryProgress = Math.min((ctx.total / DELIVERY.freeFrom) * 100, 100);
  const deliveryCost = delivery === "courier" && !freeActive ? DELIVERY.price : 0;
  const grandTotal = ctx.total + deliveryCost;
  const crossSuggest = CROSS_SELL.filter((p) => !ctx.items.some((i) => i.uid === p.uid));

  const handleCheckout = async () => {
    if (sending) return;

    // Клиентская валидация: без имени и контакта заказ не отправляем.
    // Адрес обязателен только при доставке курьером.
    const nextErrors: { name?: boolean; contact?: boolean; address?: boolean } = {};
    if (!name.trim()) nextErrors.name = true;
    if (!contact.trim()) nextErrors.contact = true;
    if (delivery === "courier" && !address.trim()) nextErrors.address = true;
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.contact || nextErrors.address) return;

    setSending(true);
    setSendError(null);
    const payload = {
      name: name.trim(),
      contact: contact.trim(),
      address: address.trim(),
      payment,
      delivery,
      items: ctx.items.map((item) => ({
        uid: item.uid,
        title: item.title,
        qty: item.quantity,
        price: item.price,
        options: {
          ...(item.color ? { color: item.color } : {}),
          ...(item.size ? { size: item.size } : {}),
        },
      })),
      lang,
    };

    // Заказ считается принятым ТОЛЬКО при успешном ответе сервера.
    // При любом сбое корзину не очищаем и на /success не уводим — иначе
    // покупатель уходит с «спасибо», а заказа нет ни в базе, ни в Telegram.
    const { ok, data } = await postJson("/api/order", payload);
    if (ok) {
      const id = (data as { ok?: boolean; id?: string | number } | null)?.id ?? null;
      ctx.clear();
      router.push(id != null ? `/success?id=${encodeURIComponent(String(id))}` : "/success");
      return;
    }
    // postJson возвращает data === null при обрыве сети и таймауте,
    // и разобранный JSON при ответе сервера с ошибкой.
    const isRateLimited =
      data !== null &&
      typeof data === "object" &&
      (data as Record<string, unknown>).error === "rate_limited";
    setSendError(data === null ? "network" : isRateLimited ? "rateLimited" : "server");
    setSending(false);
  };

  if (!ctx.isOpen) return null;

  return (
    <>
      <div style={overlayStyle} onClick={ctx.closeCart} />
      <aside style={drawerStyle} role="dialog" aria-label="Корзина">
        <div
          style={{
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 24px",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "var(--color-text)" }}>{t("cart.title")}</h2>
          <button
            onClick={ctx.closeCart}
            aria-label={t("cart.close")}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32 }}
          >
            <img src={IMAGES.closeIcon} alt={t("cart.close")} style={{ width: 24, height: 24 }} />
          </button>
        </div>

        {ctx.items.length === 0 ? (
          <div
            style={{
              ...scrollBodyStyle,
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-muted)",
              fontSize: 16,
              padding: 40,
            }}
          >
            {t("cart.empty")}
          </div>
        ) : (
          <div style={scrollBodyStyle}>
            <ul
              style={{
                flex: "0 0 auto",
                overflow: "visible",
                listStyle: "none",
                padding: "16px 24px",
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              {ctx.items.map((item) => (
                <li key={getCartItemKey(item)} style={{ display: "flex", gap: 16 }}>
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={80}
                    height={80}
                    style={{ objectFit: "cover", borderRadius: 8, flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 500, color: "var(--color-text)" }}>
                      {lang === "ro" ? productRo[item.uid]?.title ?? item.title : item.title}
                    </div>
                    {item.color ? (
                      <div style={{ fontSize: 13, color: "var(--color-muted)", marginTop: 4 }}>
                        {item.color}
                      </div>
                    ) : null}
                    {item.size ? (
                      <div style={{ fontSize: 13, color: "var(--color-muted)", marginTop: 2 }}>
                        {displayBedSizeLabel(item.size, lang)}
                      </div>
                    ) : null}
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text)", marginTop: 6 }}>
                      {formatPrice(item.price, lang)}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                      <button
                        aria-label={t("cart.qtyDown")}
                        onClick={() => ctx.updateQuantity(getCartItemKey(item), item.quantity - 1)}
                        style={qtyBtnStyle}
                      >
                        −
                      </button>
                      <span style={{ minWidth: 24, textAlign: "center", fontSize: 14 }}>
                        {item.quantity}
                      </span>
                      <button
                        aria-label={t("cart.qtyUp")}
                        onClick={() => ctx.updateQuantity(getCartItemKey(item), item.quantity + 1)}
                        style={qtyBtnStyle}
                      >
                        +
                      </button>
                      <button
                        onClick={() => ctx.removeItem(getCartItemKey(item))}
                        style={{ fontSize: 13, color: "var(--color-brand)", marginLeft: "auto" }}
                      >
                        {t("cart.remove")}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {crossSuggest.length > 0 ? (
              <div
                style={{
                  flexShrink: 0,
                  padding: "16px 24px",
                  borderTop: "1px solid var(--color-border)",
                }}
              >
                <div style={{ fontSize: 13, color: "var(--color-muted)", marginBottom: 10 }}>
                  {t("cart.suggested")}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {crossSuggest.map((p) => (
                    <div
                      key={p.uid}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: 10,
                        borderRadius: 8,
                        border: "1px solid #efefef",
                        background: "#fafafa",
                      }}
                    >
                      <Image
                        src={p.gallery[0]}
                        alt={p.title}
                        width={56}
                        height={56}
                        style={{ objectFit: "cover", borderRadius: 8, flexShrink: 0 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text)" }}>
                          {lang === "ro" ? productRo[p.uid]?.title ?? p.title : p.title}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)", marginTop: 2 }}>
                          {formatPrice(p.price, lang)}
                        </div>
                      </div>
                      <button
                        onClick={() => ctx.addItem(p)}
                        aria-label={`${t("cart.add")}: ${p.title}`}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          border: "1px solid var(--color-brand)",
                          background: "var(--color-bg)",
                          color: "var(--color-brand)",
                          fontSize: 20,
                          lineHeight: 1,
                          cursor: "pointer",
                          flexShrink: 0,
                        }}
                      >
                        +
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            <div
              style={{
                flexShrink: 0,
                padding: "20px 24px",
                paddingBottom: "calc(20px + env(safe-area-inset-bottom))",
                borderTop: "1px solid var(--color-border)",
              }}
            >
              <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
                <div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: false }));
                    }}
                    placeholder={t("cart.namePlaceholder")}
                    aria-label={t("cart.namePlaceholder")}
                    aria-invalid={errors.name || undefined}
                    style={inputStyle}
                  />
                  {errors.name ? <div style={errorStyle}>{t("cart.nameRequired")}</div> : null}
                </div>
                <div>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value);
                      if (errors.contact) setErrors((prev) => ({ ...prev, contact: false }));
                    }}
                    placeholder={t("cart.contactPlaceholder")}
                    aria-label={t("cart.contactPlaceholder")}
                    aria-invalid={errors.contact || undefined}
                    style={inputStyle}
                  />
                  {errors.contact ? <div style={errorStyle}>{t("cart.contactRequired")}</div> : null}
                </div>
                {delivery === "courier" ? (
                  <div>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (errors.address) setErrors((prev) => ({ ...prev, address: false }));
                      }}
                      placeholder={t("cart.addressPlaceholder")}
                      aria-label={t("cart.addressPlaceholder")}
                      aria-invalid={errors.address || undefined}
                      style={inputStyle}
                    />
                    {errors.address ? <div style={errorStyle}>{t("cart.addressRequired")}</div> : null}
                  </div>
                ) : null}
              </div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: "var(--color-muted)", marginBottom: 8 }}>{t("cart.paymentLabel")}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setPayment("card")}
                    aria-pressed={payment === "card"}
                    style={{
                      padding: "10px 16px",
                      borderRadius: 8,
                      border: payment === "card" ? "1px solid var(--color-brand)" : "1px solid var(--color-border)",
                      background: payment === "card" ? "var(--color-brand-light)" : "var(--color-bg-soft)",
                      color: "var(--color-text)",
                      fontSize: 14,
                      fontFamily: "var(--font)",
                      cursor: "pointer",
                    }}
                  >
                    {t("cart.paymentCard")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayment("cash")}
                    aria-pressed={payment === "cash"}
                    style={{
                      padding: "10px 16px",
                      borderRadius: 8,
                      border: payment === "cash" ? "1px solid var(--color-brand)" : "1px solid var(--color-border)",
                      background: payment === "cash" ? "var(--color-brand-light)" : "var(--color-bg-soft)",
                      color: "var(--color-text)",
                      fontSize: 14,
                      fontFamily: "var(--font)",
                      cursor: "pointer",
                    }}
                  >
                    {t("cart.paymentCash")}
                  </button>
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: "var(--color-muted)", marginBottom: 8 }}>{t("cart.deliveryLabel")}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setDelivery("courier")}
                    aria-pressed={delivery === "courier"}
                    style={{
                      padding: "10px 16px",
                      borderRadius: 8,
                      border: delivery === "courier" ? "1px solid var(--color-brand)" : "1px solid var(--color-border)",
                      background: delivery === "courier" ? "var(--color-brand-light)" : "var(--color-bg-soft)",
                      color: "var(--color-text)",
                      fontSize: 14,
                      fontFamily: "var(--font)",
                      cursor: "pointer",
                    }}
                  >
                    {t("cart.deliveryCourier")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDelivery("pickup")}
                    aria-pressed={delivery === "pickup"}
                    style={{
                      padding: "10px 16px",
                      borderRadius: 8,
                      border: delivery === "pickup" ? "1px solid var(--color-brand)" : "1px solid var(--color-border)",
                      background: delivery === "pickup" ? "var(--color-brand-light)" : "var(--color-bg-soft)",
                      color: "var(--color-text)",
                      fontSize: 14,
                      fontFamily: "var(--font)",
                      cursor: "pointer",
                    }}
                  >
                    {t("cart.deliveryPickup")}
                  </button>
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                {freeActive ? (
                  <div style={{ fontSize: 13, color: "var(--color-brand)", fontWeight: 500, marginBottom: 6 }}>
                    {t("cart.freeDeliveryDone")}
                  </div>
                ) : (
                  <div style={{ fontSize: 13, color: "var(--color-muted)", marginBottom: 6 }}>
                    {`${t("cart.still")} ${formatPrice(remaining, lang)} ${t("cart.toFreeDelivery")}`}
                  </div>
                )}
                <div style={{ width: "100%", height: 8, borderRadius: 999, background: "var(--color-bg-soft)", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${deliveryProgress}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: freeActive ? "#4caf50" : "var(--color-brand)",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                  fontSize: 14,
                  color: "var(--color-muted)",
                }}
              >
                <span>{t("cart.subtotal")}</span>
                <span>{formatPrice(ctx.total, lang)}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                  fontSize: 14,
                  color: "var(--color-muted)",
                }}
              >
                <span>{t("cart.deliveryLabel")}</span>
                <span>{deliveryCost > 0 ? formatPrice(deliveryCost, lang) : t("cart.deliveryFree")}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                  fontSize: 15,
                  color: "var(--color-text)",
                }}
              >
                <span>{t("cart.total")}</span>
                <span style={{ fontSize: 20, fontWeight: 600 }}>{formatPrice(grandTotal, lang)}</span>
              </div>
              {sendError ? (
                <div
                  role="alert"
                  style={{
                    marginBottom: 12,
                    padding: "12px 14px",
                    borderRadius: 8,
                    background: "#fdecea",
                    border: "1px solid #f5c6c2",
                    fontSize: 13,
                    lineHeight: 1.45,
                    color: "#8a2c22",
                  }}
                >
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{t("cart.errorTitle")}</div>
                  <div>
                    {sendError === "network"
                      ? t("cart.errorNetwork")
                      : sendError === "rateLimited"
                        ? t("cart.errorTooMany")
                        : t("cart.errorServer")}
                  </div>
                  <div style={{ marginTop: 8 }}>
                    {t("cart.orWriteUs")}{" "}
                    <a href={CONTACTS.whatsappText} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>WhatsApp</a>
                    {" · "}
                    <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>Telegram</a>
                    {" · "}
                    <a href={CONTACTS.phoneLink} style={{ textDecoration: "underline" }}>{CONTACTS.phoneDisplay}</a>
                  </div>
                </div>
              ) : null}
              <button
                className="btn btn-primary"
                style={{ width: "100%", opacity: sending ? 0.6 : 1, cursor: sending ? "default" : "pointer" }}
                disabled={sending}
                onClick={handleCheckout}
              >
                {sending ? t("cart.sending") : sendError ? t("cart.retry") : t("cart.checkout")}
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
