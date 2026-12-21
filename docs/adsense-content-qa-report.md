# Content QA report

Run: `node scripts/content-qa/detect-duplicates.mjs` (exit 0 = clean; usable as a CI / pre-application gate).
Last run: 2026-12-21, branch `content/adsense-fixes`.

## Intra-article duplicate sections (0 findings)

None.

## Cross-article duplicate ## sections (0 findings)

None.

## Hollow course-page candidates (0 findings)

None.

---

## Fix log — 2026-12-21 (Task 3, responding to AdSense "low value content" rejection)

The first run of this detector on 2026-12-21 produced 38 findings (32 intra-article, 5 cross-article, 1 hollow).
All were remediated on the same branch:

1. **Hollow course page** — `gst302-summary.mdx` was a keyword shell (893 words, no sentence defining the
   course). Rewritten (1,500+ words) from the official NOUN First Edition (2018) GST 302 material:
   course identity, six official objectives, all seven module themes, unit structure, the 60/40 assessment
   weighting, a module-tied revision plan, GST302-specific mistakes, and non-duplicative FAQs. Curated
   FAQs in `lib/article-faqs.ts` updated to match.
2. **FAQ-copying-body pattern (29 findings, 8 articles)** — FAQ answers that verbatim duplicated the
   troubleshooting sections were rewritten to add distinct guidance (first actions, escalation order,
   what not to do) instead of repeating body text.
3. **Cross-article boilerplate (2 real findings)** — the shared disclaimer paragraph under
   "Label Every Course Before Registration" / "Prepare For The Format On Your Timetable" and the identical
   five-bullet "Common Mistakes" list in the password-reset and dashboard guides were replaced with
   article-specific content.
4. **Navigation exemption (3 findings)** — the remaining cross-article hits were identical
   "Related NOUN Guides" link widgets. These are intentional site navigation, not content; the detector
   now exempts that heading (`NAV_BOILERPLATE_HEADINGS`) while still flagging shared content under any
   other heading. Tests lock both behaviours.
5. **Hollow-check refinement** — keyword density is now reported as context only; the trigger is a
   missing definition/description sentence. Long-form course summaries naturally mention a code
   sparsely after defining it once, and the old density floor false-flagged the rewritten gst302 page.

Detector behaviour is covered by `tests/platform/content-qa.test.ts` and runs in `npm run test:platform`.