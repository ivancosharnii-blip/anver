"use client";

import { useState } from "react";
import { useRd } from "@/lib/rd-i18n";
import { IconNeedle } from "./icons";

// Бегущая строка с преимуществами. Пауза кнопкой и под курсором (WCAG 2.2.2),
// при «меньше движения» стоит на месте.

export default function Marquee() {
  const r = useRd();
  const [paused, setPaused] = useState(false);
  const items = r.home.marquee;
  const row = (hidden: boolean) => (
    <ul className="mq-row" aria-hidden={hidden || undefined}>
      {items.map((x) => (
        <li key={x}>
          <IconNeedle />
          {x}
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`mq${paused ? " is-paused" : ""}`}>
      <div className="mq-track">
        {row(false)}
        {row(true)}
      </div>
      <button type="button" className="mq-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? r.common.play : r.common.pause} aria-pressed={paused}>
        {paused ? (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
        )}
      </button>
    </div>
  );
}
