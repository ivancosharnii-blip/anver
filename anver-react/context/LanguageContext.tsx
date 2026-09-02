"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { dictionaries, LANG_STORAGE_KEY, resolveKey, type Dict, type Lang } from "@/lib/i18n";

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
  dict: Dict;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = LANG_STORAGE_KEY;

// Fallback для первого визита без cookie: читает localStorage и язык браузера.
// Вызывается только после гидратации (в useEffect), чтобы сервер и клиент
// отрендерили одинаковую разметку и не было "Hydration failed".
function getInitialLang(): Lang {
  if (typeof window === "undefined") return "ru";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "ru" || stored === "ro") return stored;
  // fallback: язык браузера (румынский/молдавский → ro)
  const nav = window.navigator.language?.toLowerCase() ?? "";
  if (nav.startsWith("ro") || nav.startsWith("mo")) return "ro";
  return "ru";
}

export function LanguageProvider({
  children,
  initialLang = "ru" as Lang,
}: {
  children: ReactNode;
  initialLang?: Lang;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  // После гидратации: если cookie отсутствует, откатываемся на localStorage / navigator.
  // Когда cookie есть, уважаем значение с сервера и ничего не меняем.
  useEffect(() => {
    const hasCookie = document.cookie
      .split("; ")
      .some((c) => c.startsWith(`${STORAGE_KEY}=`));
    if (hasCookie) return;
    const fallback = getInitialLang();
    if (fallback !== initialLang) setLangState(fallback);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, lang);
    // Cookie — чтобы сервер (generateMetadata / SEO) знал язык.
    document.cookie = `${STORAGE_KEY}=${lang}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<LanguageContextValue>(() => {
    const dict = dictionaries[lang];
    const t = (key: string) => resolveKey(dict, key) ?? key;
    const setLang = (next: Lang) => setLangState(next);
    return { lang, setLang, t, dict };
  }, [lang]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLang(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
