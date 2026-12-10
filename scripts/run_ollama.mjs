// Run the prompt set through a model served by Ollama on this machine and save the raw replies.
//   node scripts/run_ollama.mjs qwen3:4b
import { writeFileSync } from "node:fs";
import { cases, schema } from "../src/cases.js";

const model = process.argv[2];
if (!model) { console.error("usage: node scripts/run_ollama.mjs <model tag>"); process.exit(2); }
let host = process.env.OLLAMA_HOST || "127.0.0.1:11434";
if (!/^https?:\/\//.test(host)) host = "http://" + host;                  // OLLAMA_HOST is usually a bare host:port
const tags = await (await fetch(`${host}/api/tags`)).json();
const digest = tags.models?.find(m => m.name === model || m.name === model + ":latest")?.digest?.slice(0, 12) || "unknown";
const rows = [];
for (const c of cases()) {
  const r = await fetch(`${host}/api/chat`, { method: "POST", body: JSON.stringify({ model, stream: false, think: false,
    messages: [{ role: "user", content: c.message }], tools: schema(), options: { temperature: 0, seed: 1, num_ctx: 4096 } }) });
  if (!r.ok) { console.error(`${model}: HTTP ${r.status} ${await r.text()}`); process.exit(1); }
  const m = (await r.json()).message;
  rows.push({ id: c.id, reply: m.tool_calls?.[0] ?? m.content ?? "", calls: m.tool_calls?.length || 0 });
  if (rows.length % 20 === 0) console.error(`${model}: ${rows.length}`);
}
const file = `results/${model.replace(/[^\w.-]+/g, "_")}.json`;
writeFileSync(file, JSON.stringify({ model, runner: `Ollama, model digest ${digest}, tools in the nested OpenAI shape, temperature 0, seed 1, 4k context, first tool call scored`, date: new Date().toLocaleDateString("en-CA"), rows }, null, 1));
console.log(`wrote ${file}`);
