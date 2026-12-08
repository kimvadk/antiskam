// Текст отчёта о проверке. Собирается только в браузере из того, что уже
// показано на экране: на сервер ничего не отправляется и нигде не хранится.
// Скриншот в отчёт не входит — только текст результата.

import type { CheckResult, RiskLevel } from "./check-types";

const RISK_LABELS: Record<RiskLevel, string> = {
  high: "Высокий риск",
  medium: "Средний риск",
  low: "Низкий риск",
};

export function buildReport(result: CheckResult, checkedAt: Date): string {
  const when = checkedAt.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const signals =
    result.signals.length > 0
      ? result.signals.map((s, i) => `${i + 1}. ${s.title}. ${s.explanation}`)
      : ["Явных признаков не найдено."];

  const stepsTitle = result.risk === "low" ? "Что дальше:" : "Что делать сейчас:";
  const steps = result.steps.map((s, i) => `${i + 1}. ${s}`);

  return [
    "АНТИСКАМ — отчёт о проверке",
    `Дата и время проверки: ${when}`,
    "",
    "Проверенное сообщение:",
    result.shownText,
    "",
    `Уровень риска: ${RISK_LABELS[result.risk]}`,
    result.summary,
    "",
    "Что насторожило:",
    ...signals,
    "",
    stepsTitle,
    ...steps,
    "",
    "Куда звонить:",
    "Полиция: 102",
    "Единый номер помощи: 116",
    "Банк: номер на обороте карты",
    "",
    "Это подсказка, а не вердикт",
    "",
  ].join("\n");
}

// Имя файла: antiskam-otchet-2026-12-08-14-05.txt
export function reportFileName(checkedAt: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const d = checkedAt;
  return `antiskam-otchet-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}-${pad(d.getMinutes())}.txt`;
}
