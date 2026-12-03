import assert from "node:assert/strict";
import { test } from "node:test";
import { contactSchema } from "../../../lib/schemas/contact.ts";

// Same cases as the server's test/modules/contact/contact.validation.test.ts (T1),
// so the two schemas can't drift apart unnoticed.
const valid = {
  name: "  Rafi Hasan ",
  email: " Rafi@Example.com ",
  topic: "BOOKING",
  message: "  My booking for Saturday isn't showing.  ",
};

const failedFields = (input: unknown) => {
  const result = contactSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((i) => i.path.join("."));
};

test("T10: a valid message passes and is trimmed", () => {
  assert.deepEqual(contactSchema.parse(valid), {
    name: "Rafi Hasan",
    email: "rafi@example.com",
    topic: "BOOKING",
    message: "My booking for Saturday isn't showing.",
  });
});

test("T10: each bad field fails on that field only", () => {
  assert.deepEqual(failedFields({ ...valid, email: "rafi@" }), ["email"]);
  assert.deepEqual(failedFields({ ...valid, message: "Too short" }), [
    "message",
  ]);
  assert.deepEqual(failedFields({ ...valid, topic: "SALES" }), ["topic"]);
  assert.deepEqual(failedFields({ ...valid, name: "   " }), ["name"]);
});
