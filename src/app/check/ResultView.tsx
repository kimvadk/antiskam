"use client";

// Экран 3. Результат проверки: риск, подсветка, признаки, что делать, телефоны.

import { useState } from "react";
import RiskBadge from "@/components/RiskBadge";
import HighlightedText from "@/components/HighlightedText";
import FeedbackLink from "@/components/FeedbackLink";
import ReportActions from "./ReportActions";
import type { CheckResult, RiskLevel } from "@/lib/check-types";

// Цвет полосы слева у карточки с сообщением — как у плашки риска.
const STRIPE: Record<RiskLevel, string> = {
  high: "border-l-risk-high",
  medium: "border-l-risk-medium",
  low: "border-l-risk-low",
};

export default function ResultView({
  result,
  onReset,
}: {
  result: CheckResult;
  onReset: () => void;
}) {
  // При низком риске экран спокойный: без «тревожного» блока и телефонов полиции.
  const calm = result.risk === "low";
  // Время проверки — момент, когда появился результат (для отчёта).
  const [checkedAt] = useState(() => new Date());

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Результат проверки</h1>

      {/* На компьютере — две колонки (слева сообщение и признаки, справа «Что делать»).
          На телефоне колонки «растворяются» (contents), и карточки встают одна под другой
          в порядке order-1…order-6: риск и сообщение → что делать → что насторожило →
          поделиться → «Проверить другое» → отчёт. На компьютере order сбрасывается. */}
      <div className="grid items-start gap-6 md:grid-cols-[3fr_2fr]">
        {/* Левая колонка: сообщение и признаки */}
        <div className="contents md:flex md:flex-col md:gap-6">
          <section
            className={`order-1 rounded-3xl border border-l-[12px] border-line bg-white p-6 md:order-none ${STRIPE[result.risk]}`}
          >
            <RiskBadge risk={result.risk} />
            <p className="mt-3 text-xl text-ink-soft">{result.summary}</p>
            {/* Текст человека — в отдельной светлой рамке с подписью. */}
            <figure className="mt-5 rounded-2xl bg-page/40 p-5">
              <figcaption className="mb-2 text-lg font-semibold text-ink-soft">
                Ваше сообщение
              </figcaption>
              <HighlightedText text={result.shownText} quotes={result.signals.map((s) => s.quote)} />
            </figure>
          </section>

          {result.signals.length > 0 && (
            <section className="order-3 rounded-3xl border border-line bg-white p-6 md:order-none">
              <h2 className="text-2xl font-bold">Что насторожило</h2>
              <ol className="mt-4 space-y-3 text-xl">
                {result.signals.map((signal, i) => (
                  <li key={i}>
                    <b>
                      {i + 1}. {signal.title}.
                    </b>{" "}
                    <span className="text-ink-soft">{signal.explanation}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* При низком риске «Что насторожило» нет — ставим сюда карточку «Расскажите близким»,
              а при риске — компактную кнопку под признаками. */}
          <div className="order-4 md:order-none">
            {calm ? <ShareCard /> : <ShareButton compact />}
          </div>
        </div>

        {/* Правая колонка: что делать (с телефонами), кнопка «Проверить другое», отчёт. */}
        <div className="contents md:flex md:flex-col md:gap-6">
          <section
            className={`order-2 rounded-3xl p-6 md:order-none ${calm ? "border border-line bg-white" : "bg-navy text-white"}`}
          >
            <h2 className="text-2xl font-bold">{calm ? "Что дальше" : "Что делать сейчас"}</h2>
            <ol className="mt-4 space-y-4 text-xl">
              {result.steps.map((step, i) => (
                <li key={i}>
                  {i + 1}. {step}
                </li>
              ))}
            </ol>

            {/* Телефоны помощи — прямо в блоке «Что делать»: так они рядом с шагами
                и не нужна отдельная карточка. */}
            {!calm && (
              <div className="mt-6 border-t border-white/30 pt-5">
                <h3 className="text-xl font-bold">Куда звонить</h3>
                <ul className="mt-2 space-y-1 text-xl">
                  <li>
                    Полиция: <b>102</b>
                  </li>
                  <li>
                    Единый номер помощи: <b>116</b>
                  </li>
                  <li>Банк: номер на обороте карты</li>
                </ul>
              </div>
            )}
          </section>

          <button
            type="button"
            onClick={onReset}
            className="order-5 w-full rounded-2xl border-2 border-navy bg-white px-8 py-4 text-2xl font-semibold text-navy transition-colors hover:bg-navy hover:text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent md:order-none"
          >
            Проверить другое сообщение
          </button>

          {/* Сохранить / поделиться / скопировать отчёт — всё в браузере. */}
          <div className="order-6 md:order-none">
            <ReportActions result={result} checkedAt={checkedAt} />
          </div>
        </div>
      </div>

      {/* Под результатом — просьба оставить отзыв (нужна для KPI 1 и KPI 3). */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white p-6">
        <div>
          <h2 className="text-2xl font-bold">Помогла ли проверка?</h2>
          <p className="mt-1 text-xl text-ink-soft">
            Ответьте на пару вопросов — это поможет сделать Антискам лучше.
          </p>
        </div>
        <FeedbackLink big />
      </section>
    </div>
  );
}

function ShareCard() {
  return (
    <section className="rounded-3xl border border-line bg-white p-6">
      <h2 className="text-2xl font-bold">Расскажите близким</h2>
      <p className="mt-3 text-xl text-ink-soft">
        Отправьте ссылку на Антискам родным, которым тоже могут написать.
      </p>
      <ShareButton />
    </section>
  );
}

// Делимся только ссылкой на сайт — без текста проверенного сообщения.
function ShareButton({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.origin;
    const data = {
      title: "Антискам",
      text: "Проверьте подозрительное сообщение или звонок:",
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // человек закрыл окно «Поделиться» — ничего страшного
    }
  }

  // Компактный вариант — спокойная кнопка без карточки (под «Что насторожило»).
  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={share}
          className="rounded-2xl border border-line bg-white px-6 py-3 text-xl font-semibold text-ink transition-colors hover:bg-page/40 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span aria-hidden="true">📤 </span>Поделиться сайтом с близкими
        </button>
        <span role="status" className="text-xl text-ink-soft">
          {copied ? "Ссылка скопирована" : ""}
        </span>
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={share}
        className="rounded-2xl bg-navy px-6 py-3 text-xl font-semibold text-white transition-colors hover:bg-navy-dark focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Поделиться сайтом
      </button>
      <span role="status" className="text-xl text-ink-soft">
        {copied ? "Ссылка скопирована" : ""}
      </span>
    </div>
  );
}
