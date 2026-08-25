/**
 * lib/admin-auth.ts — аутентификация админки на подписанных токенах.
 *
 * После успешного входа клиенту выставляется httpOnly-cookie с токеном вида
 * `timestamp.nonce.signature`, где signature = HMAC-SHA-256(secret, timestamp.nonce).
 * Токен живёт 7 дней, само-достаточен (без хранения в БД) и проверяется
 * в middleware и в роут-хендлерах. Смена ADMIN_SESSION_SECRET инвалидирует все сессии.
 *
 * Модуль импортируется middleware.ts (Edge runtime), поэтому используется только
 * Web Crypto (crypto.subtle, crypto.getRandomValues).
 */
import { NextRequest, NextResponse } from "next/server";

export const ADMIN_COOKIE = "anver_admin";

/** Время жизни сессии — 7 дней в миллисекундах. */
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Кодирует байты в base64url (без паддинга, безопасно для cookie).
 */
function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary);
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

/**
 * Декодирует base64url в байты.
 */
function base64UrlDecode(str: string): Uint8Array {
  let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4;
  if (pad) b64 += "=".repeat(4 - pad);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Сравнение байтов за константное время (XOR + OR, без раннего возврата).
 */
function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

/**
 * HMAC-SHA-256 подписи для строки data ключом secret.
 */
async function hmacSign(secret: string, data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return new Uint8Array(sig);
}

/**
 * Выпускает подписанный токен: `timestamp.nonce.signature`.
 * Nonce — 16 случайных байт в base64url, timestamp — миллисекунды эпохи.
 */
export async function issueAdminToken(): Promise<string> {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET не задан");
  const timestamp = Date.now().toString();
  const nonceBytes = new Uint8Array(16);
  crypto.getRandomValues(nonceBytes);
  const nonce = base64UrlEncode(nonceBytes);
  const data = `${timestamp}.${nonce}`;
  const sig = base64UrlEncode(await hmacSign(secret, data));
  return `${data}.${sig}`;
}

/**
 * Проверяет подпись и срок жизни токена (не старше 7 дней).
 */
export async function verifyAdminToken(token: string): Promise<boolean> {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [tsStr, nonce, sigB64] = parts;
  const ts = Number(tsStr);
  if (!Number.isFinite(ts)) return false;
  const now = Date.now();
  // Небольшой допуск на расхождение часов — 1 минута в будущее.
  if (ts > now + 60 * 1000) return false;
  if (now - ts > TOKEN_TTL_MS) return false;
  if (!nonce) return false;
  const data = `${tsStr}.${nonce}`;
  let expectedSig: Uint8Array;
  let providedSig: Uint8Array;
  try {
    expectedSig = await hmacSign(secret, data);
    providedSig = base64UrlDecode(sigB64);
  } catch {
    return false;
  }
  return constantTimeEqual(expectedSig, providedSig);
}

export async function checkAdmin(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return verifyAdminToken(token);
}

/** 401-ответ, если не авторизован; null, если ок. */
export async function requireAdmin(
  req: NextRequest,
): Promise<NextResponse | null> {
  if (await checkAdmin(req)) return null;
  return NextResponse.json(
    { error: "Требуется вход в админку" },
    { status: 401 },
  );
}
