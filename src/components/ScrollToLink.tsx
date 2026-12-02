"use client";

// Ссылка, которая плавно прокручивает страницу к нужному блоку.
// Обычная прокрутка браузера может «прыгать» (например, если в Windows
// выключены анимации), поэтому мы двигаем страницу сами, кадр за кадром.
// Если блок уже виден и прокручивать некуда, он на секунду подсвечивается,
// чтобы было понятно, куда смотреть.

const DURATION_MS = 700;

// Плавный старт и плавная остановка.
function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function ScrollToLink({
  targetId,
  children,
  className,
}: {
  targetId: string;
  children: React.ReactNode;
  className?: string;
}) {
  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById(targetId);
    if (!target) return; // блока нет — пусть сработает обычная ссылка
    event.preventDefault();

    const startY = window.scrollY;
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    const wantedY = target.getBoundingClientRect().top + startY - 24;
    const endY = Math.max(0, Math.min(wantedY, maxY));
    const distance = endY - startY;
    const startTime = performance.now();

    function step(now: number) {
      const progress = Math.min((now - startTime) / DURATION_MS, 1);
      window.scrollTo({
        top: startY + distance * easeInOutCubic(progress),
        behavior: "instant",
      });
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        finish();
      }
    }

    function finish() {
      history.replaceState(null, "", `#${targetId}`);
      target!.focus({ preventScroll: true }); // для экранных дикторов
      target!.dataset.flash = "true"; // мягкая подсветка блока
      setTimeout(() => delete target!.dataset.flash, 1200);
    }

    if (Math.abs(distance) < 2) {
      finish(); // прокручивать некуда — только подсветка
    } else {
      requestAnimationFrame(step);
    }
  }

  return (
    <a href={`#${targetId}`} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
