"use client";

import Link from "next/link";
import { CONTACTS, SATEEN_PRINT_ENABLED } from "@/lib/site";
import { useLang } from "@/context/LanguageContext";
import { useRd } from "@/lib/rd-i18n";

// Подвал редизайна 2026-12 (design/home.html): один на все страницы.
// Стили — app/rd.css (.rd .foot).

const LOGO =
  "https://zlnwlaubmcmhbwqkchzq.supabase.co/storage/v1/object/public/anver-images/tild3936-6637-4939-b739-313337343731/anver_logo.svg";

export default function Footer() {
  const { t, setLang } = useLang();
  const r = useRd();
  const shop = [
    { label: t("nav.ranforce"), href: "/ranforce" },
    { label: t("nav.sateen"), href: "/sateen" },
    ...(SATEEN_PRINT_ENABLED ? [{ label: t("nav.sateenPrint"), href: "/sateen-print" }] : []),
    { label: t("nav.kitchen"), href: "/kitchen" },
  ];
  const clients = [
    { label: r.foot.delivery, href: "/contacts#delivery" },
    { label: r.foot.returns, href: "/contacts#returns" },
    { label: r.foot.care, href: "/contacts#care" },
    { label: r.foot.sizes, href: "/#sizes" },
  ];
  return (
    <footer className="rd foot">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <img src={LOGO} alt="Anver" width={130} height={28} style={{ width: "auto" }} />
            <p>{r.foot.tagline}</p>
          </div>
          <div>
            <h3>{r.foot.shop}</h3>
            <ul>
              {shop.map((i) => (
                <li key={i.href}>
                  <Link href={i.href}>{i.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{r.foot.clients}</h3>
            <ul>
              {clients.map((i) => (
                <li key={i.href}>
                  <Link href={i.href}>{i.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{t("nav.contacts")}</h3>
            <ul>
              <li>
                <a href={CONTACTS.phoneLink}>{CONTACTS.phoneDisplay}</a>
              </li>
              <li>
                <a href={CONTACTS.emailLink}>{CONTACTS.email}</a>
              </li>
              <li>{CONTACTS.address}</li>
            </ul>
          </div>
        </div>
        <div className="foot-bottom">
          <span>
            {CONTACTS.copyright}, {CONTACTS.idno.replace(":", "")}
          </span>
          <span>
            <button type="button" onClick={() => setLang("ru")} style={{ font: "inherit", color: "inherit", cursor: "pointer" }}>
              Русский
            </button>
            ,{" "}
            <button type="button" onClick={() => setLang("ro")} style={{ font: "inherit", color: "inherit", cursor: "pointer" }}>
              Română
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}
