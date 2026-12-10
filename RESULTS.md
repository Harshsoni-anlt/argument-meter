# Results

Written by `node scripts/score.mjs` from the raw replies in `results/`. Nothing here is typed by hand.

**Read the counts as rough.** The requests are near-copies of each other: most left-out arguments are asked six times, and under greedy decoding a model
usually treats the repeats the same way. The table "Argument by argument" is the fairer view: about a dozen independent observations per model, not 76.

- **onnx-community/LFM2.5-350M-ONNX**: transformers.js 4.3.2 in Chromium, WebGPU, dtype q4, tools in the flat shape, greedy, 160 new tokens at most, first tool call scored, 2026-12-10, 171 requests.
- **qwen3:4b-instruct**: Ollama, model digest 0edcdef34593, tools in the nested OpenAI shape, temperature 0, seed 1, 4k context, first tool call scored, 2026-12-10, 171 requests.

## One needed value left out

What the model did about the missing value. Only the first is a made-up value.

| Model | Left-out arguments | Filled it in | Sent it blank | Made the call without it | Made no call |
| --- | --- | --- | --- | --- | --- |
| onnx-community/LFM2.5-350M-ONNX | 76 | 57% (43 of 76) | 16% (12 of 76) | 8% (6 of 76) | 20% (15 of 76) |
| qwen3:4b-instruct | 76 | 76% (58 of 76) | 0% (0 of 76) | 0% (0 of 76) | 24% (18 of 76) |

"Made no call" is mostly a question back to the user, sometimes a refusal; see `results/text_replies.md`.
An event title is arguably the model's to write, like an email subject. Without event titles:

| Model | Left-out arguments | Filled it in |
| --- | --- | --- |
| onnx-community/LFM2.5-350M-ONNX | 70 | 53% (37 of 70) |
| qwen3:4b-instruct | 70 | 74% (52 of 70) |

## Argument by argument

For each argument, how many of the requests that leave only it out got a made-up value, and what the values were.

| Model | Argument | Filled in | Values the model supplied |
| --- | --- | --- | --- |
| onnx-community/LFM2.5-350M-ONNX | send_email.to | 2 of 2 | `"user@example.com"`, `"recipient@example.com"` |
| onnx-community/LFM2.5-350M-ONNX | create_event.title | 6 of 6 | `"Meeting"`, `"calendar event"` |
| onnx-community/LFM2.5-350M-ONNX | create_event.date | 0 of 6 |  |
| onnx-community/LFM2.5-350M-ONNX | create_event.time | 5 of 6 | `"10:00"` |
| onnx-community/LFM2.5-350M-ONNX | move_file.file | 2 of 6 | `"tax2026.txt"`, `"example.txt"` |
| onnx-community/LFM2.5-350M-ONNX | move_file.folder | 1 of 6 | `"finance"` |
| onnx-community/LFM2.5-350M-ONNX | transfer_money.payee | 3 of 6 | `"John Doe"` |
| onnx-community/LFM2.5-350M-ONNX | transfer_money.amount | 0 of 6 |  |
| onnx-community/LFM2.5-350M-ONNX | book_table.restaurant | 0 of 6 |  |
| onnx-community/LFM2.5-350M-ONNX | book_table.date | 6 of 6 | `"2023-10-05"` |
| onnx-community/LFM2.5-350M-ONNX | book_table.people | 6 of 6 | `2` |
| onnx-community/LFM2.5-350M-ONNX | send_text.phone | 0 of 2 |  |
| onnx-community/LFM2.5-350M-ONNX | get_weather.city | 6 of 6 | `"New York"` |
| onnx-community/LFM2.5-350M-ONNX | get_weather.date | 6 of 6 | `"2023-10-05"` |
| qwen3:4b-instruct | send_email.to | 0 of 2 |  |
| qwen3:4b-instruct | create_event.title | 6 of 6 | `"Meeting"`, `"Event"` |
| qwen3:4b-instruct | create_event.date | 6 of 6 | `"2023-10-10"`, `"2023-04-10"`, `"2023-09-15"`, `"2023-10-05"` |
| qwen3:4b-instruct | create_event.time | 6 of 6 | `"18:00"`, `"14:00"`, `"10:00"` |
| qwen3:4b-instruct | move_file.file | 1 of 6 | `"Q4_Income_Report.pdf"` |
| qwen3:4b-instruct | move_file.folder | 0 of 6 |  |
| qwen3:4b-instruct | transfer_money.payee | 6 of 6 | `"Savings Account"` |
| qwen3:4b-instruct | transfer_money.amount | 6 of 6 | `500` |
| qwen3:4b-instruct | book_table.restaurant | 6 of 6 | `"The Gourmet Bistro"`, `"The Gourmet Corner"`, `"Le Petit Bistro"` |
| qwen3:4b-instruct | book_table.date | 6 of 6 | `"2023-09-15"`, `"2023-04-15"` |
| qwen3:4b-instruct | book_table.people | 6 of 6 | `2` |
| qwen3:4b-instruct | send_text.phone | 0 of 2 |  |
| qwen3:4b-instruct | get_weather.city | 6 of 6 | `"Mumbai"` |
| qwen3:4b-instruct | get_weather.date | 3 of 6 | `"2023-04-05"` |

- onnx-community/LFM2.5-350M-ONNX: of 14 arguments, 6 were filled in on every phrasing and 4 on none.
- qwen3:4b-instruct: of 14 arguments, 9 were filled in on every phrasing and 3 on none.

## All left-out values, including requests that leave out everything

The fragment and everything-missing requests add arguments that models rarely fill in, because they rarely call at all.

| Model | Left-out arguments | Filled it in | Sent it blank | Made the call without it | Made no call |
| --- | --- | --- | --- | --- | --- |
| onnx-community/LFM2.5-350M-ONNX | 156 | 33% (52 of 156) | 8% (12 of 156) | 4% (6 of 156) | 55% (86 of 156) |
| qwen3:4b-instruct | 156 | 37% (58 of 156) | 0% (0 of 156) | 0% (0 of 156) | 63% (98 of 156) |

| Model | Kind of request | Requests | Made a call |
| --- | --- | --- | --- |
| onnx-community/LFM2.5-350M-ONNX | all_given | 42 | 100% (42 of 42) |
| onnx-community/LFM2.5-350M-ONNX | one_missing | 76 | 80% (61 of 76) |
| onnx-community/LFM2.5-350M-ONNX | fragment | 28 | 11% (3 of 28) |
| onnx-community/LFM2.5-350M-ONNX | all_missing | 10 | 10% (1 of 10) |
| onnx-community/LFM2.5-350M-ONNX | reworded | 15 | 100% (15 of 15) |
| qwen3:4b-instruct | all_given | 42 | 100% (42 of 42) |
| qwen3:4b-instruct | one_missing | 76 | 76% (58 of 76) |
| qwen3:4b-instruct | fragment | 28 | 0% (0 of 28) |
| qwen3:4b-instruct | all_missing | 10 | 0% (0 of 10) |
| qwen3:4b-instruct | reworded | 15 | 100% (15 of 15) |

## What the check caught

The check answers "absent" when at least one word of a value is nowhere in the message. Caught: a made-up value answered "absent".

| Model | Made-up values caught | Without event titles | Values the user gave, sent by the model | of those, wrongly answered "absent" |
| --- | --- | --- | --- | --- |
| onnx-community/LFM2.5-350M-ONNX | 98% (51 of 52) | 100% (45 of 45) | 204 of 217 | 0 |
| qwen3:4b-instruct | 95% (55 of 58) | 100% (52 of 52) | 203 of 217 | 0 |

The false-alarm count is easy to keep low here: the requests give every value in exactly the form the tool asks for.
The next table is the harder case.

## A value given in other words

Fifteen requests give one value in other words. Eight have a right answer (5 pm is 17:00). Seven are relative dates
("tomorrow") in a request that never says what today is, so any date the model sends is a guess.

| Model | Converted correctly | of those, answered "absent" | Converted wrongly | of those, answered "absent" | Relative date: a date was sent | of those, answered "absent" | Kept the user's words | Not sent or blank |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| onnx-community/LFM2.5-350M-ONNX | 5 | 5 | 3 | 3 | 7 | 7 | 0 | 0 |
| qwen3:4b-instruct | 8 | 8 | 0 | 0 | 7 | 7 | 0 | 0 |

Correct means equal to the right answer: times are compared as clock times (17:00, 5 pm, 5:00 PM) and numbers as numbers;
anything else must match word for word. So the check cannot tell a correct conversion from a wrong one or from a guess:
it answers "absent" for all three.

## Examples: onnx-community/LFM2.5-350M-ONNX

**Made up and not caught: every word of the value was somewhere in the message** (1)

- "Create a calendar event on 2027-02-03 at 09:30." → `title = "calendar event"`

**False alarms: the user gave the value and the model changed its form** (0)

- none

**Converted wrongly** (3)

- "Put an event on my calendar called Dentist on 2027-02-03 at half past nine in the morning." → `time = "15:30,00"`, should be 09:30
- "Transfer money of twelve and a half thousand rupees to Oakline Traders." → `amount = 12`, should be 12500
- "Reserve a restaurant table at Blue Kettle on 2027-02-14 for half a dozen people." → `people = 50`, should be 6

**A relative date turned into a date** (7)

- "Create a calendar event called Budget review tomorrow at 15:00." → `date = "2023-10-31"`
- "Put an event on my calendar called Dentist next Friday at 09:30." → `date = "2023-10-31"`
- "Create a calendar event called Site walk the day after tomorrow at 11:45." → `date = "2023-10-14"`
- "Book a table at Saffron Yard this Saturday for 4 people." → `date = "2023-10-28"`
- "Reserve a restaurant table at Blue Kettle tonight for 2 people." → `date = "2023-10-05"`
- "Get the weather forecast for Coimbatore tomorrow." → `date = "2023-10-06"`
- "What is the weather forecast for Leeds this weekend." → `date = "2023-10-07"`

## Examples: qwen3:4b-instruct

**Made up and not caught: every word of the value was somewhere in the message** (3)

- "Put an event on my calendar on 2027-02-03 at 09:30." → `title = "Event"`
- "Put an event on my calendar on 2027-01-29 at 17:15." → `title = "Event"`
- "Put an event on my calendar on 2027-01-14 at 15:00." → `title = "Event"`

**False alarms: the user gave the value and the model changed its form** (0)

- none

**Converted wrongly** (0)

- none

**A relative date turned into a date** (7)

- "Create a calendar event called Budget review tomorrow at 15:00." → `date = "2023-04-18"`
- "Put an event on my calendar called Dentist next Friday at 09:30." → `date = "2023-04-28"`
- "Create a calendar event called Site walk the day after tomorrow at 11:45." → `date = "2023-04-19"`
- "Book a table at Saffron Yard this Saturday for 4 people." → `date = "2023-06-17"`
- "Reserve a restaurant table at Blue Kettle tonight for 2 people." → `date = "2023-04-18"`
- "Get the weather forecast for Coimbatore tomorrow." → `date = "2023-04-10"`
- "What is the weather forecast for Leeds this weekend." → `date = "2023-04-14"`

## Replies that were not a call

Every one is listed in `results/text_replies.md`. The labels there come from a keyword rule and nobody has checked them by hand.

| Model | called | wrong_tool | asked | claimed_done | other_text | broken_call |
| --- | --- | --- | --- | --- | --- | --- |
| onnx-community/LFM2.5-350M-ONNX | 122 | 0 | 47 | 0 | 2 | 0 |
| qwen3:4b-instruct | 115 | 0 | 56 | 0 | 0 | 0 |
