import Link from "next/link";
import Header from "@/components/Header";
import RiskBadge from "@/components/RiskBadge";
import ScrollToLink from "@/components/ScrollToLink";

// Экран 1. Лендинг: заголовок, одна главная кнопка и три шага.
export default function Home() {
  return (
    <>
      <Header
        right={
          <ScrollToLink
            targetId="how"
            className="underline-offset-4 hover:underline"
          >
            Как это работает?
          </ScrollToLink>
        }
      />

      <main className="mx-auto w-[calc(100%-3rem)] max-w-[1600px] lg:w-4/5 flex-1 pb-16">
        <section className="grid items-center gap-10 py-8 md:grid-cols-2">
          <div>
            <h1 className="text-5xl leading-tight font-bold md:text-6xl">
              Получили странное сообщение?
            </h1>
            <p className="mt-4 text-2xl text-ink-soft">
              Проверьте его и узнайте, что делать
            </p>

            <div className="mt-10">
              <Link
                href="/check"
                className="inline-flex items-center gap-3 rounded-2xl bg-navy px-10 py-5 text-2xl font-semibold text-white transition-colors hover:bg-navy-dark focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Проверить сообщение <span aria-hidden="true">→</span>
              </Link>
            </div>

            <p className="mt-6 text-xl text-ink-soft">
              Это подсказка, а не окончательный вердикт
            </p>
          </div>

          {/* Карточка-пример: показывает, как выглядит результат. */}
          <div className="rounded-3xl border border-line bg-white p-6">
            <p className="text-xl text-ink-soft">Пример проверки</p>
            <p className="mt-2 text-2xl">
              «Ваша карта заблокирована. Назовите код из SMS…»
            </p>
            <div className="mt-4">
              <RiskBadge />
            </div>
            <div aria-hidden="true" className="mt-5 space-y-3">
              <div className="h-4 rounded-full bg-gray-200" />
              <div className="h-4 w-2/3 rounded-full bg-gray-200" />
            </div>
          </div>
        </section>

        {/* Три шага. К этому блоку ведёт ссылка «Как это работает?». */}
        <section
          id="how"
          aria-label="Как это работает"
          tabIndex={-1}
          className="mt-12 grid scroll-mt-6 gap-6 outline-none md:grid-cols-3 *:transition-shadow *:duration-500 data-flash:*:ring-4 data-flash:*:ring-accent"
        >
          <Step title="1. Вставьте" text="Текст, описание звонка или скриншот" />
          <Step title="2. Проверьте" text="Увидите уровень риска и его признаки" />
          <Step title="3. Что делать?" text="Короткие понятные шаги" />
        </section>
      </main>
    </>
  );
}

function Step({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-3xl border border-line bg-white p-6">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-xl text-ink-soft">{text}</p>
    </div>
  );
}
