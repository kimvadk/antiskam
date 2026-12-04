"use client";

// "use client" значит: этот кусок работает в браузере,
// потому что ему нужно реагировать на ввод текста и выбор файла.

import { useEffect, useRef, useState } from "react";
import {
  IMAGE_TYPES,
  MAX_LENGTH,
  MAX_ORIGINAL_IMAGE_BYTES,
  type CheckRequest,
  type CheckResult,
} from "@/lib/check-types";
import { ImageError, prepareImage } from "@/lib/prepare-image";

export default function CheckForm({
  onResult,
}: {
  onResult: (result: CheckResult) => void;
}) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const length = text.length;
  const tooLong = length > MAX_LENGTH;

  // Когда превью больше не нужно, освобождаем память браузера.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = ""; // чтобы можно было выбрать тот же файл ещё раз
    if (!picked) return;

    if (!IMAGE_TYPES.includes(picked.type)) {
      setError("Этот файл не подходит. Прикрепите картинку JPG, PNG или WebP.");
      return;
    }
    if (picked.size > MAX_ORIGINAL_IMAGE_BYTES) {
      setError("Картинка слишком большая (больше 20 МБ). Попробуйте другой скриншот.");
      return;
    }
    setError(null);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  }

  function removeFile() {
    setFile(null);
    setPreviewUrl(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault(); // не перезагружать страницу

    if (text.trim() === "" && !file) {
      setError("Вставьте текст сообщения, опишите звонок или прикрепите скриншот.");
      return;
    }
    if (tooLong) {
      setError(
        `Текст слишком длинный: ${length} из ${MAX_LENGTH} символов. Оставьте самое важное.`,
      );
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const body: CheckRequest = { text };
      if (file) body.image = await prepareImage(file); // сжимаем перед отправкой

      // Отправляем на наш сервер. Ключа Gemini в браузере нет.
      const response = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Что-то пошло не так. Попробуйте ещё раз.");
      } else {
        onResult(data as CheckResult);
      }
    } catch (e) {
      setError(
        e instanceof ImageError
          ? e.message
          : "Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
      {/* Спокойная подсказка: серый текст в рамке и лампочка — «полезный совет»,
          а не тревожный значок предупреждения. Шрифт 18 px — минимум по правилам проекта. */}
      <p className="rounded-2xl border-2 border-dashed border-line bg-white/60 px-5 py-3 text-lg text-ink-soft">
        <span aria-hidden="true">💡 </span>
        Если в сообщении есть номер карты или ваши личные данные, по возможности закройте их.
        Это защитит ваши данные.
      </p>

      <div className="mt-4 rounded-3xl border border-line bg-white p-6">
        <label htmlFor="message" className="sr-only">
          Текст сообщения или описание звонка
        </label>
        <textarea
          id="message"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
          }}
          readOnly={loading}
          rows={file ? 3 : 7}
          placeholder={
            file
              ? "Можно добавить пояснение, например: «потом ещё позвонили и попросили код»"
              : "Например: «Пришло SMS с кодом, потом позвонили из банка и попросили его назвать…»"
          }
          aria-invalid={error ? true : undefined}
          aria-describedby="message-counter message-error"
          className="w-full resize-y bg-transparent text-xl outline-none placeholder:text-ink-soft/80"
        />

        {/* Превью выбранного скриншота */}
        {file && previewUrl && (
          <div className="mt-4 flex items-center gap-4 rounded-2xl bg-page/40 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- локальное превью, не нужен next/image */}
            <img
              src={previewUrl}
              alt="Выбранный скриншот"
              className="h-24 w-auto max-w-32 rounded-lg border border-line object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold">{file.name}</p>
              <p className="text-lg text-ink-soft">Скриншот прикреплён</p>
            </div>
            <button
              type="button"
              onClick={removeFile}
              disabled={loading}
              className="rounded-xl border border-line px-3 py-2 text-lg hover:bg-page/40"
            >
              <span aria-hidden="true">✕ </span>Убрать
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <input
            ref={fileInput}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={loading}
            className="rounded-xl border border-line px-4 py-2 text-xl transition-colors hover:bg-page/40 focus-visible:outline-4 focus-visible:outline-accent"
          >
            <span aria-hidden="true">📎 </span>
            {file ? "Заменить скриншот" : "Прикрепить скриншот переписки или SMS"}
          </button>
          <span
            id="message-counter"
            className={`text-xl ${tooLong ? "font-semibold text-error" : "text-ink-soft"}`}
          >
            {length} / {MAX_LENGTH}
          </span>
        </div>
      </div>

      <p id="message-error" role="alert" className="mt-3 min-h-7 text-xl font-semibold text-error">
        {error}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-3 rounded-2xl bg-navy px-12 py-5 text-2xl font-semibold text-white transition-colors hover:bg-navy-dark focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-80"
        >
          {loading && <Spinner />}
          {loading ? "Проверяем…" : "Проверить"}
        </button>
        <span role="status" className="text-xl text-ink-soft">
          {loading
            ? file
              ? "Читаем скриншот — обычно до 20 секунд"
              : "Обычно это занимает до 10 секунд"
            : "Ссылки из сообщения не открываются"}
        </span>
      </div>
    </form>
  );
}

// Крутящийся кружок — индикатор загрузки.
function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="h-6 w-6 animate-spin rounded-full border-4 border-white/40 border-t-white"
    />
  );
}
