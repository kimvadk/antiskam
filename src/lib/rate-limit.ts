// Ограничение: не больше LIMIT проверок в минуту с одного устройства.
// Зачем: чтобы бот или один человек не израсходовал дневной лимит Gemini
// и сайт не перестал работать у остальных.
//
// «Устройство» узнаём по IP-адресу (его сообщает Vercel). У людей из одной
// домашней сети Wi‑Fi адрес общий — поэтому лимит выбран с запасом.
//
// Счётчик хранится в памяти сервера. На Vercel может работать несколько копий
// сервера одновременно, и у каждой свой счётчик — поэтому это простая защита
// от массовых запросов, а не абсолютный замок. Тексты сообщений здесь не хранятся.
import "server-only";

export const LIMIT = 6; // проверок
export const WINDOW_MS = 60_000; // за одну минуту

const hits = new Map<string, number[]>(); // адрес → время последних проверок
let lastCleanup = Date.now();

// Достаём адрес устройства из заголовков, которые ставит Vercel.
export function clientKey(request: Request): string {
  const realIp = request.headers.get("x-real-ip");
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return realIp || forwarded || "local"; // на своём компьютере адреса нет — общий ключ
}

// Можно ли сейчас проверить? Если нет — через сколько секунд можно.
export function takeSlot(key: string): { ok: true } | { ok: false; retryAfter: number } {
  const now = Date.now();
  cleanup(now);

  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(key, recent);
    const retryAfter = Math.ceil((recent[0] + WINDOW_MS - now) / 1000);
    return { ok: false, retryAfter: Math.max(retryAfter, 1) };
  }
  recent.push(now);
  hits.set(key, recent);
  return { ok: true };
}

// Раз в минуту выбрасываем старые записи, чтобы память не росла.
function cleanup(now: number) {
  if (now - lastCleanup < WINDOW_MS) return;
  lastCleanup = now;
  for (const [key, times] of hits) {
    if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
}
