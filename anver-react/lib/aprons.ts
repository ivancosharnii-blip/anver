import type { Product } from "./products";

/**
 * Раздел «Кухня» — фартуки.
 *
 * 4 карточки = 4 расцветки (коллекции) — те же, что и у скатертей.
 * У каждого фартука 2 фото:
 *   gallery[0] — просто фартук (фото на карточке)
 *   gallery[1] — женщина в фартуке в полный рост (при наведении).
 * Фото в /public/aprons/ (apron-N.png / apron-N+4.png).
 */

/** Размеры фартуков — XS, S, M, L, XL — все по 150 лей. */
const SIZES = [
  { label: "XS", price: 150 },
  { label: "S", price: 150 },
  { label: "M", price: 150 },
  { label: "L", price: 150 },
  { label: "XL", price: 150 },
];

const COMMON_TEXT =
  "Фартук из плотного 100% хлопка — натуральный, дышащий и приятный на ощупь.<br />" +
  "Аккуратная строчка, удобный крой и прочная ткань, которая выдерживает частые стирки и долго сохраняет вид.<br />" +
  "Каждое изделие мы шьём вручную в Чадыр-Лунге, с вниманием к деталям.<br />" +
  "Доступно несколько размеров — подберите удобный.<br />" +
  "Так же можем пошить по любым размерам на заказ!";

/** Номера hover-файлов: main 1..4 → hover 5..8 */
const HOVER_MAP: Record<number, number> = { 1: 5, 2: 6, 3: 7, 4: 8 };

/** Номера main-файлов (порядок наоборот) */
const MAIN_MAP: Record<number, number> = { 1: 4, 2: 3, 3: 2, 4: 1 };

function apron(title: string, uid: number, imgIndex: number): Product {
  const hoverIdx = HOVER_MAP[imgIndex];
  const mainIdx = MAIN_MAP[imgIndex];
  return {
    uid,
    title,
    url: "/kitchen",
    price: SIZES[0].price,
    priceold: null,
    mark: "Не промокаемая",
    text: COMMON_TEXT,
    descr: "",
    gallery: [
      `/aprons/apron-${mainIdx}.png`,
      `/aprons/apron-${hoverIdx}.png`,
    ],
    json_options: [],
    sizeOptions: SIZES,
    partuids: [],
    storepart: 0,
    fabric: "Хлопок",
    category: "Фартуки",
  };
}

export const apronProducts: Product[] = [
  apron("Лаванда", 90011, 1),
  apron("Прованс", 90012, 2),
  apron("Шато", 90013, 3),
  apron("Лимонный сад", 90014, 4),
];