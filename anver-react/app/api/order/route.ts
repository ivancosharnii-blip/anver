import { getCatalog, supabaseFetch, SUPABASE_URL } from "@/lib/catalog";
import { kitchenProducts } from "@/lib/kitchen";
import { apronProducts } from "@/lib/aprons";
import { DELIVERY } from "@/lib/site";
import type { Product } from "@/lib/products";
import {
  formatOrderMessage,
  isTelegramConfigured,
  sendTelegramMessage,
} from "@/lib/telegram";
import { checkRateLimit, getClientIp, ORDER_RATE_LIMIT } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** Позиция заказа после проверки: название и цена взяты из каталога. */
type OrderItem = {
  uid: number;
  title: string;
  qty: number;
  price: number;
  options: Record<string, string>;
};

/** Позиция, как её прислал клиент: доверяем только uid, количеству и опциям. */
type IncomingItem = {
  uid: number;
  qty: number;
  color: string | null;
  size: string | null;
};

/** Тело POST /api/order. */
type OrderPayload = {
  name?: unknown;
  contact?: unknown;
  method?: unknown;
  message?: unknown;
  address?: unknown;
  payment?: unknown;
  delivery?: unknown;
  items?: unknown;
  lang?: unknown;
};

/** Обрезает и проверяет строку; возвращает null, если значение не строка или пустое. */
function cleanString(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > maxLength) return null;
  return trimmed;
}

/** Проверяет состав заказа; null — формат невалиден. */
function parseIncomingItems(value: unknown): IncomingItem[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) return null;
  const items: IncomingItem[] = [];
  for (const raw of value) {
    if (typeof raw !== "object" || raw === null) return null;
    const item = raw as Record<string, unknown>;
    const uid = Number(item.uid);
    const qty = Math.floor(Number(item.qty));
    if (!Number.isFinite(uid) || !Number.isFinite(qty) || qty <= 0 || qty > 99) {
      return null;
    }
    const options =
      typeof item.options === "object" && item.options !== null
        ? (item.options as Record<string, unknown>)
        : {};
    items.push({
      uid,
      qty,
      color: typeof options.color === "string" ? options.color.slice(0, 100) : null,
      size: typeof options.size === "string" ? options.size.slice(0, 100) : null,
    });
  }
  return items;
}

/** Каталог по uid: товары из Supabase плюс статические разделы. */
async function buildCatalogIndex(): Promise<Map<number, Product>> {
  const index = new Map<number, Product>();
  const catalog = await getCatalog();
  for (const product of [...catalog, ...kitchenProducts, ...apronProducts]) {
    index.set(Number(product.uid), product);
  }
  return index;
}

/** Цена позиции: цена выбранного размера, иначе базовая цена товара. */
function priceFor(product: Product, size: string | null): number {
  if (size) {
    const option = product.sizeOptions?.find((s) => s.label === size);
    if (option) return Number(option.price);
  }
  return Number(product.price);
}

/**
 * POST /api/order — приём заказа с сайта.
 * Тело: { name, contact, method?, message?, address?, payment?, delivery?,
 *         items: [{uid, qty, options?}], lang? }
 * Ответ: { ok: true, id } или { ok: false, error }.
 *
 * Названия, цены и итоговая сумма берутся из каталога на сервере; суммы из тела
 * запроса игнорируются. Запись идёт под service_role (см. lib/catalog.ts).
 */
export async function POST(request: Request) {
  // Лимит запросов — до чтения тела.
  const ip = getClientIp(request);
  const { allowed, retryAfter } = checkRateLimit(
    `order:${ip}`,
    ORDER_RATE_LIMIT.limit,
    ORDER_RATE_LIMIT.windowSec,
  );
  if (!allowed) {
    return Response.json(
      { ok: false, error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  let body: OrderPayload;
  try {
    body = (await request.json()) as OrderPayload;
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const name = cleanString(body.name, 200);
  const contact = cleanString(body.contact, 200);
  const method = cleanString(body.method, 50);
  const message = cleanString(body.message, 5000);
  const address = cleanString(body.address, 500);
  const paymentRaw = cleanString(body.payment, 20);
  const deliveryRaw = cleanString(body.delivery, 20);
  const payment = paymentRaw === "card" || paymentRaw === "cash" ? paymentRaw : null;
  const delivery =
    deliveryRaw === "courier" || deliveryRaw === "pickup" ? deliveryRaw : null;
  const incoming = parseIncomingItems(body.items);
  const lang = cleanString(body.lang, 10) === "ro" ? "ro" : "ru";

  // Обязательные поля: имя, контакт и хотя бы одна позиция в корзине.
  if (!name || !contact || !incoming) {
    return Response.json({ ok: false, error: "validation_failed" }, { status: 400 });
  }

  if (!SUPABASE_URL) {
    // Ключей Supabase нет — БД недоступна, но сайт продолжает работать.
    return Response.json(
      { ok: false, error: "supabase_not_configured" },
      { status: 503 },
    );
  }

  const items: OrderItem[] = [];
  try {
    const index = await buildCatalogIndex();
    for (const raw of incoming) {
      const product = index.get(raw.uid);
      if (!product) {
        console.error(`[api/order] неизвестный товар uid=${raw.uid}`);
        return Response.json({ ok: false, error: "unknown_item" }, { status: 400 });
      }
      items.push({
        uid: Number(product.uid),
        title: product.title,
        qty: raw.qty,
        price: priceFor(product, raw.size),
        options: {
          ...(raw.color ? { color: raw.color } : {}),
          ...(raw.size ? { size: raw.size } : {}),
        },
      });
    }
  } catch (err) {
    console.error("[api/order] не удалось прочитать каталог:", err);
    return Response.json({ ok: false, error: "catalog_error" }, { status: 500 });
  }

  const itemsTotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryPrice =
    delivery === "courier" && itemsTotal < DELIVERY.freeFrom ? DELIVERY.price : 0;
  const total = itemsTotal + deliveryPrice;

  try {
    const id = crypto.randomUUID();
    const res = await supabaseFetch("/rest/v1/orders", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        id,
        name,
        contact,
        method: method ?? null,
        message: message ?? null,
        address: address ?? null,
        payment,
        delivery,
        total,
        currency: "MDL",
        lang,
        items,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[api/order] ошибка записи в orders:", res.status, detail);
      return Response.json({ ok: false, error: "db_error" }, { status: 500 });
    }

    // Уведомление в Telegram (если настроено): отправка после успешной записи
    // в БД, таймаут 8 с. Ошибка отправки не роняет приём заказа.
    if (isTelegramConfigured()) {
      const tgResult = await sendTelegramMessage(
        formatOrderMessage({
          id,
          name,
          contact,
          method,
          message,
          address,
          payment,
          delivery,
          items,
          total,
          deliveryPrice,
          currency: "MDL",
          lang,
        }),
      );
      if (!tgResult.ok) {
        console.error("[api/order] заказ #" + id + " сохранён, но уведомление в Telegram не ушло:", tgResult.error);
      }
    }

    return Response.json({ ok: true, id });
  } catch (err) {
    console.error("[api/order] непредвиденная ошибка:", err);
    return Response.json({ ok: false, error: "internal_error" }, { status: 500 });
  }
}
