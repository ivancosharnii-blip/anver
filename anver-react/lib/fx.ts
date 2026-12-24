// Мелкие эффекты интерфейса. Только transform и opacity, при «меньше движения» не запускаются.

export function reducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Копия фото товара летит к кнопке корзины в шапке. */
export function flyToCart(from: Element | null | undefined) {
  if (!from || reducedMotion()) return;
  const target = document.querySelector("[data-cart-btn]");
  const img = from instanceof HTMLImageElement ? from : from.querySelector("img");
  if (!target || !img) return;
  const a = img.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width || !b.width) return;

  const size = Math.min(a.width, a.height, 200);
  const ghost = document.createElement("img");
  ghost.src = img.currentSrc || img.src;
  ghost.alt = "";
  ghost.className = "fly-ghost";
  ghost.style.left = `${a.left + a.width / 2 - size / 2}px`;
  ghost.style.top = `${a.top + a.height / 2 - size / 2}px`;
  ghost.style.width = `${size}px`;
  ghost.style.height = `${size}px`;
  document.body.appendChild(ghost);

  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const end = 24 / size;
  const anim = ghost.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(${(1 + end) / 2})`, opacity: 0.95, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 0.3 },
    ],
    { duration: 720, easing: "cubic-bezier(.55,0,.25,1)" },
  );
  const done = () => ghost.remove();
  anim.onfinish = done;
  anim.oncancel = done;
}
