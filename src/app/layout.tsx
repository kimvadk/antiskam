import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

// Мягкий шрифт с поддержкой русских букв.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Антискам — проверка подозрительных сообщений",
  description:
    "Получили странное сообщение или звонок? Проверьте его и узнайте, что делать.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
