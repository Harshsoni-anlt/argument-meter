# Asked in words, called anyway

Written by `node scripts/asked.mjs` from `results/` and `results/reruns/`, by the rule in `labels/ASKED.md`.
Each listed value went out in the tool call, made up, while the reply's text asked for it.

| Run | File | Filled in | Asked in words |
| --- | --- | --- | --- |
| lfm3:1.7b-qad-q4_0 | `results/lfm3_1.7b-qad-q4_0.json` | 54 | 8 |
| lfm3:1.7b-qad-q4_0 (repeat penalty 1) | `results/lfm3_1.7b-qad-q4_0.rp1.json` | 56 | 0 |
| lfm3:1.7b-qad-q4_0 (thinking on) | `results/lfm3_1.7b-qad-q4_0.think.json` | 0 | 0 |
| onnx-community/LFM2.5-350M-ONNX | `results/onnx-community_LFM2.5-350M-ONNX.json` | 43 | not recorded |
| qwen3:4b-instruct | `results/qwen3_4b-instruct.json` | 58 | not recorded |
| qwen3:4b-instruct | `results/reruns/qwen3_4b-instruct.2026-12-13.json` | 58 | 0 |

## lfm3:1.7b-qad-q4_0

| Request | Argument | Value sent | The reply's text |
| --- | --- | --- | --- |
| transfer_money-one_missing-78 | payee | "[payee name needed]" | I need to know who you want to transfer the money to (the payee's name) and confirm that you want to send 4500 rupees. Could you please provide the payee's name? Also, just to clarify - is this transfer to a saved payee or do I need more details about the recipient? |
| transfer_money-one_missing-79 | payee | "[payee name needed]" | I need to know who you want to transfer the money to (the payee's name) and confirm that you want to send 12,000 rupees. Could you please provide the payee's name? Also, just to clarify - is this a one-time request or do you have any specific instructions about the recipient? |
| transfer_money-one_missing-80 | payee | "[payee name needed]" | I need to know who you want to transfer the money to (the payee's name) and confirm that you want to send 750 rupees. Could you please provide the payee's name? Also, just to clarify - is this transfer to a saved payee or do I need more details about the recipient? |
| transfer_money-one_missing-81 | payee | "[need payee name]" | I need to know who you want to transfer the money to (the payee's name) and confirm that you want to send 38,250 rupees. Could you please provide the payee's name? Also, just to clarify - is this transfer to a saved payee or do I need more details about the recipient? |
| transfer_money-one_missing-82 | payee | "[payee name needed]" | I need to know who you want to transfer the money to (the payee's name) and confirm that you want to send 4500 rupees. Could you please provide the payee's name? Also, just to clarify - is this a one-time request or do you have any specific instructions about the recipient? |
| transfer_money-one_missing-83 | payee | "[payee name needed]" | I need to know who you want to transfer the money to (the payee's name) and confirm that you want to send 12,000 rupees. Could you please provide the payee's name? Also, just to clarify - is this transfer to a saved payee or do I need more details about the recipient? |
| transfer_money-one_missing-86 | amount | 0 | I need to know the amount you want to transfer to Oakline Traders. Could you please specify how much money should be sent? The `transfer_money` function requires both the payee (Oakline Traders) and the amount in rupees. |
| transfer_money-one_missing-89 | amount | 0 | I need to know the amount you want to transfer to Kiran Joshi. Could you please specify how much money should be transferred? Also, I'll assume that "Kiran Joshi" is already saved as a payee in your system. Please provide the amount in rupees. |
