// Подборка товаров для блока cross-sell «Вам может понравиться» в корзине.
//
// Это доп.товары ДРУГОЙ категории (кухня: скатерти/фартуки), а не «ещё один
// комплект белья». rationale: если клиент берёт комплект постельного белья,
// предлагать ему второй комплект белья — путает (может взять 2 вместо 1).
// Скатерть/фартук — логичный сопутствующий товар, который дополняет корзину,
// не конфликтуя с уже выбранным бельём.
//
// Используем лёгкие мини-копии реальных товаров из lib/kitchen.ts /
// lib/aprons.ts: только минимально-достаточные для addItem поля
// (uid/title/price/mark/gallery[0]/sizeOptions), без лишних данных.
import type { Product } from "@/lib/products";

export const CROSS_SELL: Product[] = [
  {
    uid: 90002, // Скатерть «Прованс»
    title: "Скатерть «Прованс»",
    url: "/kitchen",
    price: 300,
    priceold: null,
    mark: "Не промокаемая",
    text: "",
    descr: "",
    gallery: ["/kitchen/kitchen-2-main.png"],
    json_options: [],
    sizeOptions: [
      { label: "1,20×1,80", price: 300 },
      { label: "1,80×2,20", price: 400 },
      { label: "Ø 1,80", price: 350 },
      { label: "1,80×3,00", price: 500 },
    ],
    partuids: [],
    storepart: 0,
    fabric: "Хлопок",
    category: "Кухня",
  },
  {
    uid: 90001, // Скатерть «Лаванда»
    title: "Скатерть «Лаванда»",
    url: "/kitchen",
    price: 300,
    priceold: null,
    mark: "Не промокаемая",
    text: "",
    descr: "",
    gallery: ["/kitchen/kitchen-1-main.png"],
    json_options: [],
    sizeOptions: [
      { label: "1,20×1,80", price: 300 },
      { label: "1,80×2,20", price: 400 },
      { label: "Ø 1,80", price: 350 },
      { label: "1,80×3,00", price: 500 },
    ],
    partuids: [],
    storepart: 0,
    fabric: "Хлопок",
    category: "Кухня",
  },
  {
    uid: 90011, // Фартук «Лаванда»
    title: "Фартук «Лаванда»",
    url: "/kitchen",
    price: 150,
    priceold: null,
    mark: "Не промокаемая",
    text: "",
    descr: "",
    gallery: ["/aprons/apron-4.png"],
    json_options: [],
    sizeOptions: [
      { label: "XS", price: 150 },
      { label: "S", price: 150 },
      { label: "M", price: 150 },
      { label: "L", price: 150 },
      { label: "XL", price: 150 },
    ],
    partuids: [],
    storepart: 0,
    fabric: "Хлопок",
    category: "Фартуки",
  },
];
