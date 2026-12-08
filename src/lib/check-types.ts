// Общий «договор» между страницей и сервером: что отправляем и что получаем.
// Здесь нет секретов, поэтому файл можно использовать и в браузере, и на сервере.

export const MAX_LENGTH = 3000;

// Скриншот: какие форматы принимаем и сколько он может весить после сжатия.
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 МБ
export const MAX_ORIGINAL_IMAGE_BYTES = 20 * 1024 * 1024; // до сжатия — 20 МБ

export type ImagePayload = {
  mimeType: string;
  data: string; // картинка в виде текста (base64)
};

export type CheckRequest = {
  text: string; // может быть пустым, если приложен скриншот
  image?: ImagePayload;
};

export type RiskLevel = "low" | "medium" | "high";

export type Signal = {
  quote: string; // точная цитата из сообщения (для подсветки); может быть пустой
  title: string; // коротко: «Просят код из SMS»
  explanation: string; // почему это настораживает, простыми словами
};

export type CheckResult = {
  risk: RiskLevel;
  summary: string; // спокойная подпись к уровню риска
  signals: Signal[];
  steps: string[]; // «Что делать сейчас»
  shownText: string; // что показать в рамке «Ваше сообщение» (для скриншота — распознанный текст)
  schemes: string[]; // какие схемы нашла проверка (главная и вторая) — нужно для прогона примеров
};

export type CheckError = { error: string };
