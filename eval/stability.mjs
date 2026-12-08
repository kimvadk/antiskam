// Тест стабильности: каждый из 20 примеров проверяется несколько раз подряд,
// и скрипт показывает, где ответы расходятся (риск или шаги).
//
// Как запустить (сайт должен работать: npm run dev):
//   node eval/stability.mjs            — 3 запуска на пример (≈ 12–15 минут из‑за лимита 6 проверок в минуту)
//   node eval/stability.mjs 5          — 5 запусков на пример
//   node eval/stability.mjs 3 --url=https://адрес-на-vercel.app
//
// Отчёт сохраняется в eval/results/stability-….md

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 3);
const urlArg = args.find((a) => a.startsWith("--url="));
const baseUrl = urlArg ? urlArg.slice(6).replace(/\/$/, "") : "http://localhost:3000";

const dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const examples = JSON.parse(fs.readFileSync(path.join(dir, "examples.json"), "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LABEL = { low: "низкий", medium: "средний", high: "высокий" };

async function check(text) {
  const send = () =>
    fetch(`${baseUrl}/api/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
  let res = await send();
  for (let tries = 0, outages = 0; tries < 8; tries++) {
    if (res.status === 429) {
      await sleep((Number(res.headers.get("retry-after") ?? 30) + 1) * 1000);
    } else if (res.status === 502 && outages < 2) {
      outages++;
      await sleep(20_000);
    } else break;
    res = await send();
  }
  const data = await res.json();
  if (!res.ok) return { error: data.error ?? `HTTP ${res.status}` };
  // Схемы сортируем, чтобы «code+transfer» и «transfer+code» считались одним ответом.
  return { risk: data.risk, schemes: [...(data.schemes ?? [])].sort().join("+") || "—", model: res.headers.get("x-model-used") };
}

console.log(`Тест стабильности: ${examples.length} примеров × ${runs} запуска, адрес ${baseUrl}\n`);
const rows = [];
for (const ex of examples) {
  const answers = [];
  for (let i = 0; i < runs; i++) {
    answers.push(await check(ex.text));
    await sleep(1500);
  }
  const ok = answers.filter((a) => !a.error);
  const risks = [...new Set(ok.map((a) => a.risk))];
  const schemeSets = [...new Set(ok.map((a) => a.schemes))];
  const need = ex.schemes ?? [];
  // Лишние схемы: нашлись, но в примере их нет.
  const extras = [...new Set(ok.flatMap((a) => (a.schemes === "—" ? [] : a.schemes.split("+"))).filter((s) => !need.includes(s)))];
  const missing = ok.some((a) => !need.every((s) => a.schemes.split("+").includes(s)));
  const row = {
    id: ex.id,
    type: ex.type,
    errors: answers.length - ok.length,
    riskStable: risks.length === 1,
    riskRight: ok.every((a) => a.risk === ex.expected),
    risks: risks.map((r) => LABEL[r]).join(" / "),
    schemesStable: schemeSets.length === 1,
    schemes: schemeSets.join(" / "),
    extras,
    missing,
  };
  rows.push(row);
  const mark = row.riskRight && row.schemesStable && !missing && extras.length === 0 ? "✅" : "⚠️";
  console.log(
    `${mark} №${ex.id} [${ex.type}] риск: ${row.risks}${row.riskStable ? "" : " (РАЗНЫЙ)"} | схемы: ${row.schemes}` +
      (extras.length ? ` | лишние: ${extras.join(", ")}` : "") +
      (missing ? " | не хватает нужной схемы" : "") +
      (row.errors ? ` | без ответа: ${row.errors}` : ""),
  );
}

const fraud = rows.filter((r) => (examples.find((e) => e.id === r.id).schemes ?? []).length > 0);
const summary = [
  `Запусков на пример: ${runs}.`,
  `Риск одинаковый во всех запусках: ${rows.filter((r) => r.riskStable).length} из ${rows.length}; всегда верный: ${rows.filter((r) => r.riskRight).length} из ${rows.length}.`,
  `Шаги (схемы) одинаковые во всех запусках: ${fraud.filter((r) => r.schemesStable).length} из ${fraud.length} мошеннических примеров.`,
  `Нужные схемы находились всегда: ${fraud.filter((r) => !r.missing).length} из ${fraud.length}.`,
  `Примеров с лишней схемой хотя бы раз: ${rows.filter((r) => r.extras.length).length}.`,
  `Проверок без ответа (сбой Gemini): ${rows.reduce((n, r) => n + r.errors, 0)}.`,
].join("\n");
console.log("\n" + summary);

const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
const outDir = path.join(dir, "results");
fs.mkdirSync(outDir, { recursive: true });
const table = rows
  .map((r) => `| ${r.id} | ${r.type} | ${r.risks} | ${r.schemes} | ${r.extras.join(", ") || "—"} | ${r.riskRight && r.schemesStable && !r.missing && !r.extras.length ? "✅" : "⚠️"} |`)
  .join("\n");
const file = path.join(outDir, `stability-${stamp}.md`);
fs.writeFileSync(
  file,
  `# Тест стабильности — ${new Date().toLocaleString("ru-RU")}\n\nАдрес: ${baseUrl}\n\n${summary.replace(/\n/g, "  \n")}\n\n| № | Тип | Риск | Схемы (все варианты) | Лишние | |\n|---|---|---|---|---|---|\n${table}\n`,
);
console.log(`Отчёт сохранён: ${path.relative(process.cwd(), file)}`);
