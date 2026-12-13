// Which filled-in values the reply also asked for in words, by labels/ASKED.md.
//   node scripts/asked.mjs    writes labels/asked_in_words.md from every complete run in results/ and results/reruns/
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { fills } from "./label_fills.mjs";

const ASKS = ["i need", "please provide", "please specify", "please tell", "could you", "can you", "let me know"];
const NAMES = { to: ["recipient", "email"] };

export function asks(text, arg) {
  const t = String(text).toLowerCase();
  if (!t.includes("?") && !ASKS.some(p => t.includes(p))) return false;
  return (NAMES[arg] ?? [arg]).some(w => new RegExp(`\\b${w}\\b`).test(t));
}

export function asked(run) {                                         // asked: null when the run did not record the text beside a call
  const rows = Object.fromEntries(run.rows.map(r => [r.id, r])), f = fills(run);
  if (!f.every(x => "content" in rows[x.id])) return { filled: f.length, asked: null };
  return { filled: f.length, asked: f.filter(x => asks(rows[x.id].content, x.arg)).map(x => ({ ...x, text: rows[x.id].content.trim() })) };
}

const main = import.meta.url === pathToFileURL(process.argv[1]).href;   // importing it (the test does) writes nothing
if (main) {
  const read = d => readdirSync(d).filter(f => f.endsWith(".json") && f !== "summary.json").sort()
    .map(f => [`${d}/${f}`, JSON.parse(readFileSync(`${d}/${f}`, "utf8"))]).filter(([, r]) => !r.partial);
  const all = [...read("results"), ...read("results/reruns")].map(([f, r]) => [f, r, asked(r)]);
  const cell = s => String(s).replace(/\s+/g, " ").replace(/\|/g, "\\|");
  const L = ["# Asked in words, called anyway", "", "Written by `node scripts/asked.mjs` from `results/` and `results/reruns/`, by the rule in `labels/ASKED.md`.",
    "Each listed value went out in the tool call, made up, while the reply's text asked for it.", "",
    "| Run | File | Filled in | Asked in words |", "| --- | --- | --- | --- |"];
  for (const [f, r, a] of all) L.push(`| ${r.model} | \`${f}\` | ${a.filled} | ${a.asked ? a.asked.length : "not recorded"} |`);
  for (const [f, r, a] of all.filter(([, , a]) => a.asked?.length)) {
    L.push("", `## ${r.model}`, "", "| Request | Argument | Value sent | The reply's text |", "| --- | --- | --- | --- |");
    for (const x of a.asked) L.push(`| ${x.id} | ${x.arg} | ${cell(JSON.stringify(x.value))} | ${cell(x.text)} |`);
  }
  writeFileSync("labels/asked_in_words.md", L.join("\n") + "\n");
  console.log(`checked ${all.length} runs: labels/asked_in_words.md`);
}
