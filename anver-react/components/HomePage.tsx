"use client";

import Image from "next/image";
import CatalogSection from "./CatalogSection";
import { IMAGES, RATING, RANFORCE_STOREPART, SATEEN_STOREPART, SATEEN_PRINT_STOREPART } from "@/lib/site";
import { useLang } from "@/context/LanguageContext";

const ADVANTAGES = [
  { icon: IMAGES.deliveryIcon, lines: ["home.advDelivery", "home.advDeliverySub"] },
  { icon: IMAGES.moldovaIcon, lines: ["home.advHandmade", "home.advHandmadeSub"] },
  { icon: IMAGES.syncIcon, lines: ["home.advReturns", "home.advReturnsSub"] },
  { icon: IMAGES.oekoIcon, lines: ["home.advCotton", "home.advCottonSub"] },
];

const CONTACT_BUTTONS = [
  {
    label: "+373 794 76 327",
    href: "tel:+37379476327",
    external: false,
    icon: "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/tild3833-3332-4065-a631-636137383066/icons8-call-90.png",
    filled: true,
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/qr/Y7IWXEYL46C3N1",
    external: true,
    icon: "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/tild3166-3662-4665-b830-353239333965/icons8-whatsapp-100.png",
    filled: false,
  },
  {
    label: "Telegram",
    href: "https://t.me/+37379476327",
    external: true,
    icon: "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/tild3561-3539-4135-a230-303239356461/icons8-telegram-100.png",
    filled: false,
  },
  {
    label: "Viber",
    href: "viber://chat?number=%2B37379476327",
    external: false,
    icon: "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/tild6635-3535-4930-a433-323734323465/icons8-viber-100.png",
    filled: false,
  },
];

export default function HomePage() {
  const { t } = useLang();

  const aboutParagraphs = t("home.aboutText").split("\n\n");

  return (
    <>
      <style>{`
        .anv-hero {
          position: relative;
          width: 100%;
          height: min(88vh, 760px);
          min-height: 520px;
          display: flex;
          align-items: center;
          overflow: hidden;
        }
        .anv-hero__filter {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, rgba(26,14,6,0.55) 0%, rgba(26,14,6,0.12) 38%, rgba(26,14,6,0.12) 62%, rgba(26,14,6,0.62) 100%);
          z-index: 1;
        }
        .anv-hero__inner {
          position: relative;
          z-index: 2;
          width: 100%;
          text-align: center;
          padding: 0 10px;
        }
        .anv-hero__title {
          color: var(--color-bg);
          font-family: var(--font-display);
          font-size: var(--step-hero);
          font-weight: 500;
          letter-spacing: 0;
          line-height: 1.1;
          padding: 24px 0 38px;
        }
        .anv-hero__descr {
          color: var(--color-bg);
          font-size: var(--step-body);
          line-height: 1.6;
          font-weight: 400;
          max-width: 46ch;
          margin: 0 auto;
          padding: 0 0 60px;
        }
        @media (min-width: 961px) {
          .anv-hero__descr { font-size: 20px; }
        }
        .anv-hero__rating {
          margin-top: 28px;
          opacity: 0;
          transform: translateY(16px);
          animation: heroFadeIn 0.8s 0.6s ease forwards;
        }
        .anv-hero__rating-stars {
          color: var(--color-stars);
          font-size: 20px;
          letter-spacing: 3px;
        }
        .anv-hero__rating-text {
          color: var(--color-bg);
          font-size: var(--step-small);
          font-weight: 400;
          margin-left: 10px;
          opacity: 0.9;
        }
        @keyframes heroFadeIn {
          to { opacity: 1; transform: translateY(0); }
        }
        .anv-hero__title {
          animation: heroFadeIn 0.8s ease forwards;
          opacity: 0;
          transform: translateY(20px);
        }
        .anv-hero__descr {
          animation: heroFadeIn 0.8s 0.2s ease forwards;
          opacity: 0;
          transform: translateY(20px);
        }
        .anv-hero__btn-anim {
          animation: heroFadeIn 0.8s 0.4s ease forwards;
          opacity: 0;
          transform: translateY(20px);
        }
        .anv-hero__btn-icon {
          width: 21px;
          height: 21px;
          flex-shrink: 0;
          background-image: url(https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/lib/icons/tilda/-/paint/242424--3-0-100/discount_percent_benefit_offer.svg);
          background-size: contain;
          background-repeat: no-repeat;
          background-position: center;
        }
        @media (prefers-reduced-motion: reduce) {
          .anv-hero__title,
          .anv-hero__descr,
          .anv-hero__btn-anim,
          .anv-hero__rating {
            animation: none;
            opacity: 1;
            transform: none;
          }
        }

        /* Advantages strip */
        .anv-advantages {
          background: var(--color-bg-warm);
          border-bottom: 1px solid var(--color-border-warm);
          padding: var(--space-6) 0;
        }
        .anv-advantages__grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-6);
        }
        .anv-advantages__item {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .anv-advantages__item img {
          width: 32px;
          height: 32px;
          object-fit: contain;
          flex-shrink: 0;
        }
        .anv-advantages__text {
          font-size: var(--step-small);
          line-height: 1.5;
          text-align: left;
        }
        .anv-advantages__text-main {
          font-size: var(--step-small);
          font-weight: 600;
          color: var(--color-text);
        }
        .anv-advantages__text-sub {
          font-size: var(--step-small);
          color: var(--color-text-soft);
        }
        @media (max-width: 960px) {
          .anv-advantages__grid { grid-template-columns: repeat(2, 1fr); gap: var(--space-6); }
        }
        @media (max-width: 640px) {
          .anv-advantages__grid { gap: var(--space-4); }
          .anv-advantages__item img { width: 28px; height: 28px; }
          .anv-advantages__item { gap: 12px; }
        }

        /* About */
        .anv-about {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 60px;
          align-items: start;
        }
        .anv-about__left { max-width: 749px; }
        .anv-about__title {
          font-family: var(--font-display);
          font-size: var(--step-h2);
          font-weight: 500;
          color: var(--color-text);
          line-height: 1.2;
          margin-bottom: 16px;
        }
        .anv-about__text {
          font-size: var(--step-body);
          line-height: 1.75;
          color: var(--color-text-soft);
          font-weight: 400;
          max-width: 68ch;
        }
        .anv-about__text p + p { margin-top: var(--space-5); }
        .anv-about__img-wide-wrap {
          margin-top: 40px;
          border-radius: 12px;
          overflow: hidden;
          width: 100%;
          max-width: 760px;
        }
        .anv-about__img-tall-wrap {
          border-radius: 12px;
          overflow: hidden;
          width: 360px;
          max-width: 100%;
        }
        @media (max-width: 960px) {
          .anv-about { grid-template-columns: 1fr; }
          .anv-about__img-tall-wrap { width: 100%; }
        }

        /* Kitchen CTA band — full-bleed warm */
        .anv-kitchen-band {
          background: var(--color-bg-warm);
          border-top: 1px solid var(--color-border-warm);
          border-bottom: 1px solid var(--color-border-warm);
        }
        .anv-kitchen-cta {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 48px 20px;
        }
        .anv-kitchen-cta h2 {
          font-family: var(--font-display);
          font-size: var(--step-h2);
          font-weight: 500;
          color: var(--color-text);
          margin-bottom: 12px;
        }
        .anv-kitchen-cta p {
          font-size: var(--step-body);
          color: var(--color-text-soft);
          max-width: 52ch;
          margin-bottom: 24px;
          line-height: 1.65;
        }
        @media (max-width: 640px) {
          .anv-kitchen-cta { padding: 32px 16px; }
        }

        /* Contacts / consultation */
        .anv-contacts { background: var(--color-bg-warm); padding: var(--space-9) 0; }
        @media (max-width: 640px) {
          .anv-contacts { padding: var(--space-7) 0; }
        }
        .anv-contacts__card {
          background: var(--color-surface);
          border: 1px solid var(--color-border-warm);
          border-radius: 16px;
          padding: var(--space-7) var(--space-7);
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 40px;
          flex-wrap: wrap;
        }
        @media (max-width: 640px) {
          .anv-contacts__card { padding: var(--space-5); }
        }
        .anv-contacts__title {
          font-family: var(--font-display);
          font-size: var(--step-h3);
          font-weight: 500;
          color: var(--color-text);
          line-height: 1.3;
        }
        @media (min-width: 961px) {
          .anv-contacts__title { font-size: var(--step-h2); }
        }
        .anv-contacts__descr {
          margin-top: 8px;
          font-size: var(--step-small);
          color: var(--color-text-soft);
          line-height: 1.55;
        }
        .anv-contacts__buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          margin-top: 28px;
        }
        .anv-contacts__btn {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          min-height: 44px;
          min-width: 44px;
          padding: 0 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.55;
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }
        .anv-contacts__btn img { width: 24px; height: 24px; }
        .anv-contacts__btn_filled {
          background: var(--color-accent);
          color: var(--color-bg);
          padding: 0 20px;
        }
        .anv-contacts__btn_filled:hover { background: var(--color-primary); }
        .anv-contacts__btn_outline {
          background: var(--color-bg);
          color: var(--color-text);
          border: 1px solid var(--color-border);
          padding: 0 24px;
        }
        .anv-contacts__btn_outline:hover { border-color: var(--color-accent); }
        .anv-contacts__right { display: flex; flex-direction: column; align-items: flex-end; gap: 28px; }
        .anv-contacts__note {
          font-size: var(--step-small);
          color: var(--color-text-soft);
          line-height: 1.55;
          white-space: nowrap;
        }
        .anv-contacts__manager { display: flex; align-items: center; gap: 16px; }
        .anv-contacts__manager-info { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
        .anv-contacts__manager-name {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
          color: var(--color-text);
          line-height: 1.3;
        }
        .anv-contacts__manager-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--color-online);
          flex-shrink: 0;
        }
        .anv-contacts__manager-role {
          font-size: var(--step-small);
          color: var(--color-text-soft);
          line-height: 1.3;
        }
        @media (max-width: 960px) {
          .anv-contacts__card { flex-direction: column; }
          .anv-contacts__right { align-items: flex-start; }
          .anv-contacts__manager-info { align-items: flex-start; }
        }
      `}</style>

      {/* 1. Hero */}
      <section className="anv-hero">
        <Image
          src={IMAGES.heroBg}
          alt=""
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "center" }}
        />
        <div className="anv-hero__filter" />

        <div className="anv-hero__inner">
          <h1 className="anv-hero__title">{t("home.heroTitle")}</h1>
          <p className="anv-hero__descr">{t("home.heroDescr")}</p>
          <div className="anv-hero__btn-anim">
            <a href={"#" + "bedding"} className="btn btn-primary" style={{ gap: "1ch" }}>
              <span className="anv-hero__btn-icon" aria-hidden="true" />
              <span>{t("home.heroBtn")}</span>
            </a>
          </div>
          <div className="anv-hero__rating">
            <span className="anv-hero__rating-stars">{RATING.stars}</span>
            <span className="anv-hero__rating-text">{t("home.rating")}</span>
          </div>
        </div>
      </section>

      {/* Advantages strip */}
      <section className="anv-advantages">
        <div className="container">
          <div className="anv-advantages__grid">
            {ADVANTAGES.map((item) => (
              <div key={item.lines[0]} className="anv-advantages__item">
                <img src={item.icon} alt="" />
                <div className="anv-advantages__text">
                  <div className="anv-advantages__text-main">{t(item.lines[0])}</div>
                  <div className="anv-advantages__text-sub">{t(item.lines[1])}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Catalogs */}
      <CatalogSection
        storepart={RANFORCE_STOREPART}
        title={t("home.catRanforce")}
        description={t("home.catRanforceDescr")}
        anchor="bedding"
      />
      <CatalogSection
        storepart={SATEEN_STOREPART}
        title={t("home.catSateen")}
        description={t("home.catSateenDescr")}
        anchor="bedding-sateen"
      />
      <CatalogSection
        storepart={SATEEN_PRINT_STOREPART}
        title={t("home.catSateenPrint")}
        description={t("home.catSateenPrintDescr")}
        anchor="bedding-print"
      />

      {/* Kitchen CTA band */}
      <section id="kitchen" className="anv-kitchen-band section">
        <div className="container">
          <div className="anv-kitchen-cta">
            <h2>{t("page.kitchen")}</h2>
            <p>{t("page.kitchenDescr")}</p>
            <a href="/kitchen" className="btn btn-primary">
              {t("home.kitchenBtn")}
            </a>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="section" style={{ background: "var(--color-bg)" }}>
        <div className="container">
          <div className="anv-about">
            <div className="anv-about__left">
              <h2 className="anv-about__title">{t("home.aboutTitle")}</h2>
              <div className="anv-about__text">
                {aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
              <div className="anv-about__img-wide-wrap">
                <Image
                  src="https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/tild3663-6534-4362-a162-653230373664/84948565_10212897115.jpg"
                  alt="Семейное производство постельного белья Anver"
                  width={760}
                  height={480}
                  sizes="760px"
                  style={{ objectFit: "cover", width: "100%", height: "auto" }}
                />
              </div>
            </div>
            <div>
              <div className="anv-about__img-tall-wrap">
                <Image
                  src="https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/tild3431-3662-4130-a239-386235636535/122091802_1224158167.jpg"
                  alt="Семейное производство постельного белья Anver"
                  width={360}
                  height={480}
                  sizes="360px"
                  style={{ objectFit: "cover", width: "100%", height: "auto" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Consultation */}
      <section className="anv-contacts">
        <div className="container">
          <div className="anv-contacts__card">
            <div>
              <h2 className="anv-contacts__title">{t("home.consultTitle")}</h2>
              <p className="anv-contacts__descr">{t("home.consultDescr")}</p>
              <div className="anv-contacts__buttons">
                {CONTACT_BUTTONS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className={`anv-contacts__btn ${
                      link.filled
                        ? "anv-contacts__btn_filled"
                        : "anv-contacts__btn_outline"
                    }`}
                    {...(link.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <img src={link.icon} alt="" aria-hidden="true" />
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="anv-contacts__right">
              <p className="anv-contacts__note">{t("home.consultNote")}</p>
              <div className="anv-contacts__manager">
                <div className="anv-contacts__manager-info">
                  <div className="anv-contacts__manager-name">
                    Вера
                    <span className="anv-contacts__manager-dot" />
                  </div>
                  <div className="anv-contacts__manager-role">
                    {t("home.managerRole")}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
