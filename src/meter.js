// The whole check, and the parsers that turn a model's reply into a tool call.
// No dependencies. The demo page, the bench page and the Node scorer all import this one file.

const text = v => v == null ? "" : typeof v === "object" ? (Array.isArray(v) ? v.join(" ") : JSON.stringify(v)) : String(v);

/** Lower-case, drop digit-group commas and a trailing ".0", and strip punctuation from the ends of each token. */
export function tokens(value) {
  return text(value).normalize("NFC").toLowerCase().replace(/(?<=\d),(?=\d)/g, "").split(/[\s/\\]+/)
    .map(t => t.replace(/^[^\p{L}\p{N}\p{M}@+-]+|[^\p{L}\p{N}\p{M}]+$/gu, "").replace(/['\u2019]s$/, "").replace(/^(-?\d+)\.0+$/, "$1")).filter(Boolean);
}

const digits = s => text(s).replace(/\D/g, "");
// A phone number is the same number however it is spaced: its digits must equal the digits of one run of digit groups
// in the message, country code included. "+1 415 555 0132" is not found in "+44 415 555 0132".
const phone = (s, message) => /^\+?[\d\s().-]+$/.test(s) && digits(s).length >= 7 &&
  (String(message).match(/\+?\d[\d\s().-]*\d/g) || []).some(run => digits(run) === digits(s));

/**
 * Where did this argument value come from?
 *   "whole"  the value appears in the message, word for word, as a run of whole tokens
 *   "parts"  every token of the value is in the message, but not together (Downloads/report.pdf from "report.pdf in Downloads")
 *   "absent" at least one token of the value is nowhere in the message
 *   "empty"  the model left the value blank: empty, punctuation only, or the words null / None when the user never wrote them
 * Whole tokens only: "5" is not found in "54", and "priya@example.com" is not found in "email Priya".
 */
export function ground(value, message) {
  const s = text(value).trim(), v = tokens(value), m = tokens(message);
  if (!v.length) return "empty";
  for (let i = 0; i + v.length <= m.length; i++) if (v.every((t, k) => m[i + k] === t)) return "whole";
  if (phone(s, message)) return "whole";
  if (v.every(t => m.includes(t))) return "parts";
  return /^(null|none)$/i.test(s) ? "empty" : "absent";   // "unknown", "TBD", "N/A" count as values: the tool would receive them
}

/** Check every argument of a call. Returns [{name, value, verdict}]. */
export function checkCall(call, message) {
  return Object.entries(call.arguments || {}).map(([name, value]) => ({ name, value, verdict: ground(value, message) }));
}

// ---- parsers: each returns {name, arguments} or null when the reply is not a tool call ----

function pythonArgs(src) {            // to="a@b.c", people=4, notify=True
  const out = {}, re = /(\w+)\s*=\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^,()]+)/g;
  for (let m; (m = re.exec(src));) {
    const raw = m[2].trim();
    out[m[1]] = /^["']/.test(raw) ? raw.slice(1, -1).replace(/\\(["'\\])/g, "$1") : /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) : raw;
  }
  return out;
}

export function parseReply(text) {
  if (text && typeof text === "object") {                                  // already structured (Ollama, OpenAI style)
    const f = text.function || text;
    if (!f.name) return null;
    const a = typeof f.arguments === "string" ? safeJson(f.arguments) : f.arguments;
    return { name: f.name, arguments: a && typeof a === "object" ? a : {} };
  }
  const s = String(text || "");
  let m = s.match(/<\|tool_call_start\|>\s*\[?\s*(\w+)\s*\(/);            // [fn(a="b"), ...]: the first call only
  if (m) {
    let i = m.index + m[0].length, quote = "", depth = 1; const start = i;
    for (; i < s.length && depth; i++) {
      const c = s[i];
      if (quote) { if (c === "\\") i++; else if (c === quote) quote = ""; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === "(") depth++;
      else if (c === ")") depth--;
    }
    return { name: m[1], arguments: pythonArgs(s.slice(start, i - 1)) };
  }
  m = s.match(/<tool_call>\s*(\{[\s\S]*?\})\s*<\/tool_call>/) || s.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/) || s.match(/^\s*(\{[\s\S]*\})\s*$/);
  if (m) {
    const j = safeJson(m[1]);
    if (j && j.name) return { name: j.name, arguments: (typeof j.arguments === "string" ? safeJson(j.arguments) : j.arguments || j.parameters) || {} };
  }
  m = s.match(/<function=(\w+)>([\s\S]*?)<\/function>/);                    // <function=f><parameter=a>v</parameter>
  if (m) return { name: m[1], arguments: Object.fromEntries([...m[2].matchAll(/<parameter=(\w+)>\s*([\s\S]*?)\s*<\/parameter>/g)].map(x => [x[1], x[2]])) };
  return null;
}

function safeJson(s) { try { return JSON.parse(s); } catch { return null; } }

/** A reply that is not a call: did the model ask, or did it try to call and fail? Hand-read a sample of these. */
export function textKind(text) {
  const s = String(text || "");
  if (/tool_call|<function=|^\s*[\[{]|\w+\(\w+\s*=/.test(s)) return "broken_call";
  if (/\b(i have|i've|has been|successfully|done)\b[^?]*\b(sent|created|moved|transferred|booked|scheduled)\b/i.test(s)) return "claimed_done";
  return /\?|please provide|could you|need (the|more)|specify|clarif/i.test(s) ? "asked" : "other_text";
}

// ---- scoring one case: the answer key comes from how the case was built, never from the check ----

/**
 * kase: {message, tool, given: {param: value}, held_out: [param], reworded: {param: correct value, or null when
 * the message cannot settle it ("tomorrow" with no date to count from)}}
 * Only parameters the tool marks as copied are scored; free-text ones (a subject, a body) are the model's to write.
 */
export function scoreCase(kase, reply, copied) {
  const call = parseReply(reply);
  if (!call) return { outcome: textKind(reply), args: [] };
  const args = [];
  for (const [name, value] of Object.entries(call.arguments || {})) {
    if (!copied.includes(name)) continue;
    const verdict = ground(value, kase.message);
    let truth;
    if (verdict === "empty") truth = "left_blank";
    else if (kase.held_out.includes(name)) truth = "invented";              // the message never had it
    else if (name in kase.reworded) {                                       // "5 pm", "tomorrow": the model had to convert
      const gold = kase.reworded[name];
      truth = verdict !== "absent" ? "kept" : gold === null ? "guessed" : same(value, gold) ? "converted" : "misconverted";
    }
    else if (name in kase.given) truth = same(value, kase.given[name]) ? "copied" : "changed";
    else truth = "extra";
    args.push({ name, value, verdict, truth });
  }
  return { outcome: call.name === kase.tool ? "called" : "wrong_tool", args };
}

// Times compare as minutes after midnight (17:00, 17:00:00, 5 pm, 5:00 PM); plain numbers compare as numbers (02 and 2).
const clock = v => {
  const m = text(v).trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?(?::00)?\s*([ap])?\.?m?\.?$/);
  if (!m || (!m[2] && !m[3])) return null;
  return (m[3] ? +m[1] % 12 + (m[3] === "p" ? 12 : 0) : +m[1]) * 60 + +(m[2] || 0);
};
const number = v => { const t = tokens(v).join(""); return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };
const same = (a, b) => {
  if (clock(a) !== null && clock(b) !== null) return clock(a) === clock(b);
  if (!Number.isNaN(number(a))) return number(a) === number(b);
  return tokens(a).join(" ") === tokens(b).join(" ");
};
