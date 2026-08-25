/**
 * lib/catalog.ts — серверный слой данных каталога (Supabase).
 *
 * Товары по умолчанию захардкожены в lib/products.ts (выгрузка с Tilda).
 * Админка (/admin) работает с таблицей public.products в Supabase:
 *   - витрина читает каталог отсюда (с фолбэком на хардкод, если БД не готова);
 *   - админка создаёт/правит/удаляет товары и фото.
 *
 * Серверные запросы идут под service_role-ключом (SUPABASE_SERVICE_ROLE_KEY),
 * который обходит RLS. Поэтому в политиках анониму оставлено только чтение
 * каталога и картинок — см. supabase/rls-hardening.sql.
 */
import { products as hardcodedProducts, type Product, type ProductOption } from "@/lib/products";

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const SUPABASE_SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

/**
 * Ключ для серверных запросов к Supabase.
 *
 * service_role обходит RLS — это позволяет убрать из политик разрешения на
 * запись для роли anon (см. supabase/rls-hardening.sql). Если ключа нет в env,
 * падаем на anon-ключ, чтобы витрина продолжала работать; админка в этом
 * случае писать не сможет.
 *
 * ВНИМАНИЕ: этот модуль импортируется ТОЛЬКО серверным кодом — route handlers
 * в app/api/**. Никогда не импортируй его в клиентские компоненты
 * (файлы с "use client"), иначе service_role-ключ попадёт в браузер.
 */
const SUPABASE_KEY = SUPABASE_SERVICE || SUPABASE_ANON;

export const STORAGE_BUCKET = "anver-images";

/** Базовые заголовки для запросов к Supabase (REST + Storage). */
export function supabaseHeaders(extra?: Record<string, string>) {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

/**
 * fetch к API Supabase с заголовками авторизации.
 *
 * Content-Type: application/json ставится ТОЛЬКО когда у запроса есть тело.
 * Supabase Storage отклоняет DELETE без тела, если заголовок задан
 * («Body cannot be empty when content-type is set to application/json»).
 */
export async function supabaseFetch(path: string, init?: RequestInit): Promise<Response> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    ...(init?.body !== undefined && init?.body !== null
      ? { "Content-Type": "application/json" }
      : {}),
    ...((init?.headers as Record<string, string> | undefined) ?? {}),
  };
  return fetch(`${SUPABASE_URL}${path}`, { ...init, headers });
}

/** Строка таблицы public.products. */
export type CatalogRow = {
  id: number;
  uid: number;
  title: string;
  price: number;
  priceold: number | null;
  mark: string;
  text: string;
  descr: string;
  gallery: string[];
  json_options?: ProductOption[];
  size_options?: { label: string; price: number }[];
  category: string;
  fabric: string;
  storepart: number;
  created_at: string;
};

/** Маппинг строки БД в Product (формат витрины). */
export function rowToProduct(r: CatalogRow): Product {
  return {
    uid: Number(r.uid),
    title: r.title,
    url: `https://anver.md/tproduct/${r.uid}`,
    price: Number(r.price),
    priceold: r.priceold != null ? Number(r.priceold) : null,
    mark: r.mark ?? "",
    text: r.text ?? "",
    descr: r.descr ?? "",
    gallery: Array.isArray(r.gallery) ? r.gallery : [],
    json_options: Array.isArray(r.json_options) ? r.json_options : [],
    sizeOptions: Array.isArray(r.size_options) ? r.size_options : undefined,
    partuids: [],
    storepart: Number(r.storepart),
    fabric: r.fabric ?? "",
    category: r.category ?? "",
  };
}

/**
 * Все товары из БД. Возвращает null, если таблицы нет / она пуста / ошибка —
 * тогда витрина использует захардкоженный каталог (фолбэк).
 */
export async function fetchProductsFromDb(): Promise<Product[] | null> {
  try {
    const res = await supabaseFetch("/rest/v1/products?select=*&order=id");
    if (!res.ok) return null;
    const rows = (await res.json()) as CatalogRow[];
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows.map(rowToProduct);
  } catch {
    return null;
  }
}

/** Каталог для витрины: БД, а если не готова — хардкод. */
export async function getCatalog(): Promise<Product[]> {
  const fromDb = await fetchProductsFromDb();
  return fromDb ?? hardcodedProducts;
}

export async function deleteStorageFile(url: string): Promise<void> {
  const prefix = `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/`;
  if (!url.startsWith(prefix)) return;
  const key = url.slice(prefix.length);
  try {
    const res = await supabaseFetch(`/storage/v1/object/${STORAGE_BUCKET}/${key}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`[storage] не удалось удалить ${key}: HTTP ${res.status} ${detail}`);
    }
  } catch (err) {
    console.error(`[storage] ошибка при удалении ${key}:`, err);
  }
}
