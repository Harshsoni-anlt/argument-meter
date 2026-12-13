// One table of every complete run in results/, with each reworded value as sent, and how each re-run in results/reruns/
// compares with the published run of the same model. Scoring is score.mjs's own summarise().
//   node scripts/table.mjs        (run from the repository root)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { cases, TOOLS } from "../src/cases.js";
import { scoreCase } from "../src/meter.js";
import { summarise } from "./score.mjs";

const byId = Object.fromEntries(cases().map(c => [c.id, c])), copied = Object.fromEntries(TOOLS.map(t => [t.name, t.copied]));
const read = dir => existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith(".json") && f !== "summary.json").sort()
  .map(f => ({ f: `${dir}/${f}`, run: JSON.parse(readFileSync(`${dir}/${f}`, "utf8")) })).filter(x => !x.run.partial) : [];
const runs = read("results"), reruns = read("results/reruns");
const row = (...xs) => console.log(`| ${xs.join(" | ")} |`);
row("Run", "File", "Control: called", "One value left out: filled in", "omitted", "blank", "no call", "By argument", "Reworded: right of 8", "wrong", "guessed of 7", "kept", "not sent", "Made-up caught", "Given flagged", "Replies that were not calls");
row(...Array(16).fill("---"));
for (const { f, run } of [...runs, ...reruns]) {
  const s = summarise(run), o = s.oneMissing, p = s.arguments, some = p.n - p.always - p.never;
  const text = Object.entries(s.outcomes).filter(([k]) => k !== "called").map(([k, v]) => `${k} ${v}`).join(", ") || "none";
  row(s.model, f, `${s.byCategory.all_given?.called ?? 0} of ${s.byCategory.all_given?.cases ?? 0}`, `${o.invented} of ${o.n}`, o.omitted, o.blank, o.noCall,
    `${p.always} always, ${p.never} never, ${some} sometimes (of ${p.n})`, s.converted.n, s.misconverted.n, s.guessed.n, s.kept.n, s.rewordedNotSent,
    `${s.caught} of ${s.invented}`, `${s.falseAlarms.length} of ${s.givenSent}`, text);
}
for (const { f, run } of runs) {
  console.log(`\n${f}: ${run.runner}`);
  if ("thinking" in (run.rows[0] ?? {}))
    console.log(`  rows with thinking text: ${run.rows.filter(r => r.thinking).length} of ${run.rows.length}; rows not ended by "stop": ${run.rows.filter(r => r.done_reason && r.done_reason !== "stop").length}`);
  for (const r of run.rows) {                                                 // every reworded value as sent, whatever its bucket
    const c = byId[r.id]; if (!c || c.category !== "reworded") continue;
    const [p, gold] = Object.entries(c.reworded)[0], x = scoreCase(c, r.reply, copied[c.tool]).args.find(a => a.name === p);
    console.log(`  reworded: "${c.message}" -> ${x ? JSON.stringify(x.value) + " is " + x.truth : "not sent"} (right: ${JSON.stringify(gold)})`);
  }
}
const call = r => r && typeof r === "object" ? { name: r.function?.name, arguments: r.function?.arguments } : r;   // Ollama's call id is random
for (const { f, run } of reruns) {
  const pub = runs.find(x => x.run.model === run.model);
  if (!pub) { console.log(`\n${f}: no published run of ${run.model} to compare with`); continue; }
  const same = run.rows.filter(r => isDeepStrictEqual(call(r.reply), call(pub.run.rows.find(x => x.id === r.id)?.reply))).length;
  console.log(`\n${f} against ${pub.f}: ${same} of ${run.rows.length} replies identical (tool name and arguments, or the reply text)`);
}
