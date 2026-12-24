"use client";

import { useEffect } from "react";
import { reducedMotion } from "@/lib/fx";

// Движение страниц редизайна: блоки мягко проявляются при прокрутке, фото первого экрана
// чуть плывёт (параллакс). Разметку не трогает: блоки находит по классам.
// При «меньше движения» в системе ничего не делает, всё стоит на месте.

const SEL = [
  ".sec-head",
  ".fcard",
  ".pcard",
  ".why-item",
  ".rev",
  ".gift",
  ".sizes",
  ".faq .qa",
  ".consult",
  ".ccard",
  ".size-tile",
  ".vs",
  ".blk > h2",
  ".fact",
  ".col",
  ".about-photos",
  ".new-photos",
  ".k-h2",
  ".mq",
  ".recent",
]
  .map((s) => `.rd-page ${s}`)
  .join(",");

const PARALLAX = ".rd-page .hero-photo img, .rd-page .cat-photo img";

export default function Motion() {
  useEffect(() => {
    if (reducedMotion()) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );

    // После проявления снимаем пометку, чтобы ховеры и задержки больше не мешали.
    const onEnd = (ev: TransitionEvent) => {
      const el = ev.target as HTMLElement;
      if (ev.propertyName !== "opacity" || !el.classList.contains("is-in")) return;
      el.removeAttribute("data-rv");
      el.classList.remove("is-in");
      el.style.removeProperty("--i");
    };
    document.addEventListener("transitionend", onEnd);

    const seen = new WeakSet<Element>();
    const tag = (instantVisible: boolean) => {
      const els = Array.from(document.querySelectorAll<HTMLElement>(SEL)).filter((el) => !seen.has(el));
      const vh = window.innerHeight;
      for (const el of els) {
        seen.add(el);
        const r = el.getBoundingClientRect();
        if (instantVisible && r.top < vh && r.bottom > 0) continue; // уже на экране при загрузке, не прячем
        const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((x) => x.matches(SEL)) : [];
        el.style.setProperty("--i", String(Math.min(Math.max(sibs.indexOf(el), 0), 6)));
        el.setAttribute("data-rv", "");
        io.observe(el);
      }
    };

    tag(true);
    let raf = 0;
    const mo = new MutationObserver(() => tag(false));
    mo.observe(document.body, { childList: true, subtree: true });

    // Параллакс фото первого экрана, только на широких экранах.
    let ticking = false;
    const wide = window.matchMedia("(min-width: 901px)");
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      raf = requestAnimationFrame(() => {
        ticking = false;
        if (!wide.matches) return;
        for (const img of document.querySelectorAll<HTMLElement>(PARALLAX)) {
          const box = img.parentElement?.getBoundingClientRect();
          if (!box || box.bottom < 0 || box.top > window.innerHeight) continue;
          const y = Math.max(-40, Math.min(40, -box.top * 0.08));
          img.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.1)`;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      // Снять пометки, иначе после перезапуска эффекта блоки останутся скрытыми.
      document.querySelectorAll<HTMLElement>("[data-rv]").forEach((el) => {
        el.removeAttribute("data-rv");
        el.classList.remove("is-in");
        el.style.removeProperty("--i");
      });
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("transitionend", onEnd);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}
