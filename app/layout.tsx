import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ЕмПолезно — Правильное питание. Персонально для тебя",
  description:
    "Подбирай блюда под свои цели, следи за балансом питания и заказывай свежую еду с доставкой.",
  applicationName: "ЕмПолезно",
  keywords: [
    "правильное питание",
    "здоровая еда",
    "персональное питание",
    "доставка еды",
    "КБЖУ"
  ],
  openGraph: {
    title: "ЕмПолезно — питание под твои цели",
    description: "Правильное питание. Персонально для тебя.",
    locale: "ru_RU",
    type: "website"
  }
};

export const viewport: Viewport = {
  themeColor: "#111411",
  colorScheme: "dark"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
