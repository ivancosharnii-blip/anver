"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { reviews } from "@/lib/reviews";
import { useLang } from "@/context/LanguageContext";

type ReviewsStripProps = {
  withSection?: boolean;
};

export function ReviewsGallery() {
  const { lang, t } = useLang();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const active = activeIdx !== null ? reviews[activeIdx] : null;
  const activeAlt = active ? (lang === "ro" ? active.altRo : active.altRu) : "";
  const activeSrc = active?.image ?? "";

  const updateArrows = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    const left = el.scrollLeft > 2;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setCanLeft(left);
    setCanRight(right);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = stripRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    const onResize = () => updateArrows();
    window.addEventListener("resize", onResize);
    // check after images load
    const id = window.setTimeout(updateArrows, 300);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(id);
    };
  }, [updateArrows]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = stripRef.current;
    if (!el) return;
    const step = 220 + 24; // card 220 + gap var(--space-5)
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const goPrev = useCallback(() => {
    setActiveIdx((prev) => {
      if (prev === null) return prev;
      return (prev - 1 + reviews.length) % reviews.length;
    });
  }, []);

  const goNext = useCallback(() => {
    setActiveIdx((prev) => {
      if (prev === null) return prev;
      return (prev + 1) % reviews.length;
    });
  }, []);

  // Lock body scroll while lightbox open
  useEffect(() => {
    if (activeIdx === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeIdx]);

  // Focus close button and keyboard handlers
  useEffect(() => {
    if (activeIdx === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, goPrev, goNext]);

  // Swipe handling for lightbox
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const tt = e.touches[0];
    touchStart.current = { x: tt.clientX, y: tt.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    if (!start) return;
    touchStart.current = null;
    const tt = e.changedTouches[0];
    const dx = tt.clientX - start.x;
    const dy = tt.clientY - start.y;
    if (Math.abs(dx) < 40) return;
    if (Math.abs(dx) < Math.abs(dy)) return; // ignore vertical drags
    if (dx > 0) goPrev();
    else goNext();
  };

  if (reviews.length === 0) return null;

  return (
    <>
      <style>{`
        .rv-strip-wrap {
          position: relative;
        }
        .rv-strip {
          display: flex;
          gap: var(--space-5);
          overflow-x: auto;
          overflow-y: hidden;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          -ms-overflow-style: none;
          padding-bottom: var(--space-2);
        }
        .rv-strip::-webkit-scrollbar { display: none; }
        .rv-card {
          flex: 0 0 220px;
          scroll-snap-align: center;
          background: var(--color-surface);
          border: 1px solid var(--color-border-warm);
          border-radius: 14px;
          overflow: hidden;
          text-align: left;
          display: flex;
          flex-direction: column;
          padding: 0;
        }
        .rv-card:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }
        .rv-imgwrap {
          position: relative;
          aspect-ratio: 3 / 4;
          overflow: hidden;
          background: var(--color-bg-soft);
          flex-shrink: 0;
          width: 100%;
        }
        /* strip arrows — only >900px */
        .rv-strip-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          min-width: 44px;
          min-height: 44px;
          border-radius: 50%;
          background: var(--color-surface);
          border: 1px solid var(--color-border-warm);
          color: var(--color-text);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
          box-shadow: 0 2px 12px rgba(36,36,36,0.12);
        }
        .rv-strip-arrow:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }
        .rv-strip-arrow--left { left: -6px; }
        .rv-strip-arrow--right { right: -6px; }
        @media (max-width: 900px) {
          .rv-strip-arrow { display: none !important; }
        }
        /* Lightbox */
        .rv-lightbox {
          position: fixed;
          inset: 0;
          z-index: 1100;
          background: rgba(36,36,36,0.75);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-4);
        }
        .rv-lightbox__inner {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .rv-lightbox__img {
          display: block;
          max-height: 90vh;
          max-width: min(92vw, 520px);
          width: auto;
          height: auto;
          object-fit: contain;
          border-radius: 8px;
          background: var(--color-bg);
        }
        .rv-lightbox__close {
          position: fixed;
          top: var(--space-4);
          right: var(--space-4);
          width: 44px;
          height: 44px;
          min-width: 44px;
          min-height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--color-bg);
          color: var(--color-text);
          font-size: 22px;
          line-height: 1;
          box-shadow: 0 2px 12px rgba(0,0,0,0.2);
        }
        .rv-lightbox__close:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }
        .rv-lightbox__nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          min-width: 44px;
          min-height: 44px;
          border-radius: 50%;
          background: var(--color-bg);
          border: 1px solid var(--color-border-warm);
          color: var(--color-text);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 12px rgba(0,0,0,0.2);
        }
        .rv-lightbox__nav:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }
        .rv-lightbox__nav--prev { left: var(--space-4); }
        .rv-lightbox__nav--next { right: var(--space-4); }
        @media (max-width: 640px) {
          .rv-lightbox__nav--prev { left: var(--space-2); }
          .rv-lightbox__nav--next { right: var(--space-2); }
        }
      `}</style>

      <div className="rv-strip-wrap">
        {canLeft ? (
          <button
            type="button"
            className="rv-strip-arrow rv-strip-arrow--left"
            aria-label={t("reviews.prev")}
            onClick={() => scrollByCard(-1)}
          >
            <ArrowLeftIcon />
          </button>
        ) : null}
        {canRight ? (
          <button
            type="button"
            className="rv-strip-arrow rv-strip-arrow--right"
            aria-label={t("reviews.next")}
            onClick={() => scrollByCard(1)}
          >
            <ArrowRightIcon />
          </button>
        ) : null}
        <div className="rv-strip" ref={stripRef} role="list">
          {reviews.map((r, idx) => {
            const alt = lang === "ro" ? r.altRo : r.altRu;
            return (
              <button
                key={r.id}
                type="button"
                className="rv-card"
                aria-label={alt}
                onClick={() => setActiveIdx(idx)}
                role="listitem"
              >
                <span className="rv-imgwrap" aria-hidden="true">
                  <Image
                    src={r.image}
                    alt={alt}
                    fill
                    sizes="220px"
                    style={{ objectFit: "cover", objectPosition: "top" }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {active ? (
        <div
          className="rv-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeAlt}
          onClick={() => setActiveIdx(null)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            ref={closeRef}
            type="button"
            className="rv-lightbox__close"
            aria-label={t("cart.close")}
            onClick={() => setActiveIdx(null)}
          >
            ×
          </button>
          <button
            type="button"
            className="rv-lightbox__nav rv-lightbox__nav--prev"
            aria-label={t("reviews.prev")}
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
          >
            <ArrowLeftIcon />
          </button>
          <button
            type="button"
            className="rv-lightbox__nav rv-lightbox__nav--next"
            aria-label={t("reviews.next")}
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
          >
            <ArrowRightIcon />
          </button>
          <div className="rv-lightbox__inner" onClick={(e) => e.stopPropagation()} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={activeSrc} alt={activeAlt} className="rv-lightbox__img" />
          </div>
        </div>
      ) : null}
    </>
  );
}

function ArrowLeftIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}
function ArrowRightIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

export default function ReviewsStrip({ withSection = true }: ReviewsStripProps) {
  const { lang, t } = useLang();

  if (reviews.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Anver",
    brand: { "@type": "Brand", name: "Anver" },
    review: reviews.map((r) => ({
      "@type": "Review",
      author: r.name ? { "@type": "Person", name: r.name } : undefined,
      reviewBody: lang === "ro" ? r.textRo : r.textRu,
      ...(r.city ? { locationCreated: r.city } : {}),
      ...(r.date ? { datePublished: r.date } : {}),
    })),
  };

  const sanitized = {
    ...jsonLd,
    review: jsonLd.review.map((rv) => {
      const out: Record<string, unknown> = { ...rv };
      if (!out.author) delete out.author;
      return out;
    }),
  };

  if (!withSection) {
    return <ReviewsGallery />;
  }

  return (
    <section
      className="rv-band"
      style={{
        background: "var(--color-bg)",
        padding: "var(--space-7) 0",
        overflow: "hidden",
      }}
    >
      <style>{`
        @media (max-width: 640px) {
          .rv-band { padding: var(--space-6) 0 !important; }
        }
      `}</style>
      <div className="container">
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--step-h2)",
            fontWeight: 500,
            color: "var(--color-text)",
            textAlign: "center",
            lineHeight: 1.2,
            marginBottom: "var(--space-5)",
          }}
        >
          {t("home.reviewsTitle")}
        </h2>

        <ReviewsGallery />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sanitized) }}
      />
    </section>
  );
}
