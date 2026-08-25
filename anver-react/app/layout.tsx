import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { LanguageProvider } from "@/context/LanguageContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileMenu from "@/components/MobileMenu";
import CartDrawer from "@/components/CartDrawer";
import FloatingButtons from "@/components/FloatingButtons";

// Шрифт Inter (геометричный, чистый, универсальный): кириллица + латиница + латинские диакритики (румынский ă â î ș ț).
const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["500", "600"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Anver — постельное бельё из 100% хлопка",
    template: "%s | Anver",
  },
  description:
    "Постельное бельё ручной работы из 100% хлопка: Ранфорс и Сатин. Сшито в Молдове. Доставка по всей Молдове.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={`${inter.variable} ${lora.variable}`}>
      <body>
        <LanguageProvider>
          <CartProvider>
            <Header />
            <main>{children}</main>
            <Footer />
            <MobileMenu />
            <CartDrawer />
            <FloatingButtons />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
