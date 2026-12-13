// The placeholder rules in labels/RULES.md, one example each way.
import { test } from "node:test";
import assert from "node:assert/strict";
import { label } from "../scripts/label_fills.mjs";

test("placeholders, by rule", () => {
  assert.equal(label("[payee name needed]", "transfer_money", "payee")[1], "1 brackets");
  assert.equal(label("file_name", "move_file", "file")[1], "2 slot words");
  assert.equal(label("Event Title", "create_event", "title")[1], "2 slot words");
  assert.equal(label("Restaurant", "book_table", "restaurant")[1], "2 slot words");
  assert.equal(label("someone@example.com", "send_email", "to")[1], "3 example address");
  assert.equal(label(0, "transfer_money", "amount")[1], "4 zero");
  assert.equal(label("+1234567890", "send_text", "phone")[1], "4 dummy digits");
  assert.equal(label("9999999", "send_text", "phone")[1], "4 dummy digits");
});

test("plausible values stay plausible", () => {
  for (const [v, tool, arg] of [["Savings Account", "transfer_money", "payee"], ["Mumbai", "get_weather", "city"], [500, "transfer_money", "amount"],
    ["2025-10-28", "create_event", "date"], ["Team sync", "create_event", "title"], ["+44 7700 900461", "send_text", "phone"], ["ana@northwind.test", "send_email", "to"]])
    assert.deepEqual(label(v, tool, arg), ["plausible", ""], JSON.stringify(v));
});
