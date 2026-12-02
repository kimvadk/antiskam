import type { RiskLevel } from "@/lib/check-types";

// Плашка уровня риска: всегда иконка + слово, а не только цвет
// (так понятно и людям, которые плохо различают цвета).
const STYLES: Record<RiskLevel, { label: string; className: string }> = {
  high: { label: "Высокий риск", className: "bg-risk-high text-white" },
  medium: { label: "Средний риск", className: "bg-risk-medium text-ink" },
  low: { label: "Низкий риск", className: "bg-risk-low text-white" },
};

export default function RiskBadge({ risk = "high" }: { risk?: RiskLevel }) {
  const style = STYLES[risk];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-4 py-1 text-xl font-semibold ${style.className}`}
    >
      <RiskIcon risk={risk} />
      {style.label}
    </span>
  );
}

function RiskIcon({ risk }: { risk: RiskLevel }) {
  const common = { "aria-hidden": true, viewBox: "0 0 24 24", className: "h-5 w-5 fill-current" };
  if (risk === "low") {
    // галочка в круге
    return (
      <svg {...common}>
        <path
          fillRule="evenodd"
          d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.2 14.2-4.3-4.3 1.4-1.4 2.9 2.9 5.9-5.9 1.4 1.4-7.3 7.3Z"
        />
      </svg>
    );
  }
  if (risk === "medium") {
    // восклицательный знак в круге
    return (
      <svg {...common}>
        <path
          fillRule="evenodd"
          d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-2h2v2Zm0-4h-2V7h2v6Z"
        />
      </svg>
    );
  }
  // треугольник с восклицательным знаком
  return (
    <svg {...common}>
      <path fillRule="evenodd" d="M12 2 1 21h22L12 2Zm1 15h-2v2h2v-2Zm0-8h-2v6h2V9Z" />
    </svg>
  );
}
