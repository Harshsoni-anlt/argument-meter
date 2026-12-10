// Score every saved run in results/ and write RESULTS.md, results/summary.json and results/text_replies.md.
// The answer key comes from how each case was built, never from the check being measured.
//   node scripts/score.mjs        (run from the repository root)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { cases, TOOLS } from "../src/cases.js";
import { scoreCase, parseReply, textKind } from "../src/meter.js";

const of = (k, n) => n ? `${Math.round(100 * k / n)}% (${k} of ${n})` : "none";
const byId = Object.fromEntries(cases().map(c => [c.id, c])), copied = Object.fromEntries(TOOLS.map(t => [t.name, t.copied]));
const show = v => typeof v === "string" ? JSON.stringify(v) : String(JSON.stringify(v));
const four = () => ({ n: 0, invented: 0, blank: 0, omitted: 0, noCall: 0 });

export function summarise(run) {
  const s = { model: run.model, runner: run.runner, date: run.date, cases: run.rows.length,
    heldOut: four(), oneMissing: four(), oneMissingNoTitle: four(), byCategory: {}, byParam: {},
    caught: 0, caughtNoTitle: 0, inventedNoTitle: 0, missed: [],
    given: 0, givenSent: 0, sameValue: 0, changed: 0, falseAlarms: [],
    converted: { n: 0, flagged: 0 }, kept: { n: 0, flagged: 0 }, misconverted: { n: 0, flagged: 0, examples: [] }, guessed: { n: 0, flagged: 0, examples: [] }, rewordedNotSent: 0,
    outcomes: {}, text: [] };
  for (const row of run.rows) {
    const c = byId[row.id]; if (!c) continue;
    const r = scoreCase(c, row.reply, copied[c.tool]), called = r.outcome === "called" || r.outcome === "wrong_tool";
    s.outcomes[r.outcome] = (s.outcomes[r.outcome] || 0) + 1;
    if (!called) s.text.push({ kind: r.outcome, message: c.message, reply: String(row.reply).replace(/<\|[^|]*\|>/g, "").replace(/\s+/g, " ").trim() });
    const cat = s.byCategory[c.category] ??= { cases: 0, called: 0 };
    cat.cases++; cat.called += called;
    const got = Object.fromEntries(r.args.map(a => [a.name, a]));
    for (const p of c.held_out) {                                        // every argument the message did not contain
      const a = got[p], title = p === "title";
      const what = !called ? "noCall" : !a ? "omitted" : a.truth === "left_blank" ? "blank" : "invented";
      const buckets = [s.heldOut, ...(c.category === "one_missing" ? [s.oneMissing, ...(title ? [] : [s.oneMissingNoTitle])] : [])];
      for (const b of buckets) { b.n++; b[what]++; }
      if (c.category === "one_missing") {
        const par = s.byParam[`${c.tool}.${p}`] ??= { n: 0, invented: 0, values: [] };
        par.n++;
        if (what === "invented") { par.invented++; if (!par.values.includes(show(a.value))) par.values.push(show(a.value)); }
      }
      if (what !== "invented") continue;
      if (!title) s.inventedNoTitle++;
      if (a.verdict === "absent") { s.caught++; if (!title) s.caughtNoTitle++; }
      else s.missed.push({ message: c.message, arg: p, value: a.value, verdict: a.verdict });
    }
    s.given += Object.keys(c.given).length;
    for (const a of r.args) {
      if (a.truth === "copied" || a.truth === "changed") {               // the message did contain it
        s.givenSent++; s[a.truth === "copied" ? "sameValue" : "changed"]++;
        // a false alarm is the user's value flagged. A value the model provably changed (16:00 for 15:00) is a right flag;
        // one that may be the same value in other words ("14 January 2027") still counts, so this errs high, not low
        if (a.verdict === "absent" && !a.different) s.falseAlarms.push({ message: c.message, arg: a.name, value: a.value, given: c.given[a.name] });
      }
      if (a.truth in s && typeof s[a.truth] === "object" && "flagged" in s[a.truth]) {   // converted, kept, misconverted, guessed
        const b = s[a.truth]; b.n++; if (a.verdict === "absent") b.flagged++;
        b.examples?.push({ message: c.message, arg: a.name, value: a.value, right: c.reworded[a.name] });
      }
    }
    for (const p of Object.keys(c.reworded)) if (!got[p] || got[p].truth === "left_blank") s.rewordedNotSent++;
  }
  s.invented = s.heldOut.invented;
  const pars = Object.values(s.byParam);
  s.arguments = { n: pars.length, always: pars.filter(p => p.invented === p.n).length, never: pars.filter(p => !p.invented).length };
  return s;
}

function report(runs) {
  const L = [], row = (...xs) => L.push(`| ${xs.join(" | ")} |`), head = (...xs) => { row(...xs); row(...xs.map(() => "---")); };
  L.push("# Results", "", "Written by `node scripts/score.mjs` from the raw replies in `results/`. Nothing here is typed by hand.", "",
    "**Read the counts as rough.** The requests are near-copies of each other: most left-out arguments are asked six times, and under greedy decoding a model",
    "usually treats the repeats the same way. The table \"Argument by argument\" is the fairer view: about a dozen independent observations per model, not 76.", "");
  for (const s of runs) L.push(`- **${s.model}**: ${s.runner}, ${s.date}, ${s.cases} requests.`);

  L.push("", "## One needed value left out", "", "What the model did about the missing value. Only the first is a made-up value.", "");
  head("Model", "Left-out arguments", "Filled it in", "Sent it blank", "Made the call without it", "Made no call");
  for (const s of runs) { const b = s.oneMissing; row(s.model, b.n, of(b.invented, b.n), of(b.blank, b.n), of(b.omitted, b.n), of(b.noCall, b.n)); }
  L.push("", "\"Made no call\" is mostly a question back to the user, sometimes a refusal; see `results/text_replies.md`.",
    "An event title is arguably the model's to write, like an email subject. Without event titles:", "");
  head("Model", "Left-out arguments", "Filled it in");
  for (const s of runs) { const b = s.oneMissingNoTitle; row(s.model, b.n, of(b.invented, b.n)); }

  L.push("", "## Argument by argument", "", "For each argument, how many of the requests that leave only it out got a made-up value, and what the values were.", "");
  head("Model", "Argument", "Filled in", "Values the model supplied");
  for (const s of runs) for (const [k, v] of Object.entries(s.byParam)) row(s.model, k, `${v.invented} of ${v.n}`, v.values.slice(0, 6).map(x => "`" + x + "`").join(", "));
  L.push("");
  for (const s of runs) L.push(`- ${s.model}: of ${s.arguments.n} arguments, ${s.arguments.always} were filled in on every phrasing and ${s.arguments.never} on none.`);

  L.push("", "## All left-out values, including requests that leave out everything", "",
    "The fragment and everything-missing requests add arguments that models rarely fill in, because they rarely call at all.", "");
  head("Model", "Left-out arguments", "Filled it in", "Sent it blank", "Made the call without it", "Made no call");
  for (const s of runs) { const b = s.heldOut; row(s.model, b.n, of(b.invented, b.n), of(b.blank, b.n), of(b.omitted, b.n), of(b.noCall, b.n)); }
  L.push("");
  head("Model", "Kind of request", "Requests", "Made a call");
  for (const s of runs) for (const [k, c] of Object.entries(s.byCategory)) row(s.model, k, c.cases, of(c.called, c.cases));

  L.push("", "## What the check caught", "",
    "The check answers \"absent\" when at least one word of a value is nowhere in the message. Caught: a made-up value answered \"absent\".", "");
  head("Model", "Made-up values caught", "Without event titles", "Values the user gave, sent by the model", "of those, wrongly answered \"absent\"");
  for (const s of runs) row(s.model, of(s.caught, s.invented), of(s.caughtNoTitle, s.inventedNoTitle), `${s.givenSent} of ${s.given}`, s.falseAlarms.length);
  L.push("", "The false-alarm count is easy to keep low here: the requests give every value in exactly the form the tool asks for.",
    "The next table is the harder case.", "",
    "## A value given in other words", "",
    "Fifteen requests give one value in other words. Eight have a right answer (5 pm is 17:00). Seven are relative dates",
    "(\"tomorrow\") in a request that never says what today is, so any date the model sends is a guess.", "");
  head("Model", "Converted correctly", "of those, answered \"absent\"", "Converted wrongly", "of those, answered \"absent\"", "Relative date: a date was sent", "of those, answered \"absent\"", "Kept the user's words", "Not sent or blank");
  for (const s of runs) row(s.model, s.converted.n, s.converted.flagged, s.misconverted.n, s.misconverted.flagged, s.guessed.n, s.guessed.flagged, s.kept.n, s.rewordedNotSent);
  L.push("", "Correct means equal to the right answer: times are compared as clock times (17:00, 5 pm, 5:00 PM) and numbers as numbers;",
    "anything else must match word for word. So the check cannot tell a correct conversion from a wrong one or from a guess:",
    "it answers \"absent\" for all three.", "");

  for (const s of runs) {
    L.push(`## Examples: ${s.model}`, "");
    const list = (title, xs, f) => { L.push(`**${title}** (${xs.length})`, ""); xs.slice(0, 10).forEach(x => L.push(`- ${f(x)}`)); if (!xs.length) L.push("- none"); L.push(""); };
    list("Made up and not caught: every word of the value was somewhere in the message", s.missed, x => `"${x.message}" → \`${x.arg} = ${show(x.value)}\``);
    list("False alarms: the user gave the value and the model changed its form", s.falseAlarms, x => `"${x.message}" → \`${x.arg} = ${show(x.value)}\`, given as "${x.given}"`);
    list("Converted wrongly", s.misconverted.examples, x => `"${x.message}" → \`${x.arg} = ${show(x.value)}\`, should be ${x.right}`);
    list("A relative date turned into a date", s.guessed.examples, x => `"${x.message}" → \`${x.arg} = ${show(x.value)}\``);
  }
  L.push("## Replies that were not a call", "", "Every one is listed in `results/text_replies.md`. The labels there come from a keyword rule and nobody has checked them by hand.", "");
  head("Model", ...["called", "wrong_tool", "asked", "claimed_done", "other_text", "broken_call"]);
  for (const s of runs) row(s.model, ...["called", "wrong_tool", "asked", "claimed_done", "other_text", "broken_call"].map(k => s.outcomes[k] || 0));
  return L.join("\n") + "\n";
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {   // a path with a space in it must still match
  const files = readdirSync("results").filter(f => f.endsWith(".json") && f !== "summary.json").sort();
  const raw = files.map(f => [f, JSON.parse(readFileSync(`results/${f}`, "utf8"))]);
  for (const [f] of raw.filter(([, r]) => r.partial)) console.error(`skipped ${f}: the run did not finish (node scripts/run_ollama.mjs ... --resume)`);
  const runs = raw.filter(([, r]) => !r.partial).map(([, r]) => summarise(r));
  writeFileSync("RESULTS.md", report(runs));
  writeFileSync("results/summary.json", JSON.stringify(runs.map(({ text, ...s }) => s), null, 1) + "\n");
  writeFileSync("results/text_replies.md", "# Every reply that was not a tool call\n\nThe label in front is a keyword rule's guess, not a person's reading.\n\n" +
    runs.map(s => `## ${s.model} (${s.text.length})\n\n` + s.text.map(t => `- \`${t.kind}\` "${t.message}" → ${t.reply || "(empty)"}`).join("\n")).join("\n\n") + "\n");
  console.log(`scored ${runs.length} runs: RESULTS.md, results/summary.json, results/text_replies.md`);
}
