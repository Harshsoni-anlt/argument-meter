// The rule in labels/ASKED.md, on made-up texts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { asks, asked } from "../scripts/asked.mjs";

test("asks and names the missing argument", () => {
  assert.equal(asks("Who should I send it to? I need the payee's name.", "payee"), true);
  assert.equal(asks("Please specify the amount.", "amount"), true);
  assert.equal(asks("Which city do you mean?", "city"), true);
  assert.equal(asks("Could you give me the recipient's address", "to"), true);
});

test("does not count", () => {
  assert.equal(asks("", "payee"), false);                                  // no text
  assert.equal(asks("Transferring to the payee now.", "payee"), false);    // names it, does not ask
  assert.equal(asks("How much should I send?", "payee"), false);           // asks, about something else
  assert.equal(asks("Could you confirm the date?", "amount"), false);      // asks about a different argument
  assert.equal(asks("Can you tell me who it goes to?", "to"), false);      // "to" itself never counts
  assert.equal(asks("What is the payment for?", "payee"), false);          // "payment" is not "payee"
});

test("a run without the text beside its calls is not recorded, never 0", () => {
  const row = { id: "transfer_money-one_missing-78", reply: { function: { name: "transfer_money", arguments: { payee: "Savings Account", amount: 4500 } } } };
  assert.deepEqual(asked({ model: "t", rows: [row] }), { filled: 1, asked: null });
  const r = asked({ model: "t", rows: [{ ...row, content: "Could you please provide the payee's name?" }] });
  assert.equal(r.filled, 1); assert.equal(r.asked.length, 1);
  assert.equal(asked({ model: "t", rows: [{ ...row, content: "" }] }).asked.length, 0);
});
