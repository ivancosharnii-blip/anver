/**
 * scripts/check-catalog.mjs — проверка каталога перед выкладкой.
 *
 * Что проверяет по каждому товару в Supabase:
 *   1. галерея — непустой массив;
 *   2. каждая ссылка — строка нужного формата (частая порча: лишние кавычки
 *      внутри значения, из-за них <img> молча не грузится);
 *   3. файл реально отдаётся (HTTP 200 и Content-Type image/*).
 *
 * Запуск: npm run check:catalog
 * Код возврата 1, если найдены проблемы — годится для CI.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONCURRENCY = 8;
const TIMEOUT_MS = 20000;

/** Читает .env без внешних зависимостей. Значения наружу не печатаем. */
function readEnv() {
  const out = {};
  for (const file of [".env.local", ".env"]) {
    let raw;
    try {
      raw = readFileSync(join(ROOT, file), "utf8");
    } catch {
      continue;
    }
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && out[m[1]] === undefined) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return out;
}

/** Валидность одной ссылки на фото. Возвращает причину или null. */
function formatProblem(url) {
  if (typeof url !== "string") return "не строка";
  if (url !== url.trim()) return "пробелы по краям";
  if (url.startsWith('"') || url.endsWith('"')) return "лишние кавычки в значении";
  if (url.startsWith("'") || url.endsWith("'")) return "лишние апострофы в значении";
  if (url.startsWith("/")) return null; // локальный файл из /public — не проверяем сетью
  if (!/^https:\/\//.test(url)) return "не начинается с https://";
  return null;
}

/** Проверяет, отдаётся ли файл. Возвращает причину или null. */
async function fetchProblem(url) {
  if (url.startsWith("/")) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { Range: "bytes=0-0" },
      signal: ctrl.signal,
    });
    if (res.status !== 200 && res.status !== 206) return `HTTP ${res.status}`;
    const type = res.headers.get("content-type") ?? "";
    if (!type.startsWith("image/") && !type.startsWith("video/")) {
      return `не картинка (${type || "без типа"})`;
    }
    return null;
  } catch {
    return "сеть недоступна / таймаут";
  } finally {
    clearTimeout(timer);
  }
}

/** Выполняет задачи пачками по CONCURRENCY штук. */
async function runPool(tasks) {
  const results = [];
  for (let i = 0; i < tasks.length; i += CONCURRENCY) {
    results.push(...(await Promise.all(tasks.slice(i, i + CONCURRENCY).map((t) => t()))));
  }
  return results;
}

async function main() {
  const env = readEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("Не найдены NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY в .env");
    process.exit(1);
  }

  const res = await fetch(`${url}/rest/v1/products?select=id,uid,title,fabric,gallery&order=id`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) {
    console.error(`Не удалось прочитать каталог: HTTP ${res.status}`);
    process.exit(1);
  }
  const products = await res.json();
  if (!Array.isArray(products)) {
    console.error("Каталог вернулся не массивом");
    process.exit(1);
  }

  console.log(`Проверяю ${products.length} товаров…\n`);

  const problems = [];
  let checked = 0;

  for (const p of products) {
    const gallery = Array.isArray(p.gallery) ? p.gallery : [];
    const label = `id ${p.id} · ${p.title} (${p.fabric || "без ткани"})`;

    if (gallery.length === 0) {
      problems.push({ label, index: "-", url: "-", reason: "пустая галерея" });
      console.log(`  ✗ ${label} — пустая галерея`);
      continue;
    }

    const bad = [];
    const toFetch = [];
    gallery.forEach((u, i) => {
      const fmt = formatProblem(u);
      if (fmt) bad.push({ index: i, url: String(u).slice(0, 90), reason: fmt });
      else toFetch.push({ index: i, url: u });
    });

    const fetched = await runPool(
      toFetch.map(({ index, url: u }) => async () => {
        const reason = await fetchProblem(u);
        checked++;
        return reason ? { index, url: u.slice(0, 90), reason } : null;
      }),
    );
    for (const f of fetched) if (f) bad.push(f);

    bad.sort((a, b) => a.index - b.index);
    for (const b of bad) problems.push({ label, ...b });

    const mark = bad.length === 0 ? "✓" : "✗";
    console.log(`  ${mark} ${label} — фото ${gallery.length}, проблем ${bad.length}`);
  }

  console.log("");
  if (problems.length === 0) {
    console.log(`Всё в порядке: проверено ${checked} ссылок, проблем нет.`);
    return;
  }

  console.log(`НАЙДЕНО ПРОБЛЕМ: ${problems.length}
`);
  const groups = new Map();
  for (const pr of problems) {
    const gk = `${pr.label}||${pr.reason}`;
    if (!groups.has(gk)) groups.set(gk, { label: pr.label, reason: pr.reason, items: [] });
    groups.get(gk).items.push(pr);
  }
  for (const g of groups.values()) {
    console.log(`  ${g.label}`);
    const nums = g.items.map((i) => i.index);
    const shown = nums.slice(0, 10).join(", #");
    const rest = nums.length > 10 ? ` и ещё ${nums.length - 10}` : "";
    console.log(`    ${g.reason} — ${g.items.length} шт. (фото #${shown}${rest})`);
    console.log(`    пример: ${g.items[0].url}`);
    console.log("");
  }
  process.exitCode = 1;
}

main().catch((err) => {
  console.error("Непредвиденная ошибка:", err?.message ?? err);
  process.exit(1);
});
