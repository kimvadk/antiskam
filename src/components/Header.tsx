import Link from "next/link";
import FeedbackLink from "./FeedbackLink";

// Шапка сайта: слева название, справа — ссылка, которую передаёт страница
// («Как это работает?», «← Назад»), и кнопка «Оставить отзыв».
export default function Header({ right }: { right?: React.ReactNode }) {
  return (
    <header className="mx-auto flex w-[calc(100%-3rem)] max-w-[1600px] flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6 lg:w-4/5">
      <Link href="/" className="text-xl font-semibold text-ink">
        Антискам
      </Link>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xl text-ink">
        {right}
        <FeedbackLink />
      </div>
    </header>
  );
}
