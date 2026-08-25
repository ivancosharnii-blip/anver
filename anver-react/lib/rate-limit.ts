/**
 * lib/rate-limit.ts — rate-limit на основе памяти процесса (fixed window).
 * Простой лимитер запросов на основе памяти процесса.
 *
 * Счётчики хранятся в оперативной памяти процесса (Map) — они сбрасываются
 * при перезапуске и не разделяются между инстансами. Для текущего проекта
 * с одним сервером этого достаточно; для нескольких инстансов нужен внешний
 * стор (Redis и т.п.).
 *
 * Не использовать в middleware.ts: middleware работает в Edge-рантайме
 * с отдельной памятью и не разделяет счётчики с роут-хендлерами.
 */

/** Запись окна для одного ключа. */
type Entry = {
  count: number;
  start: number;
  windowMs: number;
};

const store = new Map<string, Entry>();

/** Интервал сборки мусора — не чаще раза в 3 минуты. */
const CLEANUP_INTERVAL_MS = 3 * 60 * 1000;
let lastCleanup = 0;

/**
 * Возвращает IP клиента из заголовков запроса.
 * Читает x-forwarded-for (первый адрес до запятой), затем x-real-ip,
 * иначе "unknown". Вызывается из роут-хендлеров.
 */
export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const xri = req.headers.get("x-real-ip");
  if (xri && xri.trim()) return xri.trim();
  return "unknown";
}

/**
 * Проверяет лимит для ключа по алгоритму фиксированного окна.
 * Первый запрос создаёт запись (count=1, start=now), последующие внутри окна
 * инкрементируют счётчик; после истечения окна запись сбрасывается.
 * @param key - ключ (например "order:1.2.3.4")
 * @param limit - максимум запросов в окне
 * @param windowSec - длина окна в секундах
 * @returns allowed — можно ли пропустить запрос, retryAfter — секунд до сброса окна
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowSec: number,
): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  const windowMs = windowSec * 1000;

  // Сборка мусора: удаляем просроченные записи не чаще CLEANUP_INTERVAL_MS.
  if (now - lastCleanup > CLEANUP_INTERVAL_MS) {
    lastCleanup = now;
    for (const [k, entry] of store) {
      if (now - entry.start >= entry.windowMs) {
        store.delete(k);
      }
    }
  }

  const entry = store.get(key);
  if (!entry || now - entry.start >= entry.windowMs) {
    store.set(key, { count: 1, start: now, windowMs });
    return { allowed: true, retryAfter: 0 };
  }

  if (entry.count < limit) {
    entry.count += 1;
    const retryAfter = Math.ceil((entry.windowMs - (now - entry.start)) / 1000);
    return { allowed: true, retryAfter };
  }

  const retryAfter = Math.ceil((entry.windowMs - (now - entry.start)) / 1000);
  return { allowed: false, retryAfter: Math.max(retryAfter, 1) };
}

/**
 * Сбрасывает счётчик для ключа. Используется после успешного входа в админку.
 */
export function resetRateLimit(key: string): void {
  store.delete(key);
}

/** Лимиты: заказы — 5 запросов за 10 минут. */
export const ORDER_RATE_LIMIT = {
  limit: 5,
  windowSec: 10 * 60,
} as const;

/** Лимиты: обратная связь — 5 запросов за 10 минут. */
export const FEEDBACK_RATE_LIMIT = {
  limit: 5,
  windowSec: 10 * 60,
} as const;

/** Лимиты: вход в админку — 10 попыток за 15 минут. */
export const ADMIN_AUTH_RATE_LIMIT = {
  limit: 10,
  windowSec: 15 * 60,
} as const;
