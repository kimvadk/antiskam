import type { Metadata } from "next";
import CheckScreen from "./CheckScreen";

export const metadata: Metadata = {
  title: "Проверка сообщения — Антискам",
};

// Экран 2 (проверка) и экран 3 (результат) — на одной странице /check.
export default function CheckPage() {
  return <CheckScreen />;
}
