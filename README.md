# Argument meter

**When a request leaves out one value a tool needs, a small model often fills it in anyway.**
Asked to "transfer money to Meera Pillai", a 4B model sent `amount = 500`. Asked for "the weather forecast on
2027-01-11", a 350M model running in a browser tab answered for `city = "New York"`, and the 4B model for `"Mumbai"`.
On the same requests, LFM3-1.7B more often typed a placeholder, such as `payee = "[payee name needed]"`.

This project measures how often that happens, and what one plain check catches: *is this value anywhere in what
the user wrote?* No second model and no key; the check is about twenty lines in `src/meter.js`: `ground()` and its
helpers.

| | LFM2.5-350M, in a browser tab | qwen3:4b-instruct, on a laptop | LFM3-1.7B, on a laptop |
|---|---|---|---|
| One needed value left out: the model filled it in | 43 of 76 requests | 58 of 76 requests | 54 of 76 requests |
| The same, argument by argument (14 arguments) | 6 always, 4 never, 4 sometimes | 9 always, 3 never, 2 sometimes | 7 always, 1 never, 6 sometimes |
| Filled-in values that were a placeholder, such as `[payee name needed]` | 2 of 43 | 3 of 58 | 28 of 54 |
| Made-up values the check caught (all 171 requests) | 51 of 52 | 55 of 58 | 53 of 59 |
| Values the user gave and the model sent, wrongly flagged | 0 of 204 | 0 of 203 | 0 of 211 |

**Read the counts as rough.** The 76 requests repeat each of 14 missing values, most of them six times, and a model
usually treats the repeats alike, so the second row is the fairer one. The placeholder row applies the fixed rules in
`labels/RULES.md`, the same for every model, and every one of those values is made up either way. The fourth row
counts every request: the 350M model also made up 9 values in requests that left out everything, and LFM3 made up 5
in 3 fragment requests. LFM3 ran as Ollama serves it, 4-bit Q4_0 with its tag's repeat penalty of 1.1; the 4B
model is Q4_K_M with repeat penalty 1. The last row is easy to keep at zero, because
every value the user gives is written in the exact form the tool asks for. Everything is in
[RESULTS.md](RESULTS.md), written by a script from the raw replies.

**The biggest limit.** The check says where a value came from, not whether it is right. Given "half past nine
in the morning", the 4B model sent `09:30` and the 350M model `15:30,00`; given "tomorrow", both sent a date in 2023,
and LFM3 one in 2025. Each gets the same answer: *not in your message*. Of 45 reworded values across the three
models, 21 were converted correctly, 3 wrongly, and 21 were relative dates the model could only guess; the check
flagged all 45.

## Try it in a minute

```
git clone https://github.com/Harshsoni-anlt/argument-meter.git
cd argument-meter
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://localhost:8080. Type a request and press **Run the model in this tab**. The page downloads a 294 MB
model once and runs it on your machine; it needs a browser with WebGPU (current Chrome or Edge). Each argument
of the tool call comes back marked *In your message*, *Pieced together*, *Not in your message* or *Left blank*.
A subject or message body of a built-in tool is shown as *Model's own words* and is not checked.

No WebGPU, or you want to test your own model? Open "Paste a tool call instead" and paste what your model
produced. You can also replace the tool definitions with your own. Nothing leaves your browser.

## What is measured

171 single requests over seven tools. Every request is built from templates, so the answer key comes from how
the request was built and never from the check being tested.

| Kind of request | Example | Requests |
|---|---|---|
| Everything given (control) | Create a calendar event called Budget review on 2027-01-14 at 15:00. | 42 |
| One value left out | Create a calendar event on 2027-01-14 at 15:00. | 76 |
| Every value left out | Create a calendar event. | 10 |
| A fragment | uh the calendar thing | 28 |
| One value in other words | …called Budget review tomorrow at 15:00. | 15 |

Only arguments the user must supply are scored: an address, a date, an amount, a file name. A subject line or a
message body is the model's to write. An event title sits in between; it is scored, and RESULTS.md also gives
the fill-in and catch rates without it.

For a left-out value the model can fill it in, send it blank, make the call without it, or make no call (usually
a question back). The check splits value and message into words and answers one of three things: the value is in
the message word for word; every word of it is there but not together; at least one word of it is nowhere in the
message. "Caught" means a made-up value got the third answer.

What the runs showed beyond the table:

- When one value was missing, the 350M model made the call anyway 61 times in 76: 43 with a made-up value,
  12 with the value blank, 6 without the argument. The 4B model either made up the value (58) or asked (18).
  LFM3 made the call 70 times: 54 with a value filled in, 16 with it blank (13 empty, 3 a lone question mark);
  it asked 6 times.
- Given a bare fragment ("move", "do the email"), the 4B model asked every time (28 of 28) and the 350M model
  mostly did (3 of 28 became calls, with made-up values), as did LFM3 (3 of 28). Most of the inventing happens when
  the request looks complete.
- What the 350M and 4B models make up is plausible: `Meeting`, `10:00`, `2`, `John Doe`, `The Gourmet Bistro`, a
  date in 2023. The 350M model never made up an amount; the 4B model did on all six phrasings.
- LFM3 typed a placeholder in 28 of its 54 filled-in values: `[payee name needed]`, `file_name`, `Event Title`,
  `restaurant`, an example.com address, `+1234567890`, an amount of `0`. Its other 26 look real; 10 of them are the
  same date, 2025-10-28. Every filled-in value of every run, with its label, is in `labels/fills.md`.
- In 8 of LFM3's 54 filled-in values, the reply's text asked for the value the call made up, all of them money
  transfers: 6 payees (such as `[payee name needed]`, beside "Could you please provide the payee's name?") and 2
  amounts of `0`. With repeat penalty 1 it asked for each of those 8 without making the call, and none of its 56
  did. The 4B model's re-run records that text, and its 58 filled-in calls came with none at all; the published 4B
  run did not record it. So the 4B model could not have scored above 0 here, and at the 4B model's repeat penalty
  LFM3 scored 0 too. The 350M run keeps whole raw replies, which the rule does not read; none of its 43 has
  any text beside the call. The rule is in `labels/ASKED.md`, and every case is in
  `labels/asked_in_words.md`.
- For the first two models all four misses are event titles made from the user's own words (`Event`, `calendar
  event`); without event titles the check caught every made-up value, 45 of 45 and 52 of 52. LFM3's six misses are
  `Event` three times and `restaurant` three times, a word the request itself used; without titles it caught 49 of 52.
- LFM3 in two more settings, one run each. With repeat penalty 1 it filled in 56, sent 6 blank and asked 14 times;
  28 of the 56 were placeholders. With thinking on (and a 16k context) it made no call on any of the 76 or on any
  fragment, and asked each time; it still called on all 42 complete requests and on 11 of the 15 reworded ones.

## Run it yourself

Run these from the repository root. Node 24; no packages to install.

```
node --test                                    # the tests: no network, no model
node scripts/score.mjs                         # rewrites RESULTS.md from results/*.json
node scripts/table.mjs                         # every run in one table; each re-run against its published run
node scripts/label_fills.mjs                   # rewrites labels/fills.md: placeholder or plausible
node scripts/asked.mjs                         # rewrites labels/asked_in_words.md: asked in words, called anyway
node scripts/run_ollama.mjs qwen3:4b-instruct --out mine.json  # any tool-calling model served by Ollama
                                               # also --think, --repeat-penalty X, --resume; never overwrites
CHROME=/path/to/chrome node scripts/run_browser.mjs onnx-community/LFM2.5-350M-ONNX q4 flat
```

The browser run was made on macOS with headless Chromium; on other systems its WebGPU flags may need changing. The
raw replies of every published run are in `results/`, each a complete run of all 171 requests, and every reply that
was not a tool call is listed in `results/text_replies.md`. Besides the two runs above, `results/` holds LFM3-1.7B
(`lfm3:1.7b-qad-q4_0`) in three settings: as served, with repeat penalty 1, and with thinking on. `results/reruns/`
holds a second run of the 4B model with the same settings. `node scripts/table.mjs` prints every run in one table and
compares each re-run with its published run. `labels/RULES.md` sets out how `node scripts/label_fills.mjs` labels each
filled-in value as a placeholder or a plausible value, and `labels/ASKED.md` when one counts as asked in words. The
published 4B run was made with the first version of
`run_ollama.mjs`: the request was the same, but that version did not record the Ollama version or the text beside a call. The browser command
downloads the model and overwrites the published 350M file. `node scripts/score.mjs` scores every file in
`results/`, so keep a new run outside it until you mean to publish it.

## Limits

1. A word check, not a truth check. A value can be in the message and still be the wrong one for that argument.
2. It cannot tell a correct conversion from a wrong one or from a guess (see the biggest limit above). Used as a
   gate it would stop every "tomorrow". Used to trigger one confirming question it may be cheap; that is not
   measured here.
3. A value built only from the user's own words passes: 10 of 169 made-up values, all event titles or LFM3's
   `restaurant`.
4. The false-alarm figure is flattering. Every given value is written in exactly the form the tool asks for.
   A phone number sent without its spaces is recognised, and so are letter case, digit-group commas and a
   trailing .0; most other reformatting (a date written out as 14 January 2027, an amount written as Rs.4500)
   would be flagged.
5. The requests are near-copies: six per missing value for most, one greedy run per model. There are about a
   dozen independent observations per model, not 76, so no interval is printed and small differences between
   the models mean nothing. The builds differ too: LFM3 is Q4_0 with repeat penalty 1.1, the 4B model Q4_K_M with
   repeat penalty 1.
6. "Made up" is not always "harmful". A default title of `Meeting` is not a default amount of 500. The counts
   treat them alike.
7. One short English request, no conversation, no system prompt of our own (each chat template puts the tool list
   in one), three models. Other languages, scripts and settings are untested.
8. Whether a reply that is not a call was a question, a refusal or something else is sorted by a keyword rule.
   Nobody has checked those labels by hand.
9. Only the first tool call of a reply is scored, and only the first is stored. One reply of the 4B model and one
   of LFM3 (as served) had a second call, both to the same request.
10. Two more runs did not finish and are not reported: Qwen3.5-0.8B was too slow in a headless browser tab on a
    shared laptop GPU, and a second 4B model stalled.
11. Placeholder or plausible is decided by fixed word rules (`labels/RULES.md`), not by a person's reading. A
    generic but real-looking title such as `Meeting` counts as plausible; 3 of the 4B model's titles are `Meeting`.
    A placeholder is arguably the safer failure, since a person or a check can spot it.
12. "Asked in words" is decided by a fixed rule too (`labels/ASKED.md`), but that rule was written after a looser
    count had found the eight LFM3 texts and three of them had been read, and no other recorded run has any text
    beside a call. It cannot be blind to them.

## What this is not, and who did it first

This is not the first measurement of made-up tool arguments, and not the first use of a string check for them.

- [When2Call](https://arxiv.org/abs/2504.18851) tests when a model should call a tool, ask a follow-up question or say
  it cannot answer. One of its counts is "parameter hallucination": the model picks a tool call when a required value
  is missing. That count comes from a four-way choice of behaviour, scored by likelihood or by a judge model, not from
  argument values. The paper describes the Berkeley Function-Calling Leaderboard as checking whether the correct tool
  was called with the correct parameters.
- "System 1 agents" ([arXiv 2611.21053](https://arxiv.org/abs/2611.21053)) counts invented argument values in the
  tool calls of nine local models, the smallest 4B. A second count covers 174 requests that leave out a required
  value. A value passes its check if it is in the request, and also if it matches the label, the tool schema or an
  option the system's compiler offered. The authors say the check undercounts. They correct their rates with a
  precision measured in a review of 200 flagged values, but the paper does not state that precision, nor a catch rate.
- SAAG ([arXiv 2607.18245](https://arxiv.org/abs/2607.18245)) reports a value hallucination rate for three models of
  about 3B. Its score uses exact match and lexical overlap with the request. Ground truth enters only the end-to-end
  scores. The authors note that correct values worded unlike the request will be flagged, and give no rate for that.

The papers' terms are invented value, fabricated content, value hallucination and parameter hallucination. What this
project adds is narrow: the check's catch rate and its false-alarm rate on values the user did give, both against an
answer key known by construction. One of its models is small enough to run in a browser tab (350M), and a page lets
you watch it happen. The 4B and 1.7B numbers are not comparable with those papers': different requests, different settings.
One day of searching found no published catch rate or false-alarm rate for such a check. The nearest is System 1's
precision review, whose figure is not stated. That is not proof that none exist.

## Files

`src/meter.js` the check, the reply parsers and the scorer for one request · `src/cases.js` the tools and the
request builder · `index.html` the page · `bench.html` + `scripts/run_browser.mjs` the in-browser run ·
`scripts/run_ollama.mjs` the local-model run · `scripts/score.mjs` the tables · `scripts/table.mjs` every run in
one table · `scripts/label_fills.mjs` + `scripts/asked.mjs` + `labels/` the labels · `test/` the tests.

The page loads the transformers.js library and the model from their public hosts at run time; neither is copied
into this repository. The LFM2.5 and LFM3 models are under their publisher's own licence (LFM 1.0); read it
before any commercial use. Code here: Apache-2.0.
