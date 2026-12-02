"use client";

// Переключает экран: сначала форма проверки, после ответа — результат.
// Данные живут только в памяти вкладки и исчезают при обновлении страницы.

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import type { CheckResult } from "@/lib/check-types";
import CheckForm from "./CheckForm";
import ResultView from "./ResultView";

const backLink = "underline-offset-4 hover:underline";

export default function CheckScreen() {
  const [checked, setChecked] = useState<CheckResult | null>(null);

  function showResult(result: CheckResult) {
    setChecked(result);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function reset() {
    setChecked(null);
    window.scrollTo({ top: 0, behavior: "instant" });
    // После возврата ставим курсор в поле, чтобы сразу вставить новый текст.
    setTimeout(() => document.getElementById("message")?.focus(), 0);
  }

  return (
    <>
      <Header
        right={
          checked ? (
            <button type="button" onClick={reset} className={backLink}>
              <span aria-hidden="true">←</span> Проверить другое
            </button>
          ) : (
            <Link href="/" className={backLink}>
              <span aria-hidden="true">←</span> Назад
            </Link>
          )
        }
      />

      <main className="mx-auto w-[calc(100%-3rem)] max-w-[1600px] flex-1 pb-16 lg:w-4/5">
        {checked ? (
          <ResultView result={checked} onReset={reset} />
        ) : (
          <FormScreen onResult={showResult} />
        )}
      </main>
    </>
  );
}

function FormScreen({ onResult }: { onResult: (r: CheckResult) => void }) {
  return (
    <>
      <h1 className="text-4xl font-bold md:text-5xl">Проверка сообщения</h1>
      <p className="mt-3 text-2xl text-ink-soft">
        Вставьте текст и, если был звонок, коротко опишите его.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-[3fr_2fr]">
        <CheckForm onResult={onResult} />

        <aside className="space-y-6">
          <div className="rounded-3xl border border-line bg-white p-6">
            <h2 className="text-2xl font-bold">Что можно проверить</h2>
            <ul className="mt-3 space-y-2 text-xl text-ink-soft">
              <li>✉️ SMS или сообщение из WhatsApp</li>
              <li>📞 Звонок: опишите, что сказали</li>
              <li>🖼️ Скриншот переписки</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-line bg-white p-6">
            <h2 className="text-2xl font-bold">Как мы бережём ваши данные</h2>
            <p className="mt-3 text-xl text-ink-soft">
              Сообщение не сохраняется. Мы не открываем ссылки из него. Результат —
              подсказка, а не гарантия.
            </p>
          </div>
        </aside>
      </div>

      <ol className="mt-10 grid gap-4 rounded-3xl border border-line bg-white p-6 text-xl md:grid-cols-3">
        <li>
          <b>1.</b> <span className="text-ink-soft">Вставьте</span>
        </li>
        <li>
          <b>2.</b> <span className="text-ink-soft">Нажмите «Проверить»</span>
        </li>
        <li>
          <b>3.</b> <span className="text-ink-soft">Получите результат и шаги</span>
        </li>
      </ol>
    </>
  );
}
