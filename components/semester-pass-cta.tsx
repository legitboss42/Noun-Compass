"use client";

import Link from "next/link";
import { trackRevenueEvent } from "@/lib/platform/revenue-analytics";

const CTA_ARTICLES = new Set([
  "how-to-check-noun-results",
  "how-noun-students-apply-for-nelfund",
  "how-to-pay-noun-school-fees",
  "how-to-apply-for-noun-admission",
  "noun-admission-requirements",
  "noun-school-fees-new-students",
  "noun-school-fees-returning-students",
  "how-to-register-noun-courses",
  "how-to-generate-remita-for-noun",
  "noun-exam-registration-guide",
  "noun-elearn-and-tma-guide",
  "noun-e-exam-vs-pop",
]);

/** Semester Pass prompt on the highest-traffic session-opening guides. Deliberately has no heading, so the article outline is unchanged. */
export function SemesterPassCta({ slug }: { slug: string }) {
  if (!CTA_ARTICLES.has(slug)) return null;
  return (
    <aside className="summary-box" aria-label="NOUN Compass Semester Pass">
      <strong>Preparing for the 2027_1 session?</strong>
      <p>The Semester Pass adds Practice Exams generated from your registered course materials, with explanations and revision tracking. ₦2,500 once for 180 days. Usage limits apply.</p>
      <Link
        className="button"
        href="/membership"
        data-umami-event="semester_pass_cta_click"
        data-umami-event-slug={slug}
        onClick={() => trackRevenueEvent("membership_cta_clicked", { ctaSource: `article:${slug}`, plan: "semester-pass" })}
      >
        See the Semester Pass
      </Link>
    </aside>
  );
}
