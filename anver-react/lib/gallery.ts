import type { Product } from "./products";

// Галерея товара разбита на равные куски по расцветкам (json_options «Цвет»).
// У комплекта (7 фото на цвет): 0 стопка, 1 спальня, 2 ладонь, 3 инфографика,
// 4 пододеяльник, 5 наволочки, 6 простынь. У Powder (сатин) спальня на 5, стопка на 1.

const PICK: Record<string, [number, number]> = { "565706235402:Powder": [5, 1] };

export function colorsOf(p: Product): string[] {
  const o = p.json_options.find((x) => x.title.toLowerCase().includes("цвет")) ?? p.json_options[0];
  return o?.values ?? [];
}

export function perColor(p: Product): number {
  const n = colorsOf(p).length;
  return n ? Math.max(1, Math.floor(p.gallery.length / n)) : p.gallery.length;
}

/** Фото одной расцветки. */
export function colorPhotos(p: Product, color: string): string[] {
  const cs = colorsOf(p);
  const i = cs.indexOf(color);
  if (i < 0) return p.gallery;
  const per = perColor(p);
  return p.gallery.slice(i * per, (i + 1) * per);
}

/** Индексы главного фото и фото при наведении внутри куска расцветки. */
export function pickIdx(p: Product, color: string): [number, number] {
  return PICK[`${p.uid}:${color}`] ?? (p.category === "Комплект" && perColor(p) >= 7 ? [1, 0] : [0, 1]);
}

/** Фото расцветки, главное первым. */
export function orderedPhotos(p: Product, color: string): string[] {
  const g = colorPhotos(p, color);
  const [a] = pickIdx(p, color);
  if (!g[a]) return g;
  return [g[a], ...g.filter((_, i) => i !== a)];
}
