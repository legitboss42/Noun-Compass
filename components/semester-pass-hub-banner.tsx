"use client";

import Link from "next/link";
import { trackRevenueEvent } from "@/lib/platform/revenue-analytics";
import styles from "./semester-pass-hub-banner.module.css";

type HubKey = "student-guides" | "course-materials" | "fees";

const HUB_COPY: Record<HubKey, { title: string; body: string }> = {
  "student-guides": {
    title: "Preparing for the 2027_1 NOUN session?",
    body: "Practice directly from your registered course materials with worked explanations and revision tracking, so you walk into TMAs and exams ready.",
  },
  "course-materials": {
    title: "Turn these course materials into practice exams",
    body: "Instead of only reading PDFs, test yourself on your registered 2027_1 courses with timed practice questions, clear explanations, and score tracking.",
  },
  fees: {
    title: "Budgeting for the 2027_1 semester?",
    body: "Once your registration is set, add the Semester Pass to practice from your registered NOUN course materials with explanations and revision tracking.",
  },
};

export function SemesterPassHubBanner({ hub }: { hub: HubKey }) {
  const { title, body } = HUB_COPY[hub];
  return (
    <aside className={styles.banner} aria-label="NOUN Compass Semester Pass">
      <div className={styles.copy}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.body}>{body}</p>
        <p className={styles.price}>₦2,500 once for 180 days · Usage limits apply</p>
      </div>
      <div className={styles.actions}>
        <Link
          className="button"
          href="/membership"
          data-umami-event="semester_pass_hub_click"
          data-umami-event-hub={hub}
          onClick={() =>
            trackRevenueEvent("membership_cta_clicked", {
              ctaSource: `hub:${hub}`,
              plan: "semester-pass",
            })
          }
        >
          See the Semester Pass
        </Link>
        <Link
          className={styles.secondary}
          href="/dashboard/practice"
          data-umami-event="free_practice_hub_click"
          data-umami-event-hub={hub}
        >
          Try free practice
        </Link>
      </div>
    </aside>
  );
}
