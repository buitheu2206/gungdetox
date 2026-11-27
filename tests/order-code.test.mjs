import assert from "node:assert/strict";
import { test } from "node:test";
import { orderCode } from "../supabase/functions/_shared/order-code.ts";

// Same fixture as supabase/tests/flexible-order-lookup.sql, which checks lookup_order's SQL formula.
test("should build the same order code as lookup_order in SQL", () => {
  assert.equal(orderCode("0909876543", "f2222222-2222-4222-8222-222222222222"), "876543-F22222");
});

test("should ignore formatting characters in the phone number", () => {
  assert.equal(orderCode("+84 909 876 543", "f2222222-2222-4222-8222-222222222222"), "876543-F22222");
});
