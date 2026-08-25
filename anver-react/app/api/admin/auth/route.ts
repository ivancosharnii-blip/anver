import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, issueAdminToken } from "@/lib/admin-auth";
import {
  ADMIN_AUTH_RATE_LIMIT,
  checkRateLimit,
  getClientIp,
  resetRateLimit,
} from "@/lib/rate-limit";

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
 * SHA-256 хеш строки.
 */
async function sha256(str: string): Promise<Uint8Array> {
  const data = new TextEncoder().encode(str);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return new Uint8Array(digest);
}

/** POST /api/admin/auth — вход: { password } → 200 + cookie | 401. */
export async function POST(req: NextRequest) {
  // Лимит попыток входа — до проверки пароля.
  const ip = getClientIp(req);
  const { allowed, retryAfter } = checkRateLimit(
    `admin-auth:${ip}`,
    ADMIN_AUTH_RATE_LIMIT.limit,
    ADMIN_AUTH_RATE_LIMIT.windowSec,
  );
  if (!allowed) {
    return NextResponse.json(
      { error: "Слишком много попыток входа. Попробуйте позже." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const body = await req.json().catch(() => null);
  const password = body?.password;
  const expected = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret) {
    return NextResponse.json(
      { error: "ADMIN_SESSION_SECRET не задан в .env" },
      { status: 500 },
    );
  }

  if (!expected) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD не задан в .env" },
      { status: 500 },
    );
  }

  // Сравнение пароля за константное время: хешируем оба значения SHA-256
  // и сравниваем дайджесты без раннего возврата.
  const passwordStr = typeof password === "string" ? password : "";
  const [hashSubmitted, hashExpected] = await Promise.all([
    sha256(passwordStr),
    sha256(expected),
  ]);
  const hashesEqual = constantTimeEqual(hashSubmitted, hashExpected);
  const isValid = hashesEqual && typeof password === "string" && password.length > 0;

  if (!isValid) {
    return NextResponse.json({ error: "Неверный пароль" }, { status: 401 });
  }

  const token = await issueAdminToken();
  // Успешный вход — сбрасываем счётчик лимитера для этого IP.
  resetRateLimit(`admin-auth:${ip}`);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
