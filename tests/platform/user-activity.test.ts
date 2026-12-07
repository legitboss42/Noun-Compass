import assert from "node:assert/strict";
import test from "node:test";
import { classifyActivity } from "../../lib/platform/user-activity";

const now = new Date("2026-12-07T12:00:00Z");
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

test("seen within 7 days is active", () => {
  assert.equal(classifyActivity(daysAgo(0), now), "active");
  assert.equal(classifyActivity(daysAgo(7), now), "active");
});

test("seen 8 to 30 days ago is cooling", () => {
  assert.equal(classifyActivity(daysAgo(8), now), "cooling");
  assert.equal(classifyActivity(daysAgo(30), now), "cooling");
});

test("older, missing or unreadable is inactive", () => {
  assert.equal(classifyActivity(daysAgo(31), now), "inactive");
  assert.equal(classifyActivity(null, now), "inactive");
  assert.equal(classifyActivity("nonsense", now), "inactive");
});
