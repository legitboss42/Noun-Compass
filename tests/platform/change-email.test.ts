import assert from "node:assert/strict";
import test from "node:test";
import { validateEmailChange } from "../../lib/platform/change-email";
import { BLOCKED_SIGNUP_EMAIL_MESSAGE } from "../../lib/platform/blocked-email-domains";

test("accepts a personal address and normalizes it", () => {
  assert.deepEqual(validateEmailChange("old@noun.edu.ng", "  New.Student@Gmail.com "), { ok: true, email: "new.student@gmail.com" });
});

test("rejects a NOUN school address", () => {
  assert.deepEqual(validateEmailChange("me@gmail.com", "me@noun.edu.ng"), { ok: false, message: BLOCKED_SIGNUP_EMAIL_MESSAGE });
});

test("rejects the address the account already uses", () => {
  const result = validateEmailChange("me@gmail.com", "ME@gmail.com");
  assert.equal(result.ok, false);
});

test("rejects malformed addresses", () => {
  for (const bad of ["", "no-at-sign", "a@b", "a b@c.com"]) {
    assert.equal(validateEmailChange("me@gmail.com", bad).ok, false, bad);
  }
});
