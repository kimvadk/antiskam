// Кнопка «Оставить отзыв»: открывает Google‑форму в новой вкладке,
// чтобы человек не терял страницу с результатом.
export const FEEDBACK_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScvBEhxd3f59pgOjfRVzTvtM_Pc4jhoSwM7mrDloEPpw7412Q/viewform";

export default function FeedbackLink({ big = false }: { big?: boolean }) {
  return (
    <a
      href={FEEDBACK_URL}
      target="_blank" // новая вкладка
      rel="noopener noreferrer" // форма не получает доступ к нашей странице
      className={
        big
          ? "inline-flex items-center gap-2 rounded-2xl bg-navy px-8 py-4 text-2xl font-semibold text-white transition-colors hover:bg-navy-dark focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent"
          : "inline-flex items-center gap-2 rounded-xl border-2 border-navy px-4 py-1.5 text-xl font-semibold text-navy transition-colors hover:bg-navy hover:text-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent"
      }
    >
      Оставить отзыв
      <span className="sr-only"> (откроется в новой вкладке)</span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}
