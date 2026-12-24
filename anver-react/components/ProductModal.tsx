"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice, useCart } from "@/context/CartContext";
import { useLang } from "@/context/LanguageContext";
import { productRo, productMarkRo, optionTitleRo, colorNameRo } from "@/lib/product-ro";
import { colorHex } from "@/lib/colors";
import { displayBedSizeLabel, bedSizeDimensions } from "@/lib/bed-sizes";
import SizeTable from "./SizeTable";
import styles from "./ProductModal.module.css";

type ProductModalProps = {
  product: Product | null;
  onClose: () => void;
  /** Расцветка, с которой открыть окно (карточка цвета в каталоге). */
  initialColor?: string;
};

export default function ProductModal({ product, onClose, initialColor }: ProductModalProps) {
  if (!product) return null;
  return <ProductModalInner key={`${product.uid}:${initialColor ?? ""}`} product={product} onClose={onClose} initialColor={initialColor} />;
}

/** Аккордеон — раскрывающиеся секции с деталями товара */
function Accordion({
  sections,
}: {
  sections: { title: string; content: string }[];
}) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div style={{ borderTop: "1px solid #eee", marginTop: 8 }}>
      {sections.map((sec, idx) => {
        const isOpen = open === idx;
        return (
          <div key={sec.title} style={{ borderBottom: "1px solid #eee" }}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : idx)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                padding: "12px 0",
                fontSize: 14,
                fontWeight: 500,
                color: "var(--color-text)",
                background: "none",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                fontFamily: "var(--font)",
              }}
              aria-expanded={isOpen}
            >
              <span style={{ flex: 1 }}>{sec.title}</span>
              <span
                style={{
                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s",
                  fontSize: 12,
                  color: "var(--color-muted)",
                }}
              >
                ▼
              </span>
            </button>
            {isOpen && (
              <div
                style={{
                  padding: "0 0 12px 28px",
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: "var(--color-muted)",
                }}
              >
                {sec.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ProductModalInner({
  product,
  onClose,
  initialColor,
}: {
  product: Product;
  onClose: () => void;
  initialColor?: string;
}) {
  const { addItem } = useCart();
  const { t, lang } = useLang();
  const [activeIdx, setActiveIdx] = useState(0);
  const [sizeTableOpen, setSizeTableOpen] = useState(false);
  // «Добавлено» — временная зелёная метка после клика (как на маленькой кнопке карточки)
  const [added, setAdded] = useState(false);
  const addTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Размеры (кухня): вариант с ценой; при выборе цена в модалке обновляется.
  const sizeOptions = product.sizeOptions ?? [];
  const [selectedSize, setSelectedSize] = useState<string>(sizeOptions[0]?.label ?? "");
  const effectivePrice =
    sizeOptions.find((s) => s.label === selectedSize)?.price ?? product.price;

  // Опция «Цвет» — единственная у всех товаров.
  const colorOption =
    product.json_options.find((o) => o.title.toLowerCase().includes("цвет")) ??
    product.json_options[0];
  const colors = colorOption?.values ?? [];
  const perColor =
    colors.length > 0
      ? Math.round(product.gallery.length / colors.length)
      : product.gallery.length;
  const [selectedColor, setSelectedColor] = useState<string>(
    initialColor && colors.includes(initialColor) ? initialColor : colors[0] ?? "",
  );
  const colorIdx = colors.indexOf(selectedColor);

  // Фото ТОЛЬКО выбранной расцветки.
  const colorGallery =
    colorIdx >= 0 && perColor > 0
      ? product.gallery.slice(colorIdx * perColor, (colorIdx + 1) * perColor)
      : product.gallery;

  // Перевод товара на румынский (по uid)
  const ro = lang === "ro" ? productRo[product.uid] : undefined;
  const title = ro?.title ?? product.title;
  const text = ro?.text ?? product.text;
  const mark = product.mark
    ? lang === "ro"
      ? productMarkRo[product.mark] ?? product.mark
      : product.mark
    : null;
  const optionTitle = (t: string) => (lang === "ro" ? optionTitleRo[t] ?? t : t);

  // Является ли товар постельным (есть цветовые опции) — показываем таблицу размеров
  // Таблица размеров постели показывается только у постельного белья,
  // НЕ у скатертей (Кухня) и НЕ у фартуков (у них свои размеры XS–XL).
  const isBedding =
    product.category !== "Кухня" && product.category !== "Фартуки";

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const gallery = colorGallery.length > 0 ? colorGallery : [""];
  const mainImage = gallery[activeIdx];

  // Показывать ли видео «непромокаемость» (только у скатертей и фартуков)
  const hasVideo =
    product.category === "Кухня" || product.category === "Фартуки";
  const [showVideo, setShowVideo] = useState(false);

  const selectColor = (value: string) => {
    setSelectedColor(value);
    setActiveIdx(0);
    setShowVideo(false);
  };

  useEffect(() => {
    setActiveIdx(0);
    setShowVideo(false);
  }, [product.uid]);

  const handleAdd = () => {
    addItem(product, selectedColor, 1, sizeOptions.length > 0 ? selectedSize : undefined);
    setAdded(true);
    if (addTimer.current) clearTimeout(addTimer.current);
    addTimer.current = setTimeout(() => setAdded(false), 1500);
  };

  // Секции аккордеона
  const accordionSections = [
    {
      title: t("modal.composition"),
      content: t("modal.compositionText"),
    },
    {
      title: t("modal.care"),
      content: t("modal.careText"),
    },
    {
      title: t("modal.delivery"),
      content: t("modal.deliveryText"),
    },
    {
      title: t("modal.customOrder"),
      content: t("modal.customOrderText"),
    },
  ];

  return (
    <>
      <div className={styles.overlay} onClick={onClose}>
        <div className={styles.card} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label={t("modal.close")}
          >
            ×
          </button>
          <div className={styles.body}>
            <div>
              {showVideo ? (
                <div className={styles.mainImage}>
                  <video
                    src="/aprons/waterproof-demo.mp4"
                    controls
                    muted
                    autoPlay
                    loop
                    playsInline
                    preload="metadata"
                    style={{ width: "100%", borderRadius: 12 }}
                  />
                </div>
              ) : mainImage ? (
                <div className={styles.mainImage}>
                  <Image
                    src={mainImage}
                    alt={title}
                    fill
                    sizes="(max-width: 768px) 90vw, 420px"
                    style={{ objectFit: "cover" }}
                    preload
                  />
                </div>
              ) : null}
              {gallery.length > 1 || hasVideo ? (
                <div className={styles.thumbs}>
                  {gallery.map((src, idx) => (
                    <button
                      key={src}
                      type="button"
                      className={`${styles.thumb} ${
                        idx === activeIdx && !showVideo ? styles.thumbActive : ""
                      }`}
                      onClick={() => {
                        setActiveIdx(idx);
                        setShowVideo(false);
                      }}
                      aria-label={`${t("modal.photo")} ${idx + 1}`}
                    >
                      <Image src={src} alt="" width={64} height={64} style={{ objectFit: "cover" }} />
                    </button>
                  ))}
                  {hasVideo ? (
                    <button
                      type="button"
                      className={`${styles.thumb} ${showVideo ? styles.thumbActive : ""}`}
                      onClick={() => setShowVideo(true)}
                      aria-label={t("modal.waterproofVideo")}
                      style={{ position: "relative" }}
                    >
                      <Image
                        src={gallery[0]}
                        alt=""
                        width={64}
                        height={64}
                        style={{ objectFit: "cover", opacity: 0.55 }}
                      />
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "var(--color-bg)",
                          pointerEvents: "none",
                        }}
                      >
                        <PlayIcon />
                      </span>
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
            <div className={styles.info}>
              <h3 className={styles.title}>{title}</h3>
              <div className={styles.priceRow}>
                <span className={styles.price}>{formatPrice(effectivePrice, lang)}</span>
                {product.priceold ? (
                  <span className={styles.priceOld}>{formatPrice(product.priceold, lang)}</span>
                ) : null}
              </div>
              {mark ? <span className={styles.badge}>{mark}</span> : null}

              {/* Аккордеон вместо plain text */}
              <Accordion sections={accordionSections} />

              {text ? (
                <div
                  className={styles.text}
                  dangerouslySetInnerHTML={{ __html: text }}
                  style={{ marginTop: 8 }}
                />
              ) : null}

              {/* Карточки расцветок */}
              {colorOption ? (
                <div className={styles.option}>
                  <span className={styles.optionLabel}>
                    {optionTitle(colorOption.title)}
                  </span>
                  <div className={styles.colorCards}>
                    {colors.map((value, ci) => {
                      const active = selectedColor === value;
                      const preview = product.gallery[ci * perColor];
                      return (
                        <button
                          key={value}
                          type="button"
                          className={`${styles.colorCard} ${
                            active ? styles.colorCardActive : ""
                          }`}
                          onClick={() => selectColor(value)}
                          aria-pressed={active}
                        >
                          {colorHex(value) ? (
                            <span
                              className={styles.colorCardImg}
                              style={{ background: colorHex(value) as string, display: "block" }}
                            />
                          ) : preview ? (
                            <Image
                              className={styles.colorCardImg}
                              src={preview}
                              alt=""
                              width={76}
                              height={76}
                              style={{ objectFit: "cover" }}
                            />
                          ) : null}
                          <span className={styles.colorCardName}>{lang === "ro" ? colorNameRo[value] ?? value : value}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
              {product.json_options
                .filter((o) => o !== colorOption)
                .map((option) => (
                  <div key={option.title} className={styles.option}>
                    <span className={styles.optionLabel}>
                      {optionTitle(option.title)}
                    </span>
                    <div className={styles.optionValues}>
                      {option.values.map((value) => {
                        const active = selectedColor === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            className={`${styles.colorBtn} ${
                              active ? styles.colorBtnActive : ""
                            }`}
                            onClick={() => selectColor(value)}
                          >
                            {value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              {sizeOptions.length > 0 ? (
                <div className={styles.option}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={styles.optionLabel}>{t("modal.size")}</span>
                    {isBedding ? (
                      <button
                        type="button"
                        onClick={() => setSizeTableOpen(true)}
                        style={{
                          fontSize: 12,
                          color: "var(--color-accent)",
                          textDecoration: "underline",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontFamily: "var(--font)",
                        }}
                      >
                        {t("modal.sizeTable")}
                      </button>
                    ) : null}
                  </div>
                  <div className={styles.optionValues}>
                    {sizeOptions.map((s) => {
                      const active = selectedSize === s.label;
                      // Для отображения переводим метку размера (как для цвета через colorNameRo),
                      // в корзину/заказ уходит каноническая русская метка s.label.
                      const displayLabel = displayBedSizeLabel(s.label, lang);
                      // Размеры под кнопкой — по категории товара, берём из lib/bed-sizes.ts.
                      // Для кухни/фартуков bedSizeDimensions вернёт null — не показываем.
                      const dims = bedSizeDimensions(s.label, product.category);
                      return (
                        <button
                          key={s.label}
                          type="button"
                          className={`${styles.colorBtn} ${active ? styles.colorBtnActive : ""}`}
                          onClick={() => setSelectedSize(s.label)}
                          aria-pressed={active}
                          style={{
                            display: "inline-flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 2,
                            whiteSpace: "normal",
                            wordBreak: "break-word",
                            textAlign: "center",
                          }}
                        >
                          <span style={{ display: "inline-flex", gap: 6, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
                            <span>{displayLabel}</span>
                            <span style={{ opacity: 0.65, fontSize: 12 }}>{formatPrice(s.price, lang)}</span>
                          </span>
                          {dims ? (
                            <span
                              style={{
                                fontSize: 11,
                                lineHeight: 1.3,
                                color: "var(--color-muted)",
                                whiteSpace: "normal",
                                wordBreak: "break-word",
                              }}
                            >
                              {dims}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
              <button
                type="button"
                className={`btn btn-primary ${styles.addBtn} ${added ? styles.added : ""}`}
                onClick={handleAdd}
              >
                {added ? (
                  <>
                    <CheckIcon /> {t("card.added")}
                  </>
                ) : (
                  t("modal.addToCart")
                )}
              </button>

              {/* Гарантии под кнопкой */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                  marginTop: 4,
                  fontSize: 12,
                  color: "var(--color-muted)",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  {t("guarantees.shipping")}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  {t("guarantees.returns")}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  {t("guarantees.cotton")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Мобильный sticky add-to-cart */}
      <MobileStickyBar
        title={title}
        price={effectivePrice}
        onAdd={handleAdd}
        addLabel={t("modal.addToCart")}
        addedLabel={t("card.added")}
        added={added}
        lang={lang}
      />

      {/* Попап таблицы размеров */}
      {sizeTableOpen && (
        <SizeTable onClose={() => setSizeTableOpen(false)} />
      )}
    </>
  );
}

/** Sticky add-to-cart bar — только на мобильных (≤768px) */
function MobileStickyBar({
  title,
  price,
  onAdd,
  addLabel,
  added,
  addedLabel,
  lang,
}: {
  title: string;
  price: number;
  onAdd: () => void;
  addLabel: string;
  added: boolean;
  addedLabel: string;
  lang: "ru" | "ro";
}) {
  return (
    <>
      <style>{`
        @media (max-width: 768px) {
          .anv-modal-sticky {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 1100;
            background: var(--color-bg);
            border-top: 1px solid var(--color-border);
            padding: 12px 16px;
            display: flex;
            align-items: center;
            gap: 12px;
            box-shadow: 0 -4px 20px rgba(0,0,0,0.08);
          }
          .anv-modal-sticky__info {
            flex: 1;
            min-width: 0;
          }
          .anv-modal-sticky__title {
            font-size: 14px;
            font-weight: 500;
            color: var(--color-text);
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .anv-modal-sticky__price {
            font-size: 16px;
            font-weight: 700;
            color: var(--color-brand);
          }
          .anv-modal-sticky__btn {
            flex-shrink: 0;
            padding: 10px 20px;
            background: var(--color-text);
            color: var(--color-bg);
            border-radius: 30px;
            font-size: 14px;
            font-weight: 600;
            font-family: var(--font);
            border: none;
            cursor: pointer;
            transition: background 0.2s;
            white-space: nowrap;
          }
          .anv-modal-sticky__btn:hover {
            background: #000;
          }
          .anv-modal-sticky__btn:active {
            transform: scale(0.97);
          }
          .anv-modal-sticky__btn-added {
            background: var(--color-success) !important;
            color: var(--color-bg) !important;
          }
        }
      `}</style>
      <div className="anv-modal-sticky" onClick={onAdd}>
        <div className="anv-modal-sticky__info">
          <div className="anv-modal-sticky__title">{title}</div>
          <div className="anv-modal-sticky__price">{formatPrice(price, lang)}</div>
        </div>
        <button
          type="button"
          className={`anv-modal-sticky__btn ${added ? "anv-modal-sticky__btn-added" : ""}`}
        >
          {added ? (
            <>
              <CheckIcon /> {addedLabel}
            </>
          ) : (
            addLabel
          )}
        </button>
      </div>
    </>
  );
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "inline-block", verticalAlign: "-2px", marginRight: 4 }}
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      style={{ display: "block", fill: "var(--color-bg)" }}
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}