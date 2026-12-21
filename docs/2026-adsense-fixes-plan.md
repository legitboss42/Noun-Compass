# AdSense Rejection Fixes — Plan

Date: 2026-12-21
Source: AdSense rejection audit (conversation) + docs/adsense-readiness-report.md
Spec/authority: Google AdSense program policies (inventory value, replicated content, policy compliance) as cited in the audit.

## Context

nouncompass.me has real traffic (1,215 GSC clicks/90d, 232 pages) but repeated AdSense rejections.
Audit found four evidence-backed causes:

1. Hollow keyword-targeted pages (gst302-summary has zero actual GST302 content; FAQ duplicates body verbatim).
2. Replicated content surface: /course-materials catalog scraped from nou.edu.ng/ecourseware without added curation value.
3. Privacy policy discloses no ad serving / third-party cookies / ad personalization.
4. AI-pipeline sameness + thin trust pages (/about 352w, /membership 369w, /reviewers 233w).

Readiness report previously flagged: 11 articles with duplicate `##` sections (High), download-oriented
library (High), thin author pages (Low). Ads are NOT currently live in production; ads.txt publisher
id pub-4073948936216175 is live. Ad allowlist (lib/adsense.ts) already excludes tools/membership/
course-materials/fees/account — verified by tests/platform/adsense.test.ts.

## Global Constraints

- Do NOT enable AdSense in production (env flags stay off; docs/monetization-operations.md gates this on owner approval). Ads-live-at-review is a documented manual step for the owner.
- Do NOT fabricate credentials/bios for author or reviewer pages. Placeholders must be clearly marked for the owner to fill.
- Content changes must preserve frontmatter contract consumed by lib/editorial and tests/platform/editorial-content.test.ts.
- Keep all existing tests green; run `npm run test:platform` and `npm run build` before finishing.
- Work on branch `content/adsense-fixes` (repo convention: content branches merged via PR).

## Tasks

### Task 1: Content QA detector (hollow-page + duplicate-section scanner)

Build `scripts/content-qa/detect-duplicates.mjs` + test `tests/platform/content-qa.test.ts`:

- Detect verbatim duplicate `##` sections within one article (FAQ-copying-body pattern).
- Detect shared duplicate `##` section bodies across articles (the readiness report's 11).
- Detect course-code-targeted pages (primaryKeyword matches /^[A-Z]{3}\d{3}/) whose body lacks
  course-specific substance (heuristic: code appears in <N% of body words beyond frontmatter; no
  definition/theme/explanation markers).
- Output: JSON + human-readable report to stdout; exit code 1 if any finding.

TDD: write failing test first (fixture with duplicate sections + hollow course page), watch fail,
make pass. Run against real corpus → `docs/adsense-content-qa-report.md`.

Verify: `npm run test:platform` green; report generated; findings match readiness report's 11.

### Task 2: Privacy policy ad disclosure

Edit `app/privacy-policy/page.tsx` — add/extend sections disclosing:

- Google AdSense / Google-served ads; third-party vendor cookies (DART cookie language).
- Ad personalization and how to opt out (About Ads / ads settings links).
- Retain existing auth-cookie + GA disclosures.

Verify: rendered page contains "AdSense", "third-party", "cookie", "personalized"/"personalisation",
opt-out links; `npm run build` green; existing privacy tests (if any) green.

### Task 3: Fix hollow course-code page (gst302-summary) + duplicate-section articles

- Fetch official GST302 material (URL from data/official-course-materials.json, nou.edu.ng).
- Rewrite content/articles/gst302-summary.mdx with REAL GST302 themes/concepts extracted from the
  official material; remove verbatim FAQ/body duplication (FAQs must add new information or go).
- If official material is unreachable/unparseable: set robots noindex via frontmatter/metadata and
  remove from sitemap generation — ruling recorded in ledger.
- Fix the duplicate-`##`-section findings from Task 1's report (dedupe or rewrite affected sections).

Verify: detector re-run shows zero new findings for fixed files; article contains course-specific
content (code + theme names appear in body); `npm run test:platform` green; `npm run build` green.

### Task 4: Course-materials catalog original value

Add original editorial curation to the /course-materials surface (app/course-materials/page.tsx or
component): per-faculty "what to expect" guidance, study-order recommendations, how-to-use-the-library
notes — text a visitor cannot get from nou.edu.ng itself. Keep download links as secondary.

Verify: rendered page word count rises materially; original curation text present in HTML;
`npm run build` green.

### Task 5: Trust-page expansion (/about, /reviewers, /authors)

Expand with factually true material derivable from the repo (editorial process, review methodology,
corrections policy, source policy). Bios/credentials: mark `OWNER_INPUT_NEEDED` clearly; do not invent.
Ask owner for real bio material at the end.

Verify: pages build; word counts rise; no fabricated claims; marked placeholders listed for owner.

### Task 6: Final verification + manual-steps handoff

- Full suite: `npm run test:platform`, `npm run lint`, `npm run build`.
- Re-run detector; produce final report.
- Handoff document: manual steps owner must do (Vercel env flags at review time, CMP decision,
  AdSense UI exclusions, ads.txt re-check, owner bios).

Verify: all commands green; findings closed or ruled; handoff written.