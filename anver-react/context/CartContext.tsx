"use client";

import { colorPhotos } from "@/lib/gallery";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/products";
import { CURRENCY } from "@/lib/site";

/** Событие «товар добавлен в корзину». */
export const ADDED_EVENT = "anver:added";
export type AddedDetail = { uid: number; title: string; image: string; color?: string; size?: string; quantity: number };

export type CartItem = {
  uid: number;
  title: string;
  price: number;
  mark?: string;
  image: string;
  color?: string;
  size?: string;
  quantity: number;
};

/**
 * Формирует стабильный ключ для строки корзины по uid, цвету и размеру.
 * Отсутствующие значения дают пустую строку, разные комбинации не коллизируют.
 */
export function getCartLineKey(
  uid: number,
  color?: string | null,
  size?: string | null,
): string {
  return `${uid}::${color ?? ""}::${size ?? ""}`;
}

/**
 * Ключ для существующего элемента корзины.
 */
export function getCartItemKey(item: CartItem): string {
  return getCartLineKey(item.uid, item.color, item.size);
}

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  isOpen: boolean;
  addItem: (
    product: Product,
    color?: string,
    quantity?: number,
    size?: string,
  ) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

/** Ключ для localStorage. */
const STORAGE_KEY = "anver-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const isFirstRender = useRef(true);

  // Загрузка корзины из localStorage после монтирования (гидратация безопасна:
  // первый рендер на сервере и клиенте даёт пустой массив).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      const valid: CartItem[] = [];
      for (const entry of parsed.slice(0, 50)) {
        if (!entry || typeof entry !== "object") continue;
        const e = entry as Record<string, unknown>;
        const uid = e.uid;
        const title = e.title;
        const price = e.price;
        const quantity = e.quantity;
        if (typeof uid !== "number" || !Number.isFinite(uid)) continue;
        if (typeof title !== "string" || !title) continue;
        if (typeof price !== "number" || !Number.isFinite(price)) continue;
        if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0) continue;
        const image = typeof e.image === "string" ? e.image : "";
        const color = typeof e.color === "string" ? e.color : undefined;
        const size = typeof e.size === "string" ? e.size : undefined;
        const mark = typeof e.mark === "string" ? e.mark : undefined;
        valid.push({
          uid,
          title,
          price,
          quantity: Math.floor(quantity),
          image,
          color,
          size,
          mark,
        });
      }
      if (valid.length > 0) setItems(valid);
    } catch {
      // Повреждённое значение — корзина остаётся пустой.
    }
  }, []);

  // Сохранение корзины в localStorage при изменениях.
  useEffect(() => {
    // Пропускаем первый рендер до гидратации, чтобы не затереть сохранённое.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    try {
      if (items.length === 0) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 50)));
      }
    } catch {
      // Safari в приватном режиме может выбрасывать — игнорируем.
    }
  }, [items]);

  const addItem = useCallback(
    (product: Product, color?: string, quantity = 1, size?: string) => {
      setItems((prev) => {
        // Цена позиции = цена выбранного размера (если есть sizeOptions), иначе базовая.
        const chosen = product.sizeOptions?.find((s) => s.label === size);
        const price = chosen ? chosen.price : product.price;

        const key = getCartLineKey(product.uid, color, size);
        const idx = prev.findIndex((i) => getCartItemKey(i) === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [
          ...prev,
          {
            uid: product.uid,
            title: product.title,
            price,
            mark: product.mark,
            image: (color ? colorPhotos(product, color)[0] : undefined) ?? product.gallery[0] ?? "",
            color,
            size,
            quantity,
          },
        ];
      });
      // Событие для отклика интерфейса: всплывашка «Добавлено» и прыжок счётчика (components/rd/AddedToast.tsx).
      if (typeof window !== "undefined") {
        const detail: AddedDetail = {
          uid: product.uid,
          title: product.title,
          image: (color ? colorPhotos(product, color)[0] : undefined) ?? product.gallery[0] ?? "",
          color,
          size,
          quantity,
        };
        window.dispatchEvent(new CustomEvent<AddedDetail>(ADDED_EVENT, { detail }));
      }
    },
    [],
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => getCartItemKey(i) !== key));
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => getCartItemKey(i) !== key)
        : prev.map((i) => (getCartItemKey(i) === key ? { ...i, quantity } : i)),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((s, i) => s + i.quantity, 0),
      total: items.reduce((s, i) => s + i.price * i.quantity, 0),
      isOpen,
      addItem,
      removeItem,
      updateQuantity,
      clear,
      openCart,
      closeCart,
    }),
    [items, isOpen, addItem, removeItem, updateQuantity, clear, openCart, closeCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

/**
 * Форматирует цену с подписью валюты из CURRENCY.
 * @param amount - сумма
 * @param lang - язык для выбора подписи ("лей" / "lei")
 */
export function formatPrice(amount: number, lang: "ru" | "ro" = "ru"): string {
  const label = lang === "ro" ? CURRENCY.labelRo : CURRENCY.label;
  return `${amount} ${label}`;
}
