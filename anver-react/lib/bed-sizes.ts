// Размеры постельного белья Anver — единый источник данных.
// Канонические русские метки — то, что хранится в БД (products.size_options)
// и по чему order API ищет цену. Румынские метки — только для отображения.
// Размеры в сантиметрах, три комплекта:
//   Полуторный / Set Single, Двуспальный / Set Dublu, Евро / Set Euro.
// Именно три — новых не изобретать.

export type BedSize = {
  /** Каноническая метка, как в БД и sizeOptions. */
  labelRu: string;
  /** Отображаемая метка для RO. */
  labelRo: string;
  /** Пододеяльник, см */
  duvet: string;
  /** Простыня, см */
  sheet: string;
  /** Наволочки, см */
  pillowcases: string;
};

export const BED_SIZES: BedSize[] = [
  {
    labelRu: "Полуторный",
    labelRo: "Set Single",
    duvet: "150×225",
    sheet: "150×240",
    pillowcases: "50×70 (2)",
  },
  {
    labelRu: "Двуспальный",
    labelRo: "Set Dublu",
    duvet: "180×225",
    sheet: "200×240",
    pillowcases: "50×70 (2)",
  },
  {
    labelRu: "Евро",
    labelRo: "Set Euro",
    duvet: "200×225",
    sheet: "260×240",
    pillowcases: "50×70 (2)",
  },
];

// Быстрый доступ по русской метке.
export const BED_SIZE_BY_RU: Record<string, BedSize> = Object.fromEntries(
  BED_SIZES.map((s) => [s.labelRu, s]),
);

// Перевод метки размера для отображения (значение в БД не меняется).
export function displayBedSizeLabel(labelRu: string, lang: "ru" | "ro"): string {
  if (lang === "ro") return BED_SIZE_BY_RU[labelRu]?.labelRo ?? labelRu;
  return labelRu;
}

// Размеры для подписи под кнопкой выбора размера в модалке.
// Выбор поля зависит от категории товара: постельные категории имеют свои поля,
// у комплекта — все три. Для кухни/фартуков возвращает null — их размеры не трогаем.
export function bedSizeDimensions(labelRu: string, category: string): string | null {
  const bed = BED_SIZE_BY_RU[labelRu];
  if (!bed) return null;
  if (category === "Пододеяльник") return bed.duvet;
  if (category === "Простынь") return bed.sheet;
  if (category === "Наволочки") return bed.pillowcases;
  if (category === "Комплект") return `${bed.duvet} / ${bed.sheet} / ${bed.pillowcases}`;
  return null;
}
