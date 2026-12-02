// Серверный маршрут POST /api/check.
// Браузер присылает сюда текст и/или скриншот, сервер спрашивает Gemini и возвращает JSON.
// Ни текст, ни картинка нигде не сохраняются и не пишутся в логи.

import { checkMessage, ConfigError, NoMessageError } from "@/lib/gemini";
import { clientKey, takeSlot } from "@/lib/rate-limit";
import {
  IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_LENGTH,
  type CheckError,
  type ImagePayload,
} from "@/lib/check-types";

// Скриншоту может понадобиться больше времени (в секундах; учитывается на Vercel).
export const maxDuration = 60;

function fail(status: number, error: string) {
  return Response.json({ error } satisfies CheckError, { status });
}

export async function POST(request: Request) {
  let body: { text?: unknown; image?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail(400, "Не удалось прочитать запрос. Обновите страницу и попробуйте снова.");
  }

  const text = typeof body?.text === "string" ? body.text : "";

  // Проверяем картинку, если она есть.
  let image: ImagePayload | undefined;
  if (body?.image !== undefined && body.image !== null) {
    const raw = body.image as { mimeType?: unknown; data?: unknown };
    if (
      typeof raw.mimeType !== "string" ||
      typeof raw.data !== "string" ||
      !IMAGE_TYPES.includes(raw.mimeType)
    ) {
      return fail(400, "Этот файл не подходит. Прикрепите картинку JPG, PNG или WebP.");
    }
    // base64 занимает примерно на треть больше места, чем сама картинка.
    if ((raw.data.length * 3) / 4 > MAX_IMAGE_BYTES) {
      return fail(400, "Скриншот слишком большой. Попробуйте другой или обрежьте его.");
    }
    image = { mimeType: raw.mimeType, data: raw.data };
  }

  if (!image && text.trim() === "") {
    return fail(400, "Вставьте текст сообщения, опишите звонок или прикрепите скриншот.");
  }
  if (text.length > MAX_LENGTH) {
    return fail(
      400,
      `Текст слишком длинный: ${text.length} из ${MAX_LENGTH} символов. Оставьте самое важное.`,
    );
  }

  // Не больше LIMIT проверок в минуту с одного устройства. Считаем только
  // настоящие проверки (после проверок выше), чтобы ошибки ввода не «съедали» попытки.
  const slot = takeSlot(clientKey(request));
  if (!slot.ok) {
    return Response.json(
      {
        error: `Слишком много проверок подряд. Подождите ${slot.retryAfter} сек. и попробуйте снова.`,
      } satisfies CheckError,
      { status: 429, headers: { "Retry-After": String(slot.retryAfter) } },
    );
  }

  try {
    // Для тестового прогона на своём компьютере можно указать модель
    // заголовком x-test-model. На опубликованном сайте это не работает.
    const testModel =
      process.env.NODE_ENV === "development"
        ? request.headers.get("x-test-model") ?? undefined
        : undefined;
    const { result, model } = await checkMessage(text, image, testModel);
    // Какая модель ответила — пригодится для отчёта о точности.
    return Response.json(result, { headers: { "x-model-used": model } });
  } catch (error) {
    if (error instanceof NoMessageError) {
      return fail(
        422,
        "На скриншоте не нашлось сообщения. Прикрепите снимок переписки или SMS — или вставьте текст.",
      );
    }
    if (error instanceof ConfigError) {
      console.error("Проверка не настроена:", error.message);
      return fail(500, "Сервис проверки пока не настроен. Попробуйте позже.");
    }
    // В лог пишем только тип ошибки, без текста и картинки пользователя.
    console.error("Ошибка Gemini:", error instanceof Error ? error.message : String(error));
    return fail(502, "Сервис проверки сейчас не отвечает. Попробуйте ещё раз через минуту.");
  }
}
