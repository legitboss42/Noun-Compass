# AdSense Compliance Audit

**Audited URL:** https://nouncompass.me  
**Repository:** `legitboss42/Noun-Compass`  
**Audit Date:** 2026-12-30  

## Executive Summary
**Overall Score:** 68/100 (Needs Significant Improvements — weighted composite: Content Quality 25%, Policy Compliance 25%, Trust Signals 20%, UX Quality 15%, Monetization Readiness 15%)  
**Approval Probability:** Low–Moderate (improves significantly once the SSR AdSense tag is deployed and `editorial-dispositions.ts` rewrites are completed)

### Dimension Scores
| Dimension | Score | Weight | Notes |
|-----------|-------|--------|-------|
| Content Quality | 68/100 | 25% | 59 articles, avg 1,427 words (min 860, max 2,794). Good volume, but internal `editorial-dispositions.ts` flags most articles as needing current-source recheck or rewrite. |
| Policy Compliance | 82/100 | 25% | Clean `robots.txt`, valid `ads.txt`, no prohibited content detected. |
| Trust Signals | 90/100 | 20% | Strong trust suite: About, Contact, Privacy Policy, Terms, Disclaimer, Editorial/Corrections/Copyright/Takedown/Refund/Academic Integrity policies, Authors & Reviewers pages. |
| UX Quality | 75/100 | 15% | Site is currently online (HTTP 200 across apex, `www`, and `http` redirect), clean Next.js/Netlify delivery with HSTS and `nosniff`. |
| Monetization Readiness | 25/100 | 15% | **Critical blocker**: AdSense script was absent from raw SSR HTML (`useEffect`-only client injection gated behind `NEXT_PUBLIC_ADSENSE_ENABLED`). |

## Critical Issues
1. **AdSense script & account meta tag missing from raw SSR HTML** — *Confirmed violation / technical blocker*  
   - **Policy category:** AdSense Program Policies — Site verification / Ad code implementation  
   - **Evidence:** `curl https://nouncompass.me` returned zero occurrences of `adsbygoogle`, `pagead2`, or `ca-pub-4073948936216175`. `components/adsense-auto-ads.tsx` only injects the script client-side in a `useEffect` when `NEXT_PUBLIC_ADSENSE_ENABLED === "true"`.  
   - **Fix applied:** Added `<meta name="google-adsense-account" content="ca-pub-4073948936216175" />` and `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4073948936216175" crossOrigin="anonymous" />` directly to `<head>` in `app/layout.tsx`.

2. **Intermittent "site offline" / crawler reachability risk** — *Potential risk*  
   - **Policy category:** AdSense Program Policies — Site down or unavailable  
   - **Evidence:** Right now `https://nouncompass.me`, `https://www.nouncompass.me`, `http://nouncompass.me`, `/robots.txt`, `/ads.txt`, and `/sitemap.xml` all return HTTP 200 in 0.3–0.8s (served by Netlify). The previous "offline" rejection was likely caused by a transient deploy/DNS blip, Netlify cold-start/rate limit, or the verification crawler failing to see the ad code in raw HTML.

## High Priority Issues
1. **"Low value content" risk from unverified/stale informational guides** — *Confirmed risk*  
   - **Policy category:** Google Publisher Policies — Minimum content requirements / Valuable inventory (Low value content)  
   - **Evidence:** `lib/editorial-dispositions.ts` explicitly marks the majority of the 59 articles with `decision: "rewrite"` and `adsenseReadiness: "blocked"` (requiring current-source rechecks against official NOUN sources). High-overlap topics (e.g., multiple NELFUND guides, multiple result-checking guides, multiple study-centre guides) can trigger AdSense's "low value content" / thin-differentiation filter if they repeat similar phrasing without unique value or official source verification.

2. **Duplicate / overlapping article intents across clusters** — *Potential risk*  
   - **Policy category:** Google Spam Policies — Scaled content abuse / Doorway-like overlap  
   - **Evidence:** Multiple articles target very closely related queries (e.g., `how-to-check-noun-results`, `how-to-find-noun-results-on-my-progress`, `how-to-open-your-noun-result-statement-from-the-support-portal`, `how-to-check-outstanding-courses-on-noun-result-statement`).

## Medium Priority Issues
1. **Unverified author/date metadata on pending articles**  
   - **Policy category:** Google Search Quality Guidelines — E-E-A-T  
   - **Evidence:** `lib/editorial-dispositions.ts` supports `reviewVerification: "pending"` with `null` `reviewedAt`, `publishedAt`, and `updatedAt`.

## Low Priority Issues
1. **Optimize shortest guides (860–970 words)** for deeper practical examples, screenshots, and official NOUN source citations.

## Content Quality Assessment
- 59 MDX articles in `content/articles/` averaging **1,427 words** (range: 860–2,794).
- Raw word count is healthy; the "low value content" rejection is **not** because the site has too few words—it is driven by **informational overlap**, **generic/unverified official guidance**, and **lack of unique first-hand screenshots/proof**.

## Publisher Policy Assessment
No prohibited content categories detected (adult, violence, hate, weapons, drugs, gambling, malware).

## Publisher Restriction Assessment
No restricted content categories detected.

## Invalid Traffic Assessment
No incentivized clicks, traffic manipulation, or misleading ad placements detected (no ads are currently rendered).

## Spam Policy Assessment
Low risk overall; main watchpoint is overlapping article intents in the NELFUND, Results, and Study Centre clusters.

## Trust & Transparency Assessment
Strong. Includes `about`, `contact`, `privacy-policy`, `terms`, `disclaimer`, `editorial-policy`, `corrections-policy`, `copyright-policy`, `takedown-policy`, `refund-policy`, `academic-integrity`, `authors`, and `reviewers`.

## User Experience Assessment
Site responds quickly via Netlify Edge + Next.js with HTTPS enforced (`strict-transport-security: max-age=31536000`).

## Monetization Assessment
- `ads.txt`: Present and valid (`google.com, pub-4073948936216175, DIRECT, f08c47fec0942fa0`).
- `robots.txt`: Allows crawling of all public content; properly disallows `/api/`, `/account/`, `/dashboard/`, `/admin/`.
- **Blocker fixed in code:** AdSense script & account meta tag moved into SSR `<head>` in `app/layout.tsx`.

## Revenue Optimization Opportunities
- Keep Auto Ads enabled on public editorial pages (`/articles/*`, `/student-guides`, `/admission`, `/examinations`, `/gst`, `/portal`, `/results`, `/study-centres`) once approved.
- Avoid placing ads inside `/dashboard/`, `/account/`, `/admin/`, or `/api/`.

## Ad Placement Recommendations
- Use clean Auto Ads on initial re-approval; after approval, place responsive in-article units after the intro and mid-article on high-intent guides (fees, TMA, results, NELFUND).

## Approval Readiness Verdict
**CONDITIONAL PASS** (after deploying the `app/layout.tsx` fix and ensuring uptime during review; full `PASS` requires rewriting/consolidating the overlapping articles flagged in `lib/editorial-dispositions.ts`).
