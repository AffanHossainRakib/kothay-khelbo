import assert from "node:assert/strict";
import { test } from "node:test";
import { ownerDetailsSchema } from "../../../lib/schemas/owner-application.ts";

const paths = (data: unknown) => {
  const r = ownerDetailsSchema.safeParse(data);
  return r.success
    ? []
    : [...new Set(r.error.issues.map((i) => i.path.join(".")))];
};

test("T2 (owner): owner details follow the API's rules", () => {
  assert.deepEqual(
    paths({
      name: "Karim Uddin",
      phone: "01811223344",
      tradeLicenseNumber: "TRAD/DSCC/104552",
    }),
    [],
  );
  assert.deepEqual(
    paths({ name: "K", phone: "0181", tradeLicenseNumber: "a b" }),
    ["name", "phone", "tradeLicenseNumber"],
  );
});
