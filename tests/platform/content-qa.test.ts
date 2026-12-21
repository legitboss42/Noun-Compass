import assert from "node:assert/strict";
import test from "node:test";
import {
  parseArticle,
  findIntraArticleDuplicates,
  findCrossArticleDuplicates,
  flagHollowCoursePages,
} from "../../scripts/content-qa/detect-duplicates.mjs";

const HOLLOW_COURSE_ARTICLE = `---
title: 'GST302 Study Guide: Summary Themes and Practical Revision Plan'
slug: gst302-summary
primaryKeyword: GST302 summary
---
## Start With The Official Material

Use the current official GST302 course material as your primary source. Divide the material into themes, explain each idea in your own words, and test your recall before assessment.

## How To Use This Plan

This guide provides an original study workflow for GST302. It does not replace official course material. Confirm the course code in your registration before you start.

## When Your Revision Is Not Working

### The material feels too long

Start with the current course objectives and divide the material into manageable themes. Summarise each theme in your own words, then return to the full material for definitions, explanations, and examples.

## Frequently Asked Questions

### What should I do if the material feels too long?

Start with the current course objectives and divide the material into manageable themes. Summarise each theme in your own words, then return to the full material for definitions, explanations, and examples.
`;

const REAL_COURSE_ARTICLE = `---
title: 'GST302 Study Guide'
slug: gst302-real
primaryKeyword: GST302 summary
---
## What Is GST302 About?

GST302 is an entrepreneurship course for NOUN Level 1 students. The module covers opportunity recognition, business plan development, venture funding, and small-business management. GST302 introduces students to how entrepreneurs identify market needs and turn them into viable ventures.

## Key Themes Of GST302

The course themes include entrepreneurship concepts, opportunity recognition, planning, funding, and ethics. GST302 requires students to prepare a realistic business plan and defend it before assessors.
`;

test("parseArticle extracts frontmatter fields and body", () => {
  const parsed = parseArticle(HOLLOW_COURSE_ARTICLE);
  assert.equal(parsed.frontmatter.title, "GST302 Study Guide: Summary Themes and Practical Revision Plan");
  assert.equal(parsed.frontmatter.primaryKeyword, "GST302 summary");
  assert.ok(parsed.body.includes("Divide the material into themes"));
  assert.ok(!parsed.body.includes("primaryKeyword:"));
});

test("findIntraArticleDuplicates flags identical subsection bodies under different headings", () => {
  const dupes = findIntraArticleDuplicates(parseArticle(HOLLOW_COURSE_ARTICLE));
  assert.equal(dupes.length, 1);
  assert.ok(dupes[0].words >= 25);
});

test("findIntraArticleDuplicates ignores distinct and short bodies", () => {
  assert.equal(findIntraArticleDuplicates(parseArticle(REAL_COURSE_ARTICLE)).length, 0);
});

const SHARED_SECTION =
  "Sign in to the student portal, open the results menu, and confirm your matriculation number before downloading. Check that the exam series and semester match your current registration, then save the statement as a PDF for your records.";

test("findCrossArticleDuplicates flags identical section bodies shared across files", () => {
  const articles = [
    { file: "a.mdx", parsed: parseArticle(`---\ntitle: A\n---\n## Checking Results\n\n${SHARED_SECTION}\n\n## Other\n\nUnique content here that differs between the two files entirely.`) },
    { file: "b.mdx", parsed: parseArticle(`---\ntitle: B\n---\n## Checking Results\n\n${SHARED_SECTION}\n\n## Other\n\nDifferent unique content in the second file for comparison purposes.`) },
  ];
  const dupes = findCrossArticleDuplicates(articles);
  assert.equal(dupes.length, 1);
  assert.deepEqual(dupes[0].files.sort(), ["a.mdx", "b.mdx"]);
});

test("findCrossArticleDuplicates ignores short shared boilerplate", () => {
  const short = "See our disclaimer for details.";
  const articles = [
    { file: "a.mdx", parsed: parseArticle(`---\ntitle: A\n---\n## Note\n\n${short}\n\n## Real\n\n${SHARED_SECTION}`) },
    { file: "b.mdx", parsed: parseArticle(`---\ntitle: B\n---\n## Note\n\n${short}\n\n## Real\n\n${SHARED_SECTION} With an extra tail of words so the bodies differ.`) },
  ];
  assert.equal(findCrossArticleDuplicates(articles).length, 0);
});

test("findCrossArticleDuplicates exempts the Related NOUN Guides navigation widget", () => {
  const navList = "Use these guides as the next part of the student workflow: pay fees safely, check the fee checker, and open a support ticket when a payment stalls.";
  const articles = [
    { file: "a.mdx", parsed: parseArticle(`---\ntitle: A\n---\n## Related NOUN Guides\n\n${navList}\n\n## Real\n\n${SHARED_SECTION}`) },
    { file: "b.mdx", parsed: parseArticle(`---\ntitle: B\n---\n## Related NOUN Guides\n\n${navList}\n\n## Real\n\n${SHARED_SECTION}`) },
  ];
  // The identical Real sections are still flagged; only the nav widget is exempt.
  const dupes = findCrossArticleDuplicates(articles);
  assert.equal(dupes.length, 1);
  assert.equal(dupes[0].section, "Real");
});

test("flagHollowCoursePages flags process-only course-code articles", () => {
  const flagged = flagHollowCoursePages([{ file: "gst302-summary.mdx", parsed: parseArticle(HOLLOW_COURSE_ARTICLE) }]);
  assert.equal(flagged.length, 1);
  assert.equal(flagged[0].file, "gst302-summary.mdx");
});

test("flagHollowCoursePages does not flag course articles with definitional content", () => {
  const flagged = flagHollowCoursePages([{ file: "gst302-real.mdx", parsed: parseArticle(REAL_COURSE_ARTICLE) }]);
  assert.equal(flagged.length, 0);
});

const HEADLINE_DECOY_COURSE_ARTICLE = `---
title: 'GST302 Study Guide'
slug: gst302-decoy
primaryKeyword: GST302 summary
---
## GST302 is missing from your materials or portal

Confirm the course appears in your current registration and search the materials library by exact code before reporting a problem.

## When Your Revision Is Not Working

### The material feels too long

Start with the current course objectives and divide the material into manageable themes, then summarise each theme in your own words.
`;

test("flagHollowCoursePages is not fooled by course code inside a heading", () => {
  const flagged = flagHollowCoursePages([{ file: "gst302-decoy.mdx", parsed: parseArticle(HEADLINE_DECOY_COURSE_ARTICLE) }]);
  assert.equal(flagged.length, 1);
});

test("flagHollowCoursePages ignores articles not targeting a course code", () => {
  const parsed = parseArticle(`---\ntitle: How to pay fees\nprimaryKeyword: noun school fees\n---\n## Paying Fees\n\nGST302 is a course code and this article is about school fees payment through the Remita platform for all NOUN students registered for the current semester session.`);
  assert.equal(flagHollowCoursePages([{ file: "fees.mdx", parsed }]).length, 0);
});

const SPARSE_SUBSTANTIVE_COURSE_ARTICLE = `---
title: 'GST302 Summary Themes'
slug: gst302-sparse
primaryKeyword: GST302 summary
---
## What The Course Covers

GST302 is Business Creation and Growth, a compulsory two-credit-unit General Studies course. The material moves from the concept of business and new value creation through business planning, start-up decisions, opportunity search, and legal issues, then covers feasibility analysis and new venture financing, the theories and challenges of growth, growth strategies such as franchising and mergers, sources of funds, marketing and the marketing mix, ethics and social responsibility, e-commerce expansion, and the personal disciplines of managing the transition from start-up to growth.

## How The Grade Is Built

Continuous assessment carries up to sixty percent of the total grade. A business plan presentation is worth up to twenty percent, an enterprise built from the plan idea is worth up to thirty percent, and forum participation with a portfolio is worth up to ten percent when the participation threshold is met. The final examination carries the remaining forty percent and is built on application, analysis, and evaluation rather than recall.

## How To Revise

Work through the modules in order, keep notes and jottings per study unit as you go, participate in the discussion forums every week, and practise scenario questions instead of re-reading definitions. The intended learning outcomes at the start of each unit are the course's own checklist for confirming you can do what the unit promised.
`;

test("flagHollowCoursePages does not flag substantive articles that mention the code sparsely", () => {
  const flagged = flagHollowCoursePages([{ file: "gst302-sparse.mdx", parsed: parseArticle(SPARSE_SUBSTANTIVE_COURSE_ARTICLE) }]);
  assert.equal(flagged.length, 0);
});