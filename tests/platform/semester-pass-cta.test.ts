import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SemesterPassCta } from "../../components/semester-pass-cta";

const render = (slug: string) => renderToStaticMarkup(createElement(SemesterPassCta, { slug }));

test("shows on the three top articles with price, duration and a membership link", () => {
  for (const slug of ["how-to-check-noun-results", "how-noun-students-apply-for-nelfund", "how-to-pay-noun-school-fees"]) {
    const html = render(slug);
    assert.match(html, /href="\/membership"/, slug);
    assert.match(html, /₦2,500/, slug);
    assert.match(html, /180 days/, slug);
  }
});

test("renders nothing on other articles and adds no headings", () => {
  assert.equal(render("noun-study-centres-in-lagos"), "");
  assert.doesNotMatch(render("how-to-check-noun-results"), /<h[1-6]/);
});

test("the article page renders the call to action", () => {
  const source = fs.readFileSync(path.join(process.cwd(), "app/articles/[slug]/page.tsx"), "utf8");
  assert.match(source, /<SemesterPassCta slug=\{slug\}/);
});
