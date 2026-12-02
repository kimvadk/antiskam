// Готовит скриншот к отправке: уменьшает и сжимает прямо в браузере.
// Так картинка весит меньше (быстрее отправляется) и укладывается в лимиты сервера.

import { MAX_IMAGE_BYTES, type ImagePayload } from "./check-types";

const MAX_SIDE = 2400; // длинная сторона в пикселях — текст остаётся читаемым
const QUALITY = 0.85;

export class ImageError extends Error {}

export async function prepareImage(file: File): Promise<ImagePayload> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ImageError("Не удалось открыть картинку. Попробуйте другой скриншот.");
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageError("Не удалось обработать картинку.");
  ctx.fillStyle = "#fff"; // прозрачный фон PNG делаем белым
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const dataUrl = canvas.toDataURL("image/jpeg", QUALITY);
  const data = dataUrl.slice(dataUrl.indexOf(",") + 1);
  if ((data.length * 3) / 4 > MAX_IMAGE_BYTES) {
    throw new ImageError("Скриншот слишком большой. Попробуйте обрезать его.");
  }
  return { mimeType: "image/jpeg", data };
}
