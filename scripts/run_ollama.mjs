// Run the prompt set through a model served by Ollama on this machine and save the raw replies.
//   node scripts/run_ollama.mjs qwen3:4b-instruct [--think] [--repeat-penalty 1] [--out results/name.json] [--resume]
// It never downloads a model: a tag that is not already on this machine stops the run before any request.
// Each reply is saved as it arrives, so a stopped run can be finished with --resume; a finished run is never overwritten.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { cases, schema } from "../src/cases.js";

const args = process.argv.slice(2), flag = f => args.includes(f), opt = f => flag(f) ? args[args.indexOf(f) + 1] : undefined;
const die = (msg, code = 2) => { console.error(msg); process.exit(code); };
const model = args[0];
if (!model || model.startsWith("--")) die("usage: node scripts/run_ollama.mjs <model tag> [--think] [--repeat-penalty X] [--out file] [--resume]");
const think = flag("--think"), rp = opt("--repeat-penalty");
if (rp !== undefined && !(Number(rp) > 0)) die("--repeat-penalty needs a number");
let host = process.env.OLLAMA_HOST || "127.0.0.1:11434";
if (!/^https?:\/\//.test(host)) host = "http://" + host;                  // OLLAMA_HOST is usually a bare host:port
const get = async (path, body) => {
  let r; try { r = await fetch(host + path, body ? { method: "POST", body: JSON.stringify(body) } : {}); }
  catch { die(`No Ollama at ${host}: start it and try again.`, 1); }
  if (!r.ok) die(`${model}: ${path} HTTP ${r.status} ${await r.text()}. The replies so far are saved; finish with --resume.`, 1);
  return r.json();
};
const found = (await get("/api/tags")).models?.find(m => m.name === model || m.name === model + ":latest");
if (!found) die(`${model} is not on this machine, and this script does not download models.`, 3);
const digest = found.digest.slice(0, 12), version = (await get("/api/version")).version;
const file = opt("--out") || `results/${model.replace(/[^\w.-]+/g, "_")}${think ? ".think" : ""}${rp ? ".rp" + rp : ""}.json`;
const prev = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
if (prev && !(flag("--resume") && prev.partial)) die(`${file} exists${prev.partial ? ": finish it with --resume" : " and is complete"}; a run is never overwritten. Use --out for a new file.`);
const options = { temperature: 0, seed: 1, num_ctx: think ? 16384 : 4096, ...(rp && { repeat_penalty: Number(rp) }) };
const settings = { model, digest, think, options };                       // a resumed run must have been started with these
if (prev && JSON.stringify(prev.settings) !== JSON.stringify(settings))
  die(`${file} was started with other settings (${JSON.stringify(prev.settings)}); resume it with the same flags.`);
mkdirSync(dirname(file), { recursive: true });
const run = { settings, model: model + (think ? " (thinking on)" : "") + (rp ? ` (repeat penalty ${rp})` : ""),
  runner: `Ollama ${version}, model digest ${digest}, tools in the nested OpenAI shape, think ${think}, ${JSON.stringify(options)}, first tool call scored`,
  date: new Date().toLocaleDateString("en-CA"), partial: true, rows: prev?.rows ?? [] };
const done = new Set(run.rows.map(r => r.id));
for (const c of cases()) {
  if (done.has(c.id)) continue;
  const r = await get("/api/chat", { model, stream: false, think, messages: [{ role: "user", content: c.message }], tools: schema(), options });
  const m = r.message;
  run.rows.push({ id: c.id, reply: m.tool_calls?.[0] ?? m.content ?? "", calls: m.tool_calls?.length || 0,
    content: m.content ?? "", thinking: m.thinking ?? "", done_reason: r.done_reason, eval_count: r.eval_count });
  writeFileSync(file, JSON.stringify(run, null, 1));
  if (run.rows.length % 20 === 0) console.error(`${model}: ${run.rows.length}`);
}
delete run.partial;
writeFileSync(file, JSON.stringify(run, null, 1));
console.log(`wrote ${file}`);
