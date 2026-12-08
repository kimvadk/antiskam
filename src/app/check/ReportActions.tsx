"use client";

// Кнопки «Сохранить отчёт» / «Поделиться» / «Скопировать отчёт».
// Всё происходит в браузере: отчёт собирается из результата на экране
// и никуда не отправляется.
//
// На компьютере — скачивание .txt файла.
// На телефоне (или если браузер не умеет скачивать) — системное меню
// «Поделиться» и копирование в буфер обмена.

import { useState } from "react";
import type { CheckResult } from "@/lib/check-types";
import { buildReport, reportFileName } from "@/lib/report";

type Mode = { download: boolean; share: boolean; copy: boolean };

// Что умеет этот браузер. Экран результата появляется только после нажатия
// «Проверить», то есть уже в браузере — поэтому window здесь всегда есть.
function detectMode(): Mode {
  const phone =
    window.matchMedia("(pointer: coarse)").matches ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const canDownload = "download" in document.createElement("a");
  return {
    download: canDownload && !phone,
    share: typeof navigator.share === "function",
    copy: Boolean(navigator.clipboard?.writeText),
  };
}

const primaryBtn =
  "w-full rounded-2xl bg-navy px-6 py-4 text-xl font-semibold text-white transition-colors hover:bg-navy-dark focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent";
const secondaryBtn =
  "w-full rounded-2xl border-2 border-navy bg-white px-6 py-4 text-xl font-semibold text-navy transition-colors hover:bg-page/40 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function ReportActions({
  result,
  checkedAt,
}: {
  result: CheckResult;
  checkedAt: Date;
}) {
  const [mode] = useState(detectMode);
  const [status, setStatus] = useState("");

  const report = () => buildReport(result, checkedAt);

  function download() {
    // ﻿ — пометка «текст в UTF‑8», чтобы русские буквы открывались правильно везде.
    const blob = new Blob(["﻿" + report()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = reportFileName(checkedAt);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Отчёт сохранён в папку "Загрузки"');
  }

  async function share() {
    try {
      await navigator.share({ title: "Антискам — отчёт о проверке", text: report() });
      setStatus("Отчёт отправлен");
    } catch (error) {
      // Человек закрыл меню «Поделиться» — это не ошибка, просто ничего не пишем.
      if ((error as Error)?.name !== "AbortError") {
        setStatus("Не получилось открыть меню «Поделиться». Попробуйте «Скопировать отчёт».");
      }
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(report());
      setStatus("Отчёт скопирован — его можно вставить в сообщение или заметку");
    } catch {
      setStatus("Не получилось скопировать отчёт.");
    }
  }

  // Если не умеем ни скачать, ни поделиться, ни скопировать — кнопку не показываем.
  if (!mode.download && !mode.share && !mode.copy) return null;

  return (
    <div className="space-y-3">
      {mode.download ? (
        <button type="button" onClick={download} className={primaryBtn}>
          <span aria-hidden="true">📄 </span>Сохранить отчёт
        </button>
      ) : (
        <>
          {mode.share && (
            <button type="button" onClick={share} className={primaryBtn}>
              <span aria-hidden="true">📤 </span>Поделиться отчётом
            </button>
          )}
          {mode.copy && (
            <button type="button" onClick={copy} className={mode.share ? secondaryBtn : primaryBtn}>
              <span aria-hidden="true">📋 </span>Скопировать отчёт
            </button>
          )}
        </>
      )}
      <p role="status" className="text-center text-lg text-ink-soft empty:hidden">
        {status}
      </p>
    </div>
  );
}
