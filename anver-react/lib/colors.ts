/**
 * lib/colors.ts — цвета расцветок для кружков выбора в карточке товара.
 *
 * Значения получены усреднением ткани на товарных фото (без студийного фона).
 * Правятся на глаз: это просто hex, никакой логики за ними нет.
 * Если расцветки нет в карте — компонент покажет фото, как раньше.
 */
export const COLOR_HEX: Record<string, string> = {
  "Amber": "#926a47",
  "Blush": "#dd99ac",
  "Caramel": "#947858",
  "Clay": "#754a33",
  "Cloud White": "#e2e2e2",
  "Coral": "#e9828d",
  "Forest": "#3d4720",
  "Full Black": "#171716",
  "Ivory": "#e6e0da",
  "Latte": "#ccbaa7",
  "Lavender": "#c2a3c8",
  "Lilac": "#b290b1",
  "Midnight": "#10151c",
  "Mint": "#d9dfc3",
  "Mocca": "#c2b3a0",
  "Nude": "#d7b4b3",
  "Olive": "#857e34",
  "Powder": "#eed1cd",
  "Sandstone": "#a19e96",
  "Shadow": "#161616",
  "Silver": "#bbbbbb",
  "Snow": "#e8e6e2",
  "Магнолия": "#EFE2C8",
  "Эвкалипт": "#B7C4AE",
  "Камелия": "#E8D3C4",
  // Комплект с кантом (2026-12-24): сняты с новых фото, ткань в тени темнее.
  "Шалфей": "#5F7059",
  "Крем": "#EDE5D3",
};

/** Цвет расцветки или null, если она не описана. */
export function colorHex(name: string): string | null {
  return COLOR_HEX[name.trim()] ?? null;
}
