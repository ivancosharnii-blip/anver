"use client";

import { CONTACTS } from "@/lib/site";
import { useRd } from "@/lib/rd-i18n";
import { IconIg, IconTg, IconViber, IconWa } from "./icons";

// Синий блок «Поможем выбрать» (design/home.html #contacts).
export default function Consult() {
  const r = useRd();
  return (
    <div className="consult">
      <div>
        <h2>{r.home.consultTitle}</h2>
        <p>{r.home.consultText}</p>
        <p className="consult-who">
          <b>{r.home.consultWho}</b>
          {r.home.consultHours}
        </p>
      </div>
      <div className="msgs">
        <a className="msg msg-main" href={CONTACTS.phoneLink}>
          {CONTACTS.phoneDisplay}
        </a>
        <a className="msg" href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer">
          <IconTg />
          Telegram
        </a>
        <a className="msg" href={CONTACTS.whatsappText} target="_blank" rel="noopener noreferrer">
          <IconWa />
          WhatsApp
        </a>
        <a className="msg" href={CONTACTS.viber}>
          <IconViber />
          Viber
        </a>
        <a className="msg" href={CONTACTS.instagram} target="_blank" rel="noopener noreferrer">
          <IconIg />
          Instagram
        </a>
      </div>
    </div>
  );
}
