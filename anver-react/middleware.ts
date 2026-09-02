import { NextRequest, NextResponse } from "next/server";
import { checkAdmin } from "./lib/admin-auth";

// Проверка токена использует ADMIN_SESSION_SECRET (см. lib/admin-auth.ts).

/**
 * Защита админки: /admin/* (кроме /admin/login) и /api/admin/*.
 * Cookie anver_admin проверяется как подписанный токен (HMAC, 7 дней).
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Роут входа сам выдаёт cookie — не защищаем его.
  if (pathname === "/api/admin/auth") return NextResponse.next();

  const isAdminApi = pathname.startsWith("/api/admin");
  const isAdminPage =
    pathname.startsWith("/admin") && !pathname.startsWith("/admin/login");
  if (!isAdminApi && !isAdminPage) return NextResponse.next();

  const ok = await checkAdmin(req);

  if (ok) return NextResponse.next();

  if (isAdminApi) {
    return NextResponse.json(
      { error: "Требуется вход в админку" },
      { status: 401 },
    );
  }
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
