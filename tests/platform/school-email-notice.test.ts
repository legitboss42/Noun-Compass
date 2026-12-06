import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SchoolEmailNotice } from "../../components/school-email-notice";

test("shows the switch-to-personal-email notice for a NOUN school address", () => {
  const html = renderToStaticMarkup(createElement(SchoolEmailNotice, { email: "student@noun.edu.ng" }));
  assert.match(html, /personal email/i);
  assert.match(html, /href="\/dashboard\/profile#change-email"/);
  assert.match(html, /role="alert"/);
});

test("renders nothing for a personal address or a missing email", () => {
  assert.equal(renderToStaticMarkup(createElement(SchoolEmailNotice, { email: "student@gmail.com" })), "");
  assert.equal(renderToStaticMarkup(createElement(SchoolEmailNotice, { email: null })), "");
});

test("the student dashboard layout renders the notice", () => {
  const source = fs.readFileSync(path.join(process.cwd(), "app/dashboard/layout.tsx"), "utf8");
  assert.match(source, /<SchoolEmailNotice\b/);
});

test("the change-email section has the anchor the notice links to", () => {
  const source = fs.readFileSync(path.join(process.cwd(), "components/change-email-form.tsx"), "utf8");
  assert.match(source, /id="change-email"/);
});
