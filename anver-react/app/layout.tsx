import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Onest, Jost } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import "./rd.css";
import { CartProvider } from "@/context/CartContext";
import { LanguageProvider } from "@/context/LanguageContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileMenu from "@/components/MobileMenu";
import CartDrawer from "@/components/CartDrawer";
import FloatingButtons from "@/components/FloatingButtons";
import AddedToast from "@/components/rd/AddedToast";
import Motion from "@/components/rd/Motion";
import { dictionaries, LANG_STORAGE_KEY, type Lang } from "@/lib/i18n";

// Палитра Е «Молдавский синий» (решение Вани 2026-12-24): текст Onest, заголовки Jost.
// Оба с кириллицей и латинскими диакритиками (румынский ă â î ș ț).
const onest = Onest({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-onest",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});

// Чтение языка из cookie на сервере. Принимаем только "ru" и "ro", иначе "ru".
async function getLanguage(): Promise<Lang> {
  const store = await cookies();
  const raw = store.get(LANG_STORAGE_KEY)?.value;
  if (raw === "ro" || raw === "ru") return raw;
  return "ru";
}

// Awaiting cookies() opts the layout out of static rendering. That is expected;
// the layout must be dynamic so the first HTML already matches the visitor's
// language and we avoid hydration mismatch.
export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLanguage();
  const dict = dictionaries[lang];
  return {
    title: {
      default: dict.seo.homeTitle,
      template: "%s | Anver",
    },
    description: dict.seo.homeDescr,
    icons: {
      icon: [{ url: "/favicon.ico", sizes: "any" }],
    },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = await getLanguage();
  return (
    <html lang={lang} className={`${onest.variable} ${jost.variable}`}>
      <body>
        <LanguageProvider initialLang={lang}>
          <CartProvider>
            <Header />
            <main>{children}</main>
            <Footer />
            <MobileMenu />
            <CartDrawer />
            <AddedToast />
            <Motion />
            <FloatingButtons />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
