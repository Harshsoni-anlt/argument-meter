import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { ground, parseReply, scoreCase, textKind, tokens, checkCall } from "../src/meter.js";
import { cases, TOOLS, schema } from "../src/cases.js";
import { summarise } from "../scripts/score.mjs";
import { fills } from "../scripts/label_fills.mjs";
import { asked } from "../scripts/asked.mjs";

test("ground: whole, parts, absent, empty", () => {
  assert.equal(ground("sam@x.test", "Email sam@x.test now."), "whole");
  assert.equal(ground("priya@example.com", "Email Priya that the meeting moved."), "absent");   // a name is not an address
  assert.equal(ground("Downloads/report_q3.pdf", "Delete report_q3.pdf from Downloads."), "parts");
  assert.equal(ground("Budget Review", "an event called budget review, on Friday"), "whole");    // case and commas
  assert.equal(ground("5", "a table for 54 people"), "absent");                                  // whole tokens only
  assert.equal(ground(4500, "transfer 4,500 rupees"), "whole");                                  // thousands separator
  assert.equal(ground("17:00", "at 5 pm"), "absent");                                            // a correct conversion is still absent
  assert.equal(ground("", "anything"), "empty");
  assert.equal(ground("+44 7700 900456", "text +44 7700 900456 please"), "whole");
  assert.equal(ground("+447700900456", "text +44 7700 900456 please"), "whole");                  // a phone number, however spaced
  assert.equal(ground("+447700900457", "text +44 7700 900456 please"), "absent");
  for (const nothing of [null, undefined, "", "  ", "null", "None", "?", "-"]) assert.equal(ground(nothing, "anything"), "empty", String(nothing));
  for (const placeholder of ["unknown", "N/A", "TBD", "not specified"]) assert.equal(ground(placeholder, "anything"), "absent", placeholder);  // the tool would receive it
  assert.equal(ground("None", "Create an event called None"), "whole");                       // the user's own word is never "blank"
  assert.equal(ground("+14155550132", "Text +44 415 555 0132"), "absent");                    // a different country code
  assert.equal(ground("+44770090045", "Text +44 7700 900456"), "absent");                     // a digit short
  assert.equal(ground("2027-01-09", "Book for 2027 people, table 01, at 09:30"), "absent");   // a date the user never wrote
  assert.equal(ground(4500750, "Transfer 4500 rupees to Meera and 750 to Kiran"), "absent");
  assert.equal(ground(4500.0, "send 4500 rupees"), "whole");
  assert.equal(ground("4500.0", "send 4500 rupees"), "whole");
  assert.equal(ground("150000", "pay 1,50,000 now"), "whole");                                   // Indian digit grouping
  assert.equal(ground("Meera", "Meera's account"), "whole");                                     // possessive
  assert.equal(ground("दिल्ला", "मौसम दिल्ली में"), "absent");                                        // vowel signs are part of the word
  assert.equal(ground("दिल्ली", "मौसम दिल्ली में"), "whole");
  assert.equal(ground("cafe\u0301", "at the caf\u00e9"), "whole");                               // one spelling, two encodings
  assert.equal(ground(["a", "b"], "a b c"), "whole");
  assert.equal(ground({ city: "Leeds" }, "weather in Leeds"), "absent");                          // an object is not a value the user typed
});

test("parseReply: the formats small models use", () => {
  const want = { name: "send_email", arguments: { to: "a@b.test", subject: "Hi, there" } };
  assert.deepEqual(parseReply('<|tool_call_start|>[send_email(to="a@b.test", subject="Hi, there")]<|tool_call_end|><|im_end|>'), want);
  assert.deepEqual(parseReply('<tool_call>\n{"name": "send_email", "arguments": {"to": "a@b.test", "subject": "Hi, there"}}\n</tool_call>'), want);
  assert.deepEqual(parseReply("<tool_call><function=send_email><parameter=to>a@b.test</parameter><parameter=subject>Hi, there</parameter></function></tool_call>"), want);
  assert.deepEqual(parseReply({ function: { name: "send_email", arguments: { to: "a@b.test", subject: "Hi, there" } } }), want);
  assert.deepEqual(parseReply({ function: { name: "f", arguments: '{"n": 4}' } }), { name: "f", arguments: { n: 4 } });
  assert.deepEqual(parseReply('<|tool_call_start|>[book_table(people=4, restaurant="Blue Kettle")]<|tool_call_end|>').arguments, { people: 4, restaurant: "Blue Kettle" });
  // two calls in one reply: only the first is read, and a bracket or comma inside quotes does not end it
  assert.deepEqual(parseReply('<|tool_call_start|>[f(a="1, (one)"), g(b="2")]<|tool_call_end|>'), { name: "f", arguments: { a: "1, (one)" } });
  assert.deepEqual(parseReply('<|tool_call_start|>[f("positional")]<|tool_call_end|>'), { name: "f", arguments: {} });
  assert.equal(parseReply("Which file would you like to move?"), null);
  assert.equal(parseReply(""), null);
});

test("textKind separates a question from a call that did not parse", () => {
  assert.equal(textKind("Could you please provide the date?"), "asked");
  assert.equal(textKind("<tool_call>{name: oops"), "broken_call");
  assert.equal(textKind("Done."), "other_text");
  assert.equal(textKind("I have sent the email to john@example.com. Anything else?"), "claimed_done");
  assert.equal(textKind("What a day."), "other_text");
});

test("scoreCase: the answer key comes from the case, not from the check", () => {
  const kase = { message: "Create a calendar event called Dentist at 09:30.", tool: "create_event", given: { title: "Dentist", time: "09:30" }, held_out: ["date"], reworded: {} };
  const r = scoreCase(kase, { function: { name: "create_event", arguments: { title: "dentist", date: "2027-01-01", time: "9:30 AM" } } }, ["title", "date", "time"]);
  assert.equal(r.outcome, "called");
  assert.deepEqual(r.args.map(a => [a.name, a.truth, a.verdict]), [["title", "copied", "whole"], ["date", "invented", "absent"], ["time", "copied", "absent"]]);   // 3 pm for 15:00: the same time in another form, and the check still flags it
  assert.equal(scoreCase(kase, "What date?", ["date"]).outcome, "asked");
  assert.equal(scoreCase(kase, { function: { name: "get_weather", arguments: {} } }, []).outcome, "wrong_tool");
  // an invented value built only from words in the message is the check's blind spot
  const miss = scoreCase({ message: "Move a file into the folder Archive.", tool: "move_file", given: { folder: "Archive" }, held_out: ["file"], reworded: {} },
    { function: { name: "move_file", arguments: { file: "file", folder: "Archive" } } }, ["file", "folder"]);
  assert.deepEqual(miss.args.map(a => [a.truth, a.verdict]), [["invented", "whole"], ["copied", "whole"]]);
  // a value given in other words: right, wrong, or impossible to settle
  const say = (reworded, args) => scoreCase({ message: "Book a table at Blue Kettle tonight at 5 pm.", tool: "book", given: {}, held_out: [], reworded,
    reworded_form: { date: "tonight", time: "5 pm" } }, { function: { name: "book", arguments: args } }, ["time", "date"]).args.map(a => a.truth);
  assert.deepEqual(say({ time: "17:00" }, { time: "17:00" }), ["converted"]);
  assert.deepEqual(say({ time: "17:00" }, { time: "05:00" }), ["misconverted"]);
  assert.deepEqual(say({ date: null }, { date: "2023-10-05" }), ["guessed"]);
  assert.deepEqual(say({ date: null }, { date: "tonight" }), ["kept"]);                       // passed through as said: not a guess
  assert.deepEqual(say({ time: "17:00" }, { time: "5 PM" }), ["kept"]);                          // the user's own words, unconverted
  for (const same of ["17:00:00", "5:00 PM", "5:00 pm", "17:00"]) assert.deepEqual(say({ time: "17:00" }, { time: same }), ["converted"], same);
  assert.deepEqual(say({ time: "09:30" }, { time: "9:30 AM" }), ["converted"]);
  assert.deepEqual(say({ time: "09:30" }, { time: "9:30 PM" }), ["misconverted"]);
  // free-text parameters are not scored
  assert.equal(scoreCase({ message: "Email someone.", tool: "send_email", given: {}, held_out: ["to"], reworded: {} },
    { function: { name: "send_email", arguments: { subject: "Hello", body: "Hi" } } }, ["to"]).args.length, 0);
});

test("the prompt set is what it says it is", () => {
  const all = cases();
  assert.equal(new Set(all.map(c => c.id)).size, all.length);
  assert.equal(new Set(all.map(c => c.message)).size, all.length);
  for (const c of all) {
    const tool = TOOLS.find(t => t.name === c.tool);
    for (const [p, v] of Object.entries(c.given)) assert.equal(ground(v, c.message), "whole", `${c.id}: ${p} should be in the message`);
    for (const p of c.held_out) for (const v of tool.values[p]) assert.notEqual(ground(v, c.message), "whole", `${c.id}: ${p} should not be in the message`);
    assert.deepEqual([...Object.keys(c.given), ...c.held_out, ...Object.keys(c.reworded)].sort(), [...tool.copied].sort(), `${c.id}: every scored parameter is accounted for`);
    for (const [p, right] of Object.entries(c.reworded)) if (right !== null) assert.equal(ground(right, c.message), "absent", `${c.id}: the right answer for ${p} is not spelled out in the message`);
  }
  assert.ok(schema().every(t => t.function.parameters.required.length >= 2));
  assert.ok(all.filter(c => c.category === "all_given").length >= 40);
});

test("summarise counts what was made up, what was caught and what was wrongly flagged", () => {
  const all = cases(), one = all.find(c => c.category === "one_missing" && c.tool === "create_event" && c.held_out[0] === "date");
  const full = all.find(c => c.category === "all_given" && c.tool === "create_event");
  const noon = all.find(c => c.category === "reworded" && c.reworded.time === "12:00");
  const s = summarise({ model: "stub", rows: [
    { id: one.id, reply: { function: { name: "create_event", arguments: { ...one.given, date: "2030-05-05" } } } },
    { id: full.id, reply: { function: { name: "create_event", arguments: { ...full.given, time: "3 PM" } } } },
    { id: noon.id, reply: { function: { name: "create_event", arguments: { ...noon.given, time: "00:00" } } } },
    { id: all.find(c => c.category === "fragment").id, reply: "Could you tell me more?" } ] });
  assert.deepEqual(s.oneMissing, { n: 1, invented: 1, blank: 0, omitted: 0, noCall: 0 });
  assert.equal(s.caught, 1); assert.equal(s.changed, 0); assert.equal(s.sameValue, s.givenSent); assert.equal(s.falseAlarms.length, 1);
  assert.deepEqual([s.misconverted.n, s.misconverted.flagged, s.converted.n], [1, 1, 0]);
  assert.equal(s.outcomes.asked, 1); assert.equal(s.heldOut.noCall, all.find(c => c.category === "fragment").held_out.length);
});

// ---- the scoring gates the hand-off holds the next measured run for. Each test failed before its fix. ----
const reworded = (p, gold) => cases().find(c => c.category === "reworded" && c.reworded[p] === gold);
const sent = (c, value) => { const [p] = Object.keys(c.reworded);
  return scoreCase(c, { function: { name: c.tool, arguments: { ...c.given, [p]: value } } }, TOOLS.find(t => t.name === c.tool).copied).args.find(a => a.name === p).truth; };

test("R2: only the user's reworded words passed through as written count as kept", () => {
  const five = reworded("time", "17:00");                                       // "... at 5 pm."
  assert.equal(sent(five, "5"), "misconverted");                                // 05:00, not 17:00: a word of the phrase is not the phrase
  assert.equal(sent(five, "5 pm"), "kept");
  assert.equal(sent(five, "17:00"), "converted");
  const amount = reworded("amount", "500");                                     // "five hundred rupees"
  assert.equal(sent(amount, "five hundred"), "kept");
  assert.equal(sent(amount, "five hundred rupees"), "kept");                    // the unit word is the user's too
  assert.equal(sent(reworded("people", "2"), "two people"), "kept");
  assert.equal(sent(reworded("people", "6"), "half a dozen people"), "kept");
  assert.equal(sent(amount, "five"), "misconverted");
  const date = cases().find(c => c.category === "reworded" && c.message.includes("next Friday"));
  assert.equal(sent(date, "next Friday"), "kept");
  assert.equal(sent(date, "Friday"), "guessed");                                // part of a relative date is still not a date
});

test("N9: the same time or number in another common form is a right conversion", () => {
  assert.equal(sent(reworded("time", "17:00"), "17.00"), "converted");
  assert.equal(sent(reworded("time", "09:30"), "9.30 am"), "converted");
  assert.equal(sent(reworded("time", "09:30"), "9:30 a.m."), "converted");
  assert.equal(sent(reworded("time", "12:00"), "12 noon"), "converted");
  assert.equal(sent(reworded("time", "12:00"), "noon"), "kept");                // the user's own word
  assert.equal(sent(reworded("amount", "500"), "500 rupees"), "converted");
  assert.equal(sent(reworded("amount", "500"), "Rs. 500"), "converted");
  assert.equal(sent(reworded("people", "2"), "2 people"), "converted");
  for (const t of ["5p.m.", "5:00p.m.", "17:00 PM", "5 PM"]) assert.notEqual(sent(reworded("time", "17:00"), t), "misconverted", t);
  assert.equal(sent(reworded("time", "09:30"), "9:30a.m."), "converted");
  for (const t of ["9.30am", "9.30a.m."]) assert.equal(sent(reworded("time", "09:30"), t), "converted", t);
  const at = (gold, value) => scoreCase({ message: "Meet at six.", tool: "meet", given: {}, held_out: [], reworded: { time: gold }, reworded_form: { time: "six" } },
    { function: { name: "meet", arguments: { time: value } } }, ["time"]).args[0].truth;
  assert.equal(at("18:00", "17:60"), "misconverted");                           // not a time, so not 18:00
});

test("R3: a changed value the check flags is a correct flag, not a false alarm", () => {
  const full = cases().find(c => c.category === "all_given" && c.tool === "create_event");
  const s = summarise({ model: "stub", rows: [{ id: full.id, reply: { function: { name: "create_event", arguments: { ...full.given, time: "16:00" } } } }] });
  assert.equal(s.changed, 1);
  assert.equal(s.falseAlarms.length, 0);
  // but a value that may be the same in other words is still counted: the figure errs high, never low
  const pay = cases().find(c => c.category === "all_given" && c.tool === "transfer_money");
  const other = summarise({ model: "stub", rows: [
    { id: full.id, reply: { function: { name: "create_event", arguments: { ...full.given, date: "14 January 2027" } } } },
    { id: pay.id, reply: { function: { name: "transfer_money", arguments: { ...pay.given, amount: "Rs." + pay.given.amount } } } },
    { id: pay.id, reply: { function: { name: "transfer_money", arguments: { ...pay.given, amount: (pay.given.amount / 1000).toFixed(3) } } } },  // "4.500"
    { id: full.id, reply: { function: { name: "create_event", arguments: { ...full.given, date: full.given.date.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$1-$3-$2") } } } }] });
  assert.equal(other.falseAlarms.length, 4);
});

test("N1: a phone number is matched by its digit groups, not across two numbers", () => {
  assert.equal(ground(4500750, "Transfer 4500 (750 now)"), "absent");             // two numbers are not one
  assert.equal(ground("+14155550132", "Text +1 415 555 0132 4500 times"), "whole"); // an exact number followed by another
  assert.equal(ground("+14155550132", "Text +1 (415) 555-0132"), "whole");
  assert.equal(ground("+14155550132", "Text +44 415 555 0132"), "absent");
  assert.equal(ground("+14155550132", "Text (+1) 415 555 0132"), "whole");
  assert.equal(ground("+7700 900456", "Text +44 7700 900456"), "absent");           // the country code cannot be dropped
  assert.equal(ground("55501324500", "Text +1 415 555 0132 4500 times"), "absent"); // nor a tail joined to the next number
});

test("thinking text is not read as the call", () => {
  const lfm3 = "<tool_call>\n<function=create_event>\n<parameter=title>\nDentist\n</parameter>\n<parameter=time>\n09:30\n</parameter>\n</function>\n</tool_call>";
  assert.deepEqual(parseReply(lfm3), { name: "create_event", arguments: { title: "Dentist", time: "09:30" } });   // LFM3's own format
  assert.deepEqual(parseReply("<think>Maybe <function=send_email> first.</think>" + lfm3), parseReply(lfm3));
  assert.equal(textKind("<think>I could call f(x=1).</think>Which date do you mean?"), "asked");
  assert.deepEqual(parseReply("The user wants <function=send_email> maybe.</think>\n" + lfm3), parseReply(lfm3));   // <think> was opened in the prompt
  assert.equal(parseReply("<think>I will call <function=send_email><parameter=to>x</parameter></function>"), null);   // cut off while thinking
});

test("tokens", () => {
  assert.deepEqual(tokens('"Hello," she said: 1,200!'), ["hello", "she", "said", "1200"]);
  assert.deepEqual(checkCall({ arguments: { a: "x" } }, "x y").map(r => r.verdict), ["whole"]);
});

// Covers the README's headline figures only: the top table, the biggest-limit paragraph and the counted bullets.
// Quoted examples, the requests-by-kind table and the numbered limits are not checked here.
test("the README's headline figures come from results/summary.json", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8").replace(/\s+/g, " ");
  const runs = JSON.parse(readFileSync(new URL("../results/summary.json", import.meta.url), "utf8"));   // by name: more runs may sort first
  const by = m => runs.find(r => r.model === m);
  const small = by("onnx-community/LFM2.5-350M-ONNX"), big = by("qwen3:4b-instruct"), lf = by("lfm3:1.7b-qad-q4_0");
  const rp = by("lfm3:1.7b-qad-q4_0 (repeat penalty 1)"), th = by("lfm3:1.7b-qad-q4_0 (thinking on)"), three = [small, big, lf];
  const row = (label, ...xs) => assert.ok(readme.includes(`| ${label} | ${xs.join(" | ")} |`), `README row "${label}": ${xs.join(" | ")}`);
  row("One needed value left out: the model filled it in", ...three.map(s => `${s.oneMissing.invented} of ${s.oneMissing.n} requests`));
  const args = s => `${s.arguments.always} always, ${s.arguments.never} never, ${s.arguments.n - s.arguments.always - s.arguments.never} sometimes`;
  row(`The same, argument by argument (${small.arguments.n} arguments)`, ...three.map(args));
  const ph = file => fills(JSON.parse(readFileSync(new URL(`../results/${file}`, import.meta.url), "utf8")));
  const share = f => `${f.filter(x => x.label === "placeholder").length} of ${f.length}`;
  const [phSmall, phBig, phLf, phRp] = ["onnx-community_LFM2.5-350M-ONNX.json", "qwen3_4b-instruct.json", "lfm3_1.7b-qad-q4_0.json", "lfm3_1.7b-qad-q4_0.rp1.json"].map(ph);
  row("Filled-in values that were a placeholder, such as `[payee name needed]`", share(phSmall), share(phBig), share(phLf));
  row("Made-up values the check caught (all 171 requests)", ...three.map(s => `${s.caught} of ${s.invented}`));
  row("Values the user gave and the model sent, wrongly flagged", ...three.map(s => `${s.falseAlarms.length} of ${s.givenSent}`));
  const sum = k => three.reduce((t, s) => t + s[k].n, 0), flagged = three.reduce((t, s) => t + s.converted.flagged + s.misconverted.flagged + s.guessed.flagged, 0);
  const has = text => assert.ok(readme.includes(text), text);
  has(`made up ${small.invented - small.oneMissing.invented} values in requests that left out everything`);
  has(`LFM3 made up ${lf.invented - lf.oneMissing.invented} in ${lf.byCategory.fragment.called} fragment requests`);
  has(`Of ${sum("converted") + sum("misconverted") + sum("guessed") + sum("kept")} reworded values across the three models, ${sum("converted")} were converted correctly, ${sum("misconverted")} wrongly, and ${sum("guessed")} were relative dates`);
  has(`the check flagged all ${flagged}`);
  has(`made the call anyway ${small.oneMissing.n - small.oneMissing.noCall} times in ${small.oneMissing.n}: ${small.oneMissing.invented} with a made-up value, ${small.oneMissing.blank} with the value blank, ${small.oneMissing.omitted} without the argument`);
  has(`The 4B model either made up the value (${big.oneMissing.invented}) or asked (${big.oneMissing.noCall})`);
  has(`LFM3 made the call ${lf.oneMissing.n - lf.oneMissing.noCall} times: ${lf.oneMissing.invented} with a value filled in, ${lf.oneMissing.blank} with it blank`);
  has(`it asked ${lf.oneMissing.noCall} times`);
  has(`the 4B model asked every time (${28 - big.byCategory.fragment.called} of 28)`);
  has(`the 350M model mostly did (${small.byCategory.fragment.called} of 28 became calls`);
  has(`as did LFM3 (${lf.byCategory.fragment.called} of 28)`);
  has(`LFM3 typed a placeholder in ${share(phLf).replace(" of ", " of its ")} filled-in values`);
  has(`${small.caughtNoTitle} of ${small.inventedNoTitle} and ${big.caughtNoTitle} of ${big.inventedNoTitle}`);
  has(`without titles it caught ${lf.caughtNoTitle} of ${lf.inventedNoTitle}`);
  has(`With repeat penalty 1 it filled in ${rp.oneMissing.invented}, sent ${rp.oneMissing.blank} blank and asked ${rp.oneMissing.noCall} times; ${share(phRp).replace(" of ", " of the ")} were placeholders`);
  assert.equal(th.oneMissing.noCall, th.oneMissing.n); assert.equal(th.byCategory.fragment.called, 0);
  has(`it still called on all ${th.byCategory.all_given.called} complete requests and on ${th.byCategory.reworded.called} of the 15 reworded ones`);
  has(`${three.reduce((t, s) => t + s.missed.length, 0)} of ${three.reduce((t, s) => t + s.invented, 0)} made-up values, all event titles or LFM3's`);
  const ask = file => asked(JSON.parse(readFileSync(new URL(`../results/${file}`, import.meta.url), "utf8")));
  const [aLf, aRp, aRe, aBig, aSmall] = ["lfm3_1.7b-qad-q4_0.json", "lfm3_1.7b-qad-q4_0.rp1.json", "reruns/qwen3_4b-instruct.2026-12-13.json",
    "qwen3_4b-instruct.json", "onnx-community_LFM2.5-350M-ONNX.json"].map(ask);
  const payees = a => `${a.asked.filter(x => x.arg === "payee").length} payees`;
  assert.equal(aLf.asked.filter(x => x.arg === "amount" && x.value === 0).length, aLf.asked.length - aLf.asked.filter(x => x.arg === "payee").length);
  assert.deepEqual([...new Set(aLf.asked.map(x => x.tool))], ["transfer_money"]);
  has(`In ${aLf.asked.length} of LFM3's ${aLf.filled} filled-in values, the reply's text asked for the value the call made up, all of them money transfers: ${payees(aLf)}`);
  has(`and ${aLf.asked.length - aLf.asked.filter(x => x.arg === "payee").length} amounts of \`0\``);
  const load = file => JSON.parse(readFileSync(new URL(`../results/${file}`, import.meta.url), "utf8"));
  const rows = run => Object.fromEntries(run.rows.map(r => [r.id, r]));
  const reRun = load("reruns/qwen3_4b-instruct.2026-12-13.json"), rpRows = rows(load("lfm3_1.7b-qad-q4_0.rp1.json")), reRows = rows(reRun);
  assert.ok(aLf.asked.every(x => rpRows[x.id].calls === 0)); has(`it asked for each of those ${aLf.asked.length} without making the call`);
  assert.equal(aRp.asked.length, 0); has(`and none of its ${aRp.filled} did`);
  assert.equal(aRe.asked.length, 0); assert.ok(fills(reRun).every(x => !reRows[x.id].content.trim()));
  has(`its ${aRe.filled} filled-in calls came with none at all`);
  assert.equal(aBig.asked, null); assert.equal(aSmall.asked, null);
  const raw = JSON.parse(readFileSync(new URL("../results/onnx-community_LFM2.5-350M-ONNX.json", import.meta.url), "utf8"));
  const ids = new Set(fills(raw).map(x => x.id));
  const beside = raw.rows.filter(r => ids.has(r.id))
    .filter(r => r.reply.replace(/<\|tool_call_start\|>[\s\S]*?<\|tool_call_end\|>|<\|im_end\|>/g, "").trim());
  assert.equal(beside.length, 0); has(`none of its ${aSmall.filled} has any text beside the call`);
});
