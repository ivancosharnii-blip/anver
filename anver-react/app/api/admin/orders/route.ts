import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseFetch } from "@/lib/catalog";

export const runtime = "nodejs";

/**
 * GET /api/admin/orders?q= — список заказов (поиск по имени покупателя).
 * Параметр q — подстрока имени, регистронезависимо (ilike).
 */
export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  const url = q
    ? `/rest/v1/orders?select=*&order=created_at.desc&limit=100&name=ilike.*${encodeURIComponent(q)}*`
    : "/rest/v1/orders?select=*&order=created_at.desc&limit=100";

  const res = await supabaseFetch(url);
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[api/admin/orders] ошибка чтения:", res.status, detail);
    return NextResponse.json({ error: "Ошибка при чтении заказов" }, { status: 500 });
  }

  const orders = await res.json();
  return NextResponse.json({ orders });
}
