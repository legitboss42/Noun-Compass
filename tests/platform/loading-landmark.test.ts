import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

// The loading skeleton is streamed into the HTML next to the real page, so it must not
// duplicate the page's main landmark or the skip-link target id.
test("loading skeleton does not duplicate the main-content id or main landmark", () => {
  const source = fs.readFileSync(path.join(process.cwd(), "app/loading.tsx"), "utf8");
  assert.doesNotMatch(source, /id=["']main-content["']/);
  assert.doesNotMatch(source, /<main[\s>]/);
});
