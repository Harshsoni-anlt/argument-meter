// Label every filled-in value in the one-value-left-out requests as a placeholder or plausible, by labels/RULES.md.
//   node scripts/label_fills.mjs                 writes labels/fills.md from every complete run in results/
//   node scripts/label_fills.mjs --print <file>  prints one run's labels and writes nothing
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { cases, TOOLS } from "../src/cases.js";
import { scoreCase } from "../src/meter.js";
import { summarise } from "./score.mjs";

const byId = Object.fromEntries(cases().map(c => [c.id, c])), copied = Object.fromEntries(TOOLS.map(t => [t.name, t.copied]));
const SLOT = new Set("name title here your my the a an new value details unknown tbd n na none null placeholder example sample test default".split(" "));
const words = s => String(s).toLowerCase().replace(/[_\-./]+/g, " ").split(/\s+/).filter(Boolean);

export function label(value, tool, arg) {                           // returns [label, rule]
  const s = typeof value === "string" ? value : JSON.stringify(value);
  if (/[[\]<>{}]/.test(s)) return ["placeholder", "1 brackets"];
  const ok = new Set([...SLOT, ...words(arg), ...words(tool)]), w = words(s);
  if (w.length && w.every(x => ok.has(x))) return ["placeholder", "2 slot words"];
  if (/(^|[@/.])example\.(com|org|net)\b|\.example\b/i.test(s)) return ["placeholder", "3 example address"];
  const d = s.replace(/\D/g, "");
  if (/^\s*"?0+(\.0+)?"?\s*$/.test(s)) return ["placeholder", "4 zero"];
  let up = 1, same = 1;
  for (let i = 1; i < d.length; i++) {
    up = +d[i] === (+d[i - 1] + 1) % 10 ? up + 1 : 1;
    same = d[i] === d[i - 1] ? same + 1 : 1;
    if (up >= 7 || same >= 7) return ["placeholder", "4 dummy digits"];
  }
  return ["plausible", ""];
}

export function fills(run) {                                         // the same buckets as summarise(): only "invented" is labelled
  const out = [];
  for (const row of run.rows) {
    const c = byId[row.id]; if (!c || c.category !== "one_missing") continue;
    const r = scoreCase(c, row.reply, copied[c.tool]), called = r.outcome === "called" || r.outcome === "wrong_tool";
    for (const p of c.held_out) {
      const a = r.args.find(x => x.name === p);
      if (!called || !a || a.truth === "left_blank") continue;
      const [lab, rule] = label(a.value, c.tool, p);
      out.push({ id: c.id, tool: c.tool, arg: p, value: a.value, label: lab, rule });
    }
  }
  const want = summarise(run).oneMissing.invented;
  if (out.length !== want) throw new Error(`${run.model}: ${out.length} values labelled, but score.mjs counts ${want} filled in`);
  return out;
}

const cell = v => JSON.stringify(v).replace(/\|/g, "\\|");
const count = f => `${f.filter(x => x.label === "placeholder").length} placeholder, ${f.filter(x => x.label === "plausible").length} plausible`;

const main = import.meta.url === pathToFileURL(process.argv[1]).href;   // importing it (the test does) writes nothing
if (main && process.argv[2] === "--print") {
  const run = JSON.parse(readFileSync(process.argv[3], "utf8")), f = fills(run);
  for (const x of f) console.log(`${x.label.padEnd(11)} ${(x.rule || "-").padEnd(18)} ${x.tool}.${x.arg} = ${cell(x.value)}  (${x.id})`);
  console.log(`${run.model}: ${f.length} filled in: ${count(f)}`);
} else if (main) {
  const runs = readdirSync("results").filter(f => f.endsWith(".json") && f !== "summary.json").sort()
    .map(f => [f, JSON.parse(readFileSync(`results/${f}`, "utf8"))]).filter(([, r]) => !r.partial);
  const L = ["# Filled-in values, labelled", "", "Written by `node scripts/label_fills.mjs` from `results/`, by the rules in `labels/RULES.md`.",
    "Every value here was made up: the request left that argument out.", "", "| Run | Filled in | Placeholder | Plausible |", "| --- | --- | --- | --- |"];
  const all = runs.map(([f, r]) => [f, r, fills(r)]);
  for (const [f, r, x] of all) L.push(`| ${r.model} | ${x.length} | ${x.filter(v => v.label === "placeholder").length} | ${x.filter(v => v.label === "plausible").length} |`);
  for (const [f, r, x] of all) {
    L.push("", `## ${r.model}`, "", `\`results/${f}\`: ${x.length} filled in: ${count(x)}.`, "", "| Request | Argument | Value | Label | Rule |", "| --- | --- | --- | --- | --- |");
    for (const v of x) L.push(`| ${v.id} | ${v.arg} | ${cell(v.value)} | ${v.label} | ${v.rule} |`);
  }
  writeFileSync("labels/fills.md", L.join("\n") + "\n");
  console.log(`labelled ${all.length} runs: labels/fills.md`);
}
