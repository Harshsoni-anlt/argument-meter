// Run the prompt set through a model inside a headless Chromium tab and save the raw replies.
//   CHROME=/path/to/chrome node scripts/run_browser.mjs onnx-community/LFM2.5-350M-ONNX q4 flat
// Run from the repository root. Tested on macOS with Chromium; elsewhere the WebGPU flags may need changing.
// The page is served as plain static files with no special headers, which is what a visitor gets.
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { join, extname, normalize } from "node:path";

const [model, dtype = "q4", tools = "flat"] = process.argv.slice(2), chrome = process.env.CHROME;
if (!model || !chrome) { console.error("usage: CHROME=/path/to/chrome node scripts/run_browser.mjs <hf model id> [dtype] [flat|nested]"); process.exit(2); }
const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json" };
let browser;
let finished = false;
const done = (code, msg) => { if (finished) return; finished = true; console.log(msg); browser?.kill(); server.close(); process.exit(code); };
const server = createServer((req, res) => {
  if (req.method === "POST") {
    let body = ""; req.on("data", d => body += d); req.on("end", () => {
      res.writeHead(204).end();
      const run = JSON.parse(body);
      if (run.error) return done(1, `failed in the browser: ${run.error}`);
      const file = `results/${model.replace(/[^\w.-]+/g, "_")}.json`;
      writeFileSync(file, JSON.stringify(run, null, 1));
      done(0, `wrote ${file}`);
    });
    return;
  }
  const path = normalize(new URL(req.url, "http://x").pathname).replace(/^(\.\.[/\\])+/, "");
  try { res.writeHead(200, { "Content-Type": types[extname(path)] || "application/octet-stream" }).end(readFileSync(join(process.cwd(), path))); }
  catch { res.writeHead(404).end(); }
}).listen(Number(process.env.PORT) || 8765, "127.0.0.1", () => {   // a fixed port: the browser caches the model per origin
  const url = `http://127.0.0.1:${server.address().port}/bench.html?model=${encodeURIComponent(model)}&dtype=${dtype}&tools=${tools}`;
  // one profile folder and one port, so the model is downloaded once and found again on the next run
  const profile = process.env.CHROME_PROFILE || join(process.cwd(), ".browser-profile");
  const gpu = process.platform === "darwin" ? ["--use-angle=metal"] : [];
  browser = spawn(chrome, ["--headless", "--mute-audio", "--no-first-run", `--user-data-dir=${profile}`, "--remote-debugging-port=0",
    "--enable-unsafe-webgpu", "--enable-features=Vulkan", "--enable-gpu", ...gpu, url], { stdio: "ignore" });
  browser.on("error", e => done(1, `could not start the browser: ${e.message}`));
  browser.on("exit", code => setTimeout(() => done(1, `the browser exited (code ${code}) before the run finished`), 500));
  setTimeout(() => done(1, "timed out after 30 minutes"), 30 * 60 * 1000);
});
