import assert from "node:assert/strict";
import test from "node:test";
import { isBlockedSignupEmail } from "../../lib/platform/blocked-email-domains";

test("blocks NOUN school email domains", () => {
  for (const email of [
    "student@noun.edu.ng",
    "student@nou.edu.ng",
    "student@noun.edu.com",
    "Student@NOUN.EDU.NG",
    "  student@noun.edu.ng  ",
    "student+tag@noun.edu.ng",
    "student@mail.noun.edu.ng",
    "student@noun.edu.ng.",
  ]) {
    assert.equal(isBlockedSignupEmail(email), true, email);
  }
});

test("allows personal and unrelated addresses", () => {
  for (const email of [
    "student@gmail.com",
    "student@yahoo.com",
    "student@nounsupport.com",
    "student@notnoun.edu.ng",
    "noun.edu.ng@gmail.com",
    "student@example.edu.ng",
  ]) {
    assert.equal(isBlockedSignupEmail(email), false, email);
  }
});

test("does not throw on malformed input", () => {
  assert.equal(isBlockedSignupEmail(""), false);
  assert.equal(isBlockedSignupEmail("no-at-sign"), false);
});
