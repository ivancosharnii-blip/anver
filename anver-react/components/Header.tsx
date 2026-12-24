"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADDED_EVENT, useCart } from "@/context/CartContext";
import { reducedMotion } from "@/lib/fx";
import { useLang } from "@/context/LanguageContext";
import MobileMenu from "./MobileMenu";

// Шапка редизайна 2026-12 (design/home.html): логотип, меню, язык, корзина.
// Стили — app/rd.css (.rd .hdr, .icon-btn); здесь только мобильный бургер.

const LOGO =
  "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/tild3936-6637-4939-b739-313337343731/anver_logo.svg";

export default function Header() {
  const ctx = useCart();
  const { lang, setLang, t } = useLang();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  // Счётчик корзины подпрыгивает, когда долетает фото товара.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = () => {
      clearTimeout(t);
      t = setTimeout(() => setBump((n) => n + 1), reducedMotion() ? 0 : 620);
    };
    window.addEventListener(ADDED_EVENT, on);
    return () => {
      window.removeEventListener(ADDED_EVENT, on);
      clearTimeout(t);
    };
  }, []);

  // Тонкая линия под шапкой, когда страница прокручена.
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header className={`rd hdr${scrolled ? " is-scrolled" : ""}`}>
        <style>{`
          .rd.hdr{z-index:900}
          .rd.hdr .burger{display:none}
          @media (max-width:900px){ .rd.hdr .burger{display:inline-flex} .rd.hdr .lang-btn{display:none} }
        `}</style>
        <div className="wrap">
          <Link
            href="/"
            aria-label="Anver"
            style={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            <img src={LOGO} alt="Anver" width={104} height={22} style={{ height: 26, width: "auto" }} />
          </Link>
          <nav className="nav" aria-label={t("nav.menu")}>
            <Link href="/#fabrics">{t("nav.bedding")}</Link>
            <Link href="/kitchen">{t("nav.kitchen")}</Link>
            <Link href="/reviews">{t("nav.reviews")}</Link>
            <Link href="/contacts">{t("nav.contacts")}</Link>
          </nav>
          <div className="hdr-r">
            <button
              type="button"
              className="icon-btn lang-btn"
              onClick={() => setLang(lang === "ru" ? "ro" : "ru")}
              aria-label={lang === "ru" ? "Română" : "Русский"}
            >
              {lang === "ru" ? "RO" : "RU"}
            </button>
            <button type="button" className="icon-btn" data-cart-btn onClick={ctx.openCart} aria-label={t("cart.title")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 8h12l-1 12H7z" />
                <path d="M9 8a3 3 0 0 1 6 0" />
              </svg>
              <span key={bump} className={bump ? "cnt bump" : "cnt"}>
                {ctx.count}
              </span>
            </button>
            <button type="button" className="icon-btn burger" onClick={() => setMenuOpen(true)} aria-label={t("nav.menu")}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
