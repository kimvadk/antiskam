"use client";

// Экран 3. Результат проверки: риск, подсветка, признаки, что делать, телефоны.

import { useState } from "react";
import RiskBadge from "@/components/RiskBadge";
import HighlightedText from "@/components/HighlightedText";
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

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Результат проверки</h1>

      {/* Две колонки одинаковой высоты: последняя карточка в каждой колонке
          растягивается до низа, поэтому пустого места под карточками нет. */}
      <div className="grid gap-6 md:grid-cols-[3fr_2fr]">
        {/* Левая колонка: сообщение и признаки */}
        <div className="flex flex-col gap-6 md:*:last:flex-1">
          <section
            className={`rounded-3xl border border-l-[12px] border-line bg-white p-6 ${STRIPE[result.risk]}`}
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
            <section className="rounded-3xl border border-line bg-white p-6">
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

          {/* При низком риске «Что насторожило» нет — ставим сюда «Расскажите близким». */}
          {calm && <ShareCard />}
        </div>

        {/* Правая колонка: что делать, кнопка, а при риске — телефоны и «Расскажите близким». */}
        <div className="flex flex-col gap-6">
          <section
            className={`rounded-3xl p-6 ${calm ? "border border-line bg-white" : "bg-navy text-white"} ${calm ? "md:flex-1" : ""}`}
          >
            <h2 className="text-2xl font-bold">{calm ? "Что дальше" : "Что делать сейчас"}</h2>
            <ol className="mt-4 space-y-4 text-xl">
              {result.steps.map((step, i) => (
                <li key={i}>
                  {i + 1}. {step}
                </li>
              ))}
            </ol>
          </section>

          <button
            type="button"
            onClick={onReset}
            className="w-full rounded-2xl border-2 border-navy bg-white px-8 py-4 text-2xl font-semibold text-navy transition-colors hover:bg-navy hover:text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Проверить другое сообщение
          </button>

          {!calm && (
            <>
              <section className="rounded-3xl border border-line bg-white p-6">
                <h2 className="text-2xl font-bold">Телефоны помощи</h2>
                <ul className="mt-3 space-y-1 text-xl text-ink-soft">
                  <li>
                    Полиция: <b className="text-ink">102</b>
                  </li>
                  <li>
                    Единый номер помощи: <b className="text-ink">116</b>
                  </li>
                  <li>Банк: номер на обороте карты</li>
                </ul>
              </section>
              <ShareCard className="md:flex-1" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ShareCard({ className = "" }: { className?: string }) {
  return (
    <section className={`rounded-3xl border border-line bg-white p-6 ${className}`}>
      <h2 className="text-2xl font-bold">Расскажите близким</h2>
      <p className="mt-3 text-xl text-ink-soft">
        Отправьте ссылку на Антискам родным, которым тоже могут написать.
      </p>
      <ShareButton />
    </section>
  );
}

// Делимся только ссылкой на сайт — без текста проверенного сообщения.
function ShareButton() {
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
