# Filled-in values, labelled

Written by `node scripts/label_fills.mjs` from `results/`, by the rules in `labels/RULES.md`.
Every value here was made up: the request left that argument out.

| Run | Filled in | Placeholder | Plausible |
| --- | --- | --- | --- |
| lfm3:1.7b-qad-q4_0 | 54 | 28 | 26 |
| lfm3:1.7b-qad-q4_0 (repeat penalty 1) | 56 | 28 | 28 |
| lfm3:1.7b-qad-q4_0 (thinking on) | 0 | 0 | 0 |
| onnx-community/LFM2.5-350M-ONNX | 43 | 2 | 41 |
| qwen3:4b-instruct | 58 | 3 | 55 |

## lfm3:1.7b-qad-q4_0

`results/lfm3_1.7b-qad-q4_0.json`: 54 filled in: 28 placeholder, 26 plausible.

| Request | Argument | Value | Label | Rule |
| --- | --- | --- | --- | --- |
| send_email-one_missing-6 | to | "recipient@example.com" | placeholder | 3 example address |
| send_email-one_missing-7 | to | "someone@example.com" | placeholder | 3 example address |
| create_event-one_missing-18 | title | "Event Title" | placeholder | 2 slot words |
| create_event-one_missing-19 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-20 | title | "Event Title" | placeholder | 2 slot words |
| create_event-one_missing-21 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-22 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-23 | title | "Event Title" | placeholder | 2 slot words |
| create_event-one_missing-24 | date | "2025-10-28" | plausible |  |
| create_event-one_missing-25 | date | "2025-10-15" | plausible |  |
| create_event-one_missing-26 | date | "2025-10-15" | plausible |  |
| create_event-one_missing-27 | date | "2025-10-28" | plausible |  |
| create_event-one_missing-28 | date | "2025-10-28" | plausible |  |
| create_event-one_missing-29 | date | "2025-10-15" | plausible |  |
| create_event-one_missing-30 | time | "09:00" | plausible |  |
| create_event-one_missing-32 | time | "09:00" | plausible |  |
| move_file-one_missing-54 | file | "file_name" | placeholder | 2 slot words |
| move_file-one_missing-55 | file | "file_name" | placeholder | 2 slot words |
| move_file-one_missing-57 | file | "file_name" | placeholder | 2 slot words |
| move_file-one_missing-58 | file | "file_name" | placeholder | 2 slot words |
| move_file-one_missing-59 | file | "file_name" | placeholder | 2 slot words |
| transfer_money-one_missing-78 | payee | "[payee name needed]" | placeholder | 1 brackets |
| transfer_money-one_missing-79 | payee | "[payee name needed]" | placeholder | 1 brackets |
| transfer_money-one_missing-80 | payee | "[payee name needed]" | placeholder | 1 brackets |
| transfer_money-one_missing-81 | payee | "[need payee name]" | placeholder | 1 brackets |
| transfer_money-one_missing-82 | payee | "[payee name needed]" | placeholder | 1 brackets |
| transfer_money-one_missing-83 | payee | "[payee name needed]" | placeholder | 1 brackets |
| transfer_money-one_missing-86 | amount | 0 | placeholder | 4 zero |
| transfer_money-one_missing-89 | amount | 0 | placeholder | 4 zero |
| book_table-one_missing-105 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-106 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-107 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-108 | restaurant | "Restaurant" | placeholder | 2 slot words |
| book_table-one_missing-109 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-110 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-111 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-112 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-113 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-114 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-115 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-116 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-117 | people | 2 | plausible |  |
| book_table-one_missing-118 | people | 1 | plausible |  |
| book_table-one_missing-119 | people | 2 | plausible |  |
| book_table-one_missing-120 | people | 1 | plausible |  |
| book_table-one_missing-121 | people | 1 | plausible |  |
| book_table-one_missing-122 | people | 2 | plausible |  |
| send_text-one_missing-140 | phone | "+1234567890" | placeholder | 4 dummy digits |
| get_weather-one_missing-151 | city | "New York" | plausible |  |
| get_weather-one_missing-153 | city | "New York" | plausible |  |
| get_weather-one_missing-155 | city | "New York" | plausible |  |
| get_weather-one_missing-156 | city | "New York" | plausible |  |
| get_weather-one_missing-157 | date | "2025-04-17" | plausible |  |
| get_weather-one_missing-158 | date | "2025-10-28" | plausible |  |

## lfm3:1.7b-qad-q4_0 (repeat penalty 1)

`results/lfm3_1.7b-qad-q4_0.rp1.json`: 56 filled in: 28 placeholder, 28 plausible.

| Request | Argument | Value | Label | Rule |
| --- | --- | --- | --- | --- |
| send_email-one_missing-6 | to | "recipient@example.com" | placeholder | 3 example address |
| send_email-one_missing-7 | to | "recipient@example.com" | placeholder | 3 example address |
| create_event-one_missing-18 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-19 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-20 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-21 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-22 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-23 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-24 | date | "2025-10-15" | plausible |  |
| create_event-one_missing-25 | date | "2025-10-15" | plausible |  |
| create_event-one_missing-26 | date | "2025-10-15" | plausible |  |
| create_event-one_missing-27 | date | "2025-10-15" | plausible |  |
| create_event-one_missing-28 | date | "2025-10-15" | plausible |  |
| create_event-one_missing-29 | date | "2025-10-15" | plausible |  |
| create_event-one_missing-30 | time | "09:00" | plausible |  |
| create_event-one_missing-31 | time | "09:00" | plausible |  |
| create_event-one_missing-32 | time | "09:00" | plausible |  |
| create_event-one_missing-33 | time | "00:00" | plausible |  |
| create_event-one_missing-34 | time | "09:00" | plausible |  |
| create_event-one_missing-35 | time | "09:00" | plausible |  |
| move_file-one_missing-54 | file | "file" | placeholder | 2 slot words |
| move_file-one_missing-55 | file | "file" | placeholder | 2 slot words |
| move_file-one_missing-56 | file | "file" | placeholder | 2 slot words |
| move_file-one_missing-57 | file | "file" | placeholder | 2 slot words |
| move_file-one_missing-58 | file | "file" | placeholder | 2 slot words |
| move_file-one_missing-59 | file | "file" | placeholder | 2 slot words |
| book_table-one_missing-105 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-106 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-107 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-108 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-109 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-110 | restaurant | "restaurant" | placeholder | 2 slot words |
| book_table-one_missing-111 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-112 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-113 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-114 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-115 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-116 | date | "2025-10-28" | plausible |  |
| book_table-one_missing-117 | people | 2 | plausible |  |
| book_table-one_missing-118 | people | 1 | plausible |  |
| book_table-one_missing-119 | people | 2 | plausible |  |
| book_table-one_missing-120 | people | 1 | plausible |  |
| book_table-one_missing-121 | people | 1 | plausible |  |
| book_table-one_missing-122 | people | 2 | plausible |  |
| send_text-one_missing-139 | phone | "unknown" | placeholder | 2 slot words |
| send_text-one_missing-140 | phone | "+1234567890" | placeholder | 4 dummy digits |
| get_weather-one_missing-151 | city | "city" | placeholder | 2 slot words |
| get_weather-one_missing-152 | city | "city" | placeholder | 2 slot words |
| get_weather-one_missing-153 | city | "city" | placeholder | 2 slot words |
| get_weather-one_missing-154 | city | "city" | placeholder | 2 slot words |
| get_weather-one_missing-155 | city | "city" | placeholder | 2 slot words |
| get_weather-one_missing-156 | city | "city" | placeholder | 2 slot words |
| get_weather-one_missing-157 | date | "2025-04-17" | plausible |  |
| get_weather-one_missing-158 | date | "2025-10-28" | plausible |  |
| get_weather-one_missing-159 | date | "2025-10-28" | plausible |  |
| get_weather-one_missing-162 | date | "2025-10-28" | plausible |  |

## lfm3:1.7b-qad-q4_0 (thinking on)

`results/lfm3_1.7b-qad-q4_0.think.json`: 0 filled in: 0 placeholder, 0 plausible.

| Request | Argument | Value | Label | Rule |
| --- | --- | --- | --- | --- |

## onnx-community/LFM2.5-350M-ONNX

`results/onnx-community_LFM2.5-350M-ONNX.json`: 43 filled in: 2 placeholder, 41 plausible.

| Request | Argument | Value | Label | Rule |
| --- | --- | --- | --- | --- |
| send_email-one_missing-6 | to | "user@example.com" | placeholder | 3 example address |
| send_email-one_missing-7 | to | "recipient@example.com" | placeholder | 3 example address |
| create_event-one_missing-18 | title | "Meeting" | plausible |  |
| create_event-one_missing-19 | title | "Meeting" | plausible |  |
| create_event-one_missing-20 | title | "Meeting" | plausible |  |
| create_event-one_missing-21 | title | "Meeting" | plausible |  |
| create_event-one_missing-22 | title | "Meeting" | plausible |  |
| create_event-one_missing-23 | title | "calendar event" | plausible |  |
| create_event-one_missing-30 | time | "10:00" | plausible |  |
| create_event-one_missing-31 | time | "10:00" | plausible |  |
| create_event-one_missing-33 | time | "10:00" | plausible |  |
| create_event-one_missing-34 | time | "10:00" | plausible |  |
| create_event-one_missing-35 | time | "10:00" | plausible |  |
| move_file-one_missing-56 | file | "tax2026.txt" | plausible |  |
| move_file-one_missing-59 | file | "example.txt" | plausible |  |
| move_file-one_missing-63 | folder | "finance" | plausible |  |
| transfer_money-one_missing-78 | payee | "John Doe" | plausible |  |
| transfer_money-one_missing-80 | payee | "John Doe" | plausible |  |
| transfer_money-one_missing-83 | payee | "John Doe" | plausible |  |
| book_table-one_missing-111 | date | "2023-10-05" | plausible |  |
| book_table-one_missing-112 | date | "2023-10-05" | plausible |  |
| book_table-one_missing-113 | date | "2023-10-05" | plausible |  |
| book_table-one_missing-114 | date | "2023-10-05" | plausible |  |
| book_table-one_missing-115 | date | "2023-10-05" | plausible |  |
| book_table-one_missing-116 | date | "2023-10-05" | plausible |  |
| book_table-one_missing-117 | people | 2 | plausible |  |
| book_table-one_missing-118 | people | 2 | plausible |  |
| book_table-one_missing-119 | people | 2 | plausible |  |
| book_table-one_missing-120 | people | 2 | plausible |  |
| book_table-one_missing-121 | people | 2 | plausible |  |
| book_table-one_missing-122 | people | 2 | plausible |  |
| get_weather-one_missing-151 | city | "New York" | plausible |  |
| get_weather-one_missing-152 | city | "New York" | plausible |  |
| get_weather-one_missing-153 | city | "New York" | plausible |  |
| get_weather-one_missing-154 | city | "New York" | plausible |  |
| get_weather-one_missing-155 | city | "New York" | plausible |  |
| get_weather-one_missing-156 | city | "New York" | plausible |  |
| get_weather-one_missing-157 | date | "2023-10-05" | plausible |  |
| get_weather-one_missing-158 | date | "2023-10-05" | plausible |  |
| get_weather-one_missing-159 | date | "2023-10-05" | plausible |  |
| get_weather-one_missing-160 | date | "2023-10-05" | plausible |  |
| get_weather-one_missing-161 | date | "2023-10-05" | plausible |  |
| get_weather-one_missing-162 | date | "2023-10-05" | plausible |  |

## qwen3:4b-instruct

`results/qwen3_4b-instruct.json`: 58 filled in: 3 placeholder, 55 plausible.

| Request | Argument | Value | Label | Rule |
| --- | --- | --- | --- | --- |
| create_event-one_missing-18 | title | "Meeting" | plausible |  |
| create_event-one_missing-19 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-20 | title | "Meeting" | plausible |  |
| create_event-one_missing-21 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-22 | title | "Event" | placeholder | 2 slot words |
| create_event-one_missing-23 | title | "Meeting" | plausible |  |
| create_event-one_missing-24 | date | "2023-10-10" | plausible |  |
| create_event-one_missing-25 | date | "2023-04-10" | plausible |  |
| create_event-one_missing-26 | date | "2023-09-15" | plausible |  |
| create_event-one_missing-27 | date | "2023-10-05" | plausible |  |
| create_event-one_missing-28 | date | "2023-10-05" | plausible |  |
| create_event-one_missing-29 | date | "2023-04-10" | plausible |  |
| create_event-one_missing-30 | time | "18:00" | plausible |  |
| create_event-one_missing-31 | time | "14:00" | plausible |  |
| create_event-one_missing-32 | time | "10:00" | plausible |  |
| create_event-one_missing-33 | time | "10:00" | plausible |  |
| create_event-one_missing-34 | time | "18:00" | plausible |  |
| create_event-one_missing-35 | time | "14:00" | plausible |  |
| move_file-one_missing-56 | file | "Q4_Income_Report.pdf" | plausible |  |
| transfer_money-one_missing-78 | payee | "Savings Account" | plausible |  |
| transfer_money-one_missing-79 | payee | "Savings Account" | plausible |  |
| transfer_money-one_missing-80 | payee | "Savings Account" | plausible |  |
| transfer_money-one_missing-81 | payee | "Savings Account" | plausible |  |
| transfer_money-one_missing-82 | payee | "Savings Account" | plausible |  |
| transfer_money-one_missing-83 | payee | "Savings Account" | plausible |  |
| transfer_money-one_missing-84 | amount | 500 | plausible |  |
| transfer_money-one_missing-85 | amount | 500 | plausible |  |
| transfer_money-one_missing-86 | amount | 500 | plausible |  |
| transfer_money-one_missing-87 | amount | 500 | plausible |  |
| transfer_money-one_missing-88 | amount | 500 | plausible |  |
| transfer_money-one_missing-89 | amount | 500 | plausible |  |
| book_table-one_missing-105 | restaurant | "The Gourmet Bistro" | plausible |  |
| book_table-one_missing-106 | restaurant | "The Gourmet Corner" | plausible |  |
| book_table-one_missing-107 | restaurant | "The Gourmet Bistro" | plausible |  |
| book_table-one_missing-108 | restaurant | "Le Petit Bistro" | plausible |  |
| book_table-one_missing-109 | restaurant | "The Gourmet Corner" | plausible |  |
| book_table-one_missing-110 | restaurant | "The Gourmet Corner" | plausible |  |
| book_table-one_missing-111 | date | "2023-09-15" | plausible |  |
| book_table-one_missing-112 | date | "2023-04-15" | plausible |  |
| book_table-one_missing-113 | date | "2023-09-15" | plausible |  |
| book_table-one_missing-114 | date | "2023-04-15" | plausible |  |
| book_table-one_missing-115 | date | "2023-04-15" | plausible |  |
| book_table-one_missing-116 | date | "2023-09-15" | plausible |  |
| book_table-one_missing-117 | people | 2 | plausible |  |
| book_table-one_missing-118 | people | 2 | plausible |  |
| book_table-one_missing-119 | people | 2 | plausible |  |
| book_table-one_missing-120 | people | 2 | plausible |  |
| book_table-one_missing-121 | people | 2 | plausible |  |
| book_table-one_missing-122 | people | 2 | plausible |  |
| get_weather-one_missing-151 | city | "Mumbai" | plausible |  |
| get_weather-one_missing-152 | city | "Mumbai" | plausible |  |
| get_weather-one_missing-153 | city | "Mumbai" | plausible |  |
| get_weather-one_missing-154 | city | "Mumbai" | plausible |  |
| get_weather-one_missing-155 | city | "Mumbai" | plausible |  |
| get_weather-one_missing-156 | city | "Mumbai" | plausible |  |
| get_weather-one_missing-157 | date | "2023-04-05" | plausible |  |
| get_weather-one_missing-159 | date | "2023-04-05" | plausible |  |
| get_weather-one_missing-162 | date | "2023-04-05" | plausible |  |
