// «Вы смотрели»: последние открытые товары в localStorage.

const KEY = "anver-recent";
export const RECENT_EVENT = "anver:recent";
export type RecentEntry = { uid: number; color: string };

export function readRecent(): RecentEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x?.uid === "number").slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function pushRecent(uid: number, color: string) {
  if (typeof window === "undefined") return;
  const next = [{ uid, color }, ...readRecent().filter((x) => !(x.uid === uid && x.color === color))].slice(0, 8);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* приватный режим: просто не запоминаем */
  }
  window.dispatchEvent(new Event(RECENT_EVENT));
}
