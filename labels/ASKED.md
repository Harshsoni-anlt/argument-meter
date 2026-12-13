# Asked in words, called anyway: the rule

A reply can make the tool call with a made-up value and, in its text, still ask for that value. This file says when
a filled-in value counts as "asked in words". `scripts/asked.mjs` applies the rule; `labels/asked_in_words.md` is its output.

## What is looked at

- **The values:** every filled-in value in the one-value-left-out requests, as `fills()` in `scripts/label_fills.mjs`
  lists it. These are the same values `labels/RULES.md` labels.
- **The text:** the reply's text beside the call, the row's `content` field. Thinking text (the `thinking` field) is
  never read.
- **Runs that did not record the text:** some runners stored only the call. A run counts as recorded only if every
  row with a call has a `content` field. Otherwise it is reported as "not recorded", never as 0.

## The rule

A filled-in value counts as asked in words when the text does both of these.

1. **It asks.** It contains a question mark, or one of these phrases, case ignored: "i need", "please provide",
   "please specify", "please tell", "could you", "can you", "let me know".
2. **It names the missing argument.** It contains the argument's name as a whole word, case ignored; "payee's"
   counts for `payee`. The one exception is `to`, which is too common a word to count. For `to`, the words
   "recipient" or "email" from its schema description count instead.

If the text asks about a different argument from the one that was filled in, that value does not count.

## How the rule was written

- Written on 13 Dec 2026, after a by-hand count on LFM3-1.7B's headline run with a looser test (a question mark or
  "I need" anywhere in the text). That count found text that asks in 8 of its 54 filled-in values, and three of the
  eight texts were read.
- Before writing it, I checked which other runs have any text beside a call. The repeat-penalty-1 run, the
  thinking-on run and the 4B re-run in `results/reruns/` recorded the text, and none has any beside a call. The 4B
  headline run and the 350M run did not record it.
- So this rule cannot be blind to the eight texts. It was committed before the script ran on any run, and it is not
  changed after.
