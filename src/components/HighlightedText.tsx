// Показывает текст сообщения и подсвечивает в нём подозрительные фразы.
// Текст выводится как обычный текст: ссылки из сообщения не становятся кликабельными.

type Range = { start: number; end: number };

function findRanges(text: string, quotes: string[]): Range[] {
  const lower = text.toLowerCase();
  const ranges: Range[] = [];
  for (const quote of quotes) {
    const q = quote.trim().toLowerCase();
    if (!q) continue;
    let from = 0;
    let index: number;
    // Подсвечиваем все места, где встречается фраза.
    while ((index = lower.indexOf(q, from)) !== -1) {
      ranges.push({ start: index, end: index + q.length });
      from = index + q.length;
    }
  }
  // Сортируем и склеиваем пересекающиеся куски.
  ranges.sort((a, b) => a.start - b.start);
  const merged: Range[] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
    else merged.push({ ...r });
  }
  return merged;
}

export default function HighlightedText({ text, quotes }: { text: string; quotes: string[] }) {
  const ranges = findRanges(text, quotes);
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach((r, i) => {
    if (r.start > cursor) parts.push(text.slice(cursor, r.start));
    parts.push(
      // Тень того же цвета вместо отступов: фон чуть шире слова,
      // но сам текст не сдвигается, а на переносе строки края ровные.
      <mark
        key={i}
        className="rounded-sm bg-mark text-ink shadow-[0_0_0_3px_var(--color-mark)] box-decoration-clone"
      >
        {text.slice(r.start, r.end)}
      </mark>,
    );
    cursor = r.end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));

  // Кавычки не добавляем: в тексте человека они могут уже быть.
  return <p className="text-xl leading-relaxed break-words whitespace-pre-wrap">{parts}</p>;
}
