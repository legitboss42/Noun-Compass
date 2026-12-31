# AdSense Approval Action Plan

**Audited URL:** https://nouncompass.me  
**Audit Date:** 2026-12-30  

## Immediate Fixes
- [x] Add `<meta name="google-adsense-account" content="ca-pub-4073948936216175" />` and direct async `adsbygoogle.js` script to SSR `<head>` in `app/layout.tsx` (AdSense Program Policies — Site verification / Ad code implementation).
- [ ] Commit, push, and deploy `app/layout.tsx` to Netlify so the raw HTML of `https://nouncompass.me` contains the AdSense script and meta tag.
- [ ] Verify uptime monitoring (e.g., UptimeRobot on `https://nouncompass.me` every 5 minutes) and confirm Netlify DNS/SSL shows no intermittent 5xx or timeout errors before requesting re-review (AdSense Program Policies — Site down or unavailable).
- [ ] Confirm in Google Search Console that `https://nouncompass.me/sitemap.xml` is submitted and shows no crawl errors or soft-404s.

## 30-Day Fixes
- [ ] Complete current-source rechecks and rewrites for the articles marked `decision: "rewrite"` in `lib/editorial-dispositions.ts` (Google Publisher Policies — Valuable inventory / Low value content).
- [ ] Add unique first-hand screenshots (redacting personal matric numbers), verified official NOUN source URLs, and "Last verified" dates to top traffic guides (Google Search Quality Guidelines — E-E-A-T).
- [ ] Review overlapping article clusters (Results, NELFUND, Study Centres) and consolidate any thin/redundant posts into comprehensive pillar guides with 301 redirects (Google Spam Policies — Scaled content abuse / Doorway-like overlap).

## 90-Day Improvements
- [ ] Expand the shortest guides (860–970 words: `noun-maximum-credit-units`, `noun-financial-statement`, `noun-core-courses-vs-electives`, `noun-missing-course-code`, `noun-e-wallet-refund`, `noun-graduation-clearance-fee-convocation-costs`, `noun-compulsory-fee`) with step-by-step examples and FAQs.
- [ ] Monitor AdSense Page RPM and Core Web Vitals after approval to tune Auto Ads density.
