import Link from "next/link";

// Шапка сайта: слева название, справа — ссылка, которую передаёт страница.
export default function Header({ right }: { right?: React.ReactNode }) {
  return (
    <header className="mx-auto flex w-[calc(100%-3rem)] max-w-[1600px] lg:w-4/5 items-center justify-between py-6">
      <Link href="/" className="text-xl font-semibold text-ink">
        Антискам
      </Link>
      <div className="text-xl text-ink">{right}</div>
    </header>
  );
}
