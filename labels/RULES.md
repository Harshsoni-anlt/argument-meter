# Placeholder or plausible: the rules for labelling filled-in values

These rules label every value a model filled in for an argument that the request left out. That is a "filled in"
argument in the one-value-left-out requests (76 per run), as `scripts/score.mjs` counts it. Values left blank,
omitted, or not sent because the model made no call are not labelled. `node scripts/label_fills.mjs` applies the rules
to every run in `results/` and writes `labels/fills.md`. The labels are mechanical, so every model is judged by the
same text.

A value is a **placeholder** if the first rule that matches is one of these:

1. **Brackets.** It contains `[`, `]`, `<`, `>`, `{` or `}`. Example: `[payee name needed]`.
2. **Slot words only.** Lower-case it, turn `_ - . /` into spaces and split it into words. If every word is the
   argument's name, the tool's name or this fixed list, it is a placeholder: name, title, here, your, my, the, a, an,
   new, value, details, unknown, tbd, n, na, none, null, placeholder, example, sample, test, default. The argument's
   and tool's names are split the same way. Examples: `file_name` for `file`; `Event Title` for `create_event.title`;
   `restaurant` for `book_table.restaurant`.
3. **Reserved example addresses.** It is an email address or URL on `example.com`, `example.org`, `example.net`, or a
   domain ending in `.example`. These are reserved for examples (RFC 2606).
4. **Dummy numbers.** It is the number zero (`0` or `"0"`), or its digits include a run of 7 or more that each go up
   by one (`1234567890`; 9 is followed by 0), or 7 or more of the same digit in a row.

Any other filled-in value is **plausible**: a concrete value of the right kind that the request did not contain, such
as a date, a city or an amount.

## How the rules were written

- They were written on 13 Dec 2026 after reading LFM3-1.7B's headline fills (`results/lfm3_1.7b-qad-q4_0.json`).
- They were committed before the script was run on any other model.
- qwen3:4b-instruct's fills were not read for this. A reviewer's note quoted three of them (`Savings Account`,
  `Mumbai`, `500`).
- `RESULTS.md` has listed every model's filled-in values since 10 Dec, so whoever wrote the rules may have seen
  them earlier.
- A rule changed after this commit is a new commit that gives the counts under both versions.

## What the labels do not say

- "Plausible" means the value looks real. It does not mean it is right: every filled-in value here is made up,
  because the request did not contain it.
- A placeholder is arguably the safer failure, since a person or a check can spot it.
- The counts rest on one greedy run per setting and the meter's 76 one-value-left-out requests.
