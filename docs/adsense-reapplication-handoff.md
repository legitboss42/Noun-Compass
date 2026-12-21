# AdSense reapplication handoff — NOUN Compass

Prepared: 2026-12-21, branch `content/adsense-fixes` (on top of `f629099`).
Rejection reason confirmed by owner: **"Low value content"** (not a policy or copyright issue).

This document is the manual-steps checklist. Everything below marked OWNER is a step only
the site owner can perform; the code-side remediation is complete and verified.

---

## 1. What was fixed (code-side, already done)

| Fix | Commit | What it addresses |
|---|---|---|
| Content QA detector | `3aa9fee` | Automated gate: intra-article duplicates, cross-article boilerplate, hollow course pages. Runs in `npm run test:platform`; exits non-zero on findings. |
| Privacy policy ad disclosure | `a193888` | AdSense/Google cookie use, vendor opt-outs, and ad disclosure now stated on `/privacy-policy` (required for EEA/UK traffic with ads). |
| Low-value content remediation | `9d9d95e` | `gst302-summary` rewritten from the official NOUN GST 302 First Edition material (was a hollow keyword shell, now 1,500+ words with course identity, module themes, assessment split, and original FAQs). 29 FAQ answers that verbatim copied body sections rewritten across 8 articles. Shared boilerplate paragraphs/lists replaced with article-specific content. Detector now reports **0 findings** (was 38). |
| Course-materials curation | `fcba29e` | ~500 words of original editorial guidance on `/course-materials` (faculty expectations, study order, library role/limits) — value a visitor cannot get from nou.edu.ng. |
| Trust-page expansion | `a5fe3a8` | `/about`, `/authors/victor`, `/authors/editorial-team`, and both reviewer desks expanded with the real editorial process, review methodology, source policy, funding transparency, and accountability. Rendered word counts roughly tripled on the thinnest pages. |

Verified at handoff: `npm run test:platform` (204 pass, 0 fail), `npm run lint` clean,
`npm run build` green, detector exit 0.

## 2. Bio/credential material — RESOLVED 2026-12-21 (commit 4fb790b)

Owner decisions, applied:
- `/authors/victor`: added honest credentials — current NOUN B.Sc. Information
  Technology student (2023–2027 expected), digital-services founder, technical
  support/operations background. Owner direction: the real name is NOT
  published; "Victorious" remains the site identity everywhere.
- Both reviewer desks: "Who reviews here" names Victorious (founder/editor) as
  the reviewer, with desk-specific rationale. `OWNER_INPUT_NEEDED` markers
  removed; replaced with `REVIEWER_NAMED` decision comments.
- `lib/editorial.ts`: the current-NOUN-student fact now flows into every
  article's JSON-LD author schema.

No further bio input is required unless the owner wants to add more.

## 3. Manual steps before reapplying (in order)

1. ~~**Fill the OWNER_INPUT_NEEDED items above**~~ — **DONE** (commit 4fb790b); see section 2.
2. ~~**Decide the CMP**~~ — **RESOLVED 2026-12-21: Google's European regulations consent
   message created and PUBLISHED for nouncompass.me** (AdSense → Privacy and messaging →
   European regulations). Note: the old plan (account-level "non-personalized ads" toggle)
   is dead — Google deprecated the Ad choice control / account-level NPA setting for
   EEA/UK/CH on 16 May 2025, so a consent message is the compliant replacement.
   Message config: name "NOUN Compass European regulations message", site nouncompass.me,
   privacy policy URL https://nouncompass.me/privacy-policy, site logo attached,
   language English (en). User choices: Consent On, Manage options On, Do not consent On,
   Close (do not consent) Off. Status: **Published 21 Dec 2026** (verified in the
   Messages table). webgrowth.info deliberately excluded (separate project).
   Follow-up RESOLVED 2026-12-21: `/privacy-policy` ad-disclosure wording reconciled
   with the consent-message flow — the EEA/UK/CH paragraph now describes the consent
   prompt (consent / manage options / do not consent) and non-personalised ads only
   when the visitor does not consent, replacing the deprecated automatic-NPA claim.
3. ~~**AdSense UI — URL-prefix exclusions**~~ — **DONE 2026-12-21: 10 prefix
   exclusions SAVED for nouncompass.me** (Ads → By site → nouncompass.me → Edit →
   Excluded pages → Add exclusion → "All pages under this section" → Apply to site →
   Apply now → Save). Saved list, verified after a full reload: `nouncompass.me` +
   `/dashboard`, `/account` (covers sign-in/up, auth + payment callbacks,
   reset-password, receipt), `/admin`, `/api`, `/membership`, `/tools`,
   `/course-materials` (interactive), `/exam-prep`, `/fees` (Fee Checker is
   interactive + account-gated), `/unsubscribe`. Google notes changes can take up
   to an hour to reflect. The code loader (`lib/adsense.ts` fail-closed allowlist)
   remains the primary gate; these are the independent AdSense-side gate. When new
   payment/auth routes appear, add them to this list.
4. ~~**Re-check `public/ads.txt`**~~ — **DONE: `google.com, pub-4073948936216175,
   DIRECT, f08c47fec0942fa0` is AUTHORISED and live on the deployed domain**
   (re-verified 2026-12-21; publisher ID matches the AdSense account).
5. ~~**Submit the AdSense application**~~ — **DONE 2026-12-21: review requested**
   (site status "Getting ready" / "Review requested"), submitted after the fixes
   above were live. Reapplication framing used — led with the low-value-content work:
   - The site was rejected for low value content; the hollow/duplicate/thin pages were
     rewritten and a permanent automated content-QA gate now blocks that pattern from
     returning.
   - Original editorial curation was added to the course-materials surface.
   - Trust pages (about, authors, reviewers, editorial/corrections/copyright/takedown
     policies) now document the editorial process and accountability.
   - The privacy policy discloses advertising and cookies.
6. **After approval — enable in Vercel** (only then):
   - `NEXT_PUBLIC_ADSENSE_ENABLED=true`
   - `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=ca-pub-4073948936216175`
   Keep both unset until approval; the loader stays dark without them. Do not commit
   these values to source control.

## 4. After approval — ongoing

- Keep `node scripts/content-qa/detect-duplicates.mjs` green (it runs in the platform
  test suite, so a regression fails CI).
- When adding course-summary articles, follow the gst302 pattern: define the course in
  the first sentences, ground claims in official material, write FAQs that complement
  (not copy) the body.
- Recheck high-impact pages (fees, registration, exams) whenever a session or portal
  flow changes; record the recheck in the editorial ledger, not just the page date.

## 5. Highest-leverage next action

Items 1–3 and 5 are done (consent message published + URL-prefix exclusions saved,
2026-12-21; review requested). Remaining: wait for the Google review decision
(days–weeks), then item 6 (Vercel env flags) — owner gate, only after approval.
Follow-up while waiting: reconcile the `/privacy-policy` ad-disclosure wording with
the consent-message flow (see item 2).