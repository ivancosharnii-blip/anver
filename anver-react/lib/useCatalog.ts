/**
 * lib/useCatalog.ts — хук витрины.
 *
 * Сразу показывает товары из lib/products.ts (хардкод), затем, если БД готова
 * и вернула данные, подменяет список данными из Supabase. Так страницы не
 * «мигают» и не ломаются до применения миграции.
 */
"use client";

import { useEffect, useState } from "react";
import { products as hardcodedProducts, type Product } from "@/lib/products";

type UseCatalogOpts = {
  storepart?: number;
  category?: string;
};

const CATEGORY_ORDER: Record<string, number> = {
  "Комплект": 0,
  "Пододеяльник": 1,
  "Простынь": 2,
  "Наволочки": 3,
};

function sortByCategory(list: Product[]): Product[] {
  return [...list].sort((a, b) => {
    const ao = CATEGORY_ORDER[a.category] ?? 999;
    const bo = CATEGORY_ORDER[b.category] ?? 999;
    return ao - bo;
  });
}

export function useCatalogItems({ storepart, category }: UseCatalogOpts): Product[] {
  const [items, setItems] = useState<Product[]>(() => {
    if (storepart !== undefined) {
      return sortByCategory(hardcodedProducts.filter((p) => p.storepart === storepart));
    }
    if (category !== undefined) {
      return sortByCategory(hardcodedProducts.filter((p) => p.category === category));
    }
    return sortByCategory(hardcodedProducts);
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/catalog")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("catalog api")))
      )
      .then((data: { products?: Product[] }) => {
        if (cancelled || !Array.isArray(data.products)) return;
        const filtered = sortByCategory(
          storepart !== undefined
            ? data.products.filter((p) => p.storepart === storepart)
            : category !== undefined
              ? data.products.filter((p) => p.category === category)
              : data.products,
        );
        if (filtered.length > 0) setItems(filtered);
      })
      .catch(() => {
        // БД не готова — остаёмся на хардкоде.
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return items;
}
