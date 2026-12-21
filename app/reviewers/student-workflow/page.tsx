import Link from "next/link";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata(
  "Student Workflow Review Desk",
  "Learn how the Student Workflow Review Desk checks NOUN Compass portal, registration, results, and support workflow guides.",
  "/reviewers/student-workflow",
);

export default function Page() {
  return (
    <main id="main-content" className="trust-page">
      <section className="container section">
        <span className="eyebrow">Review desk</span>
        <h1>Student Workflow Review Desk</h1>
        <p>
          The Student Workflow Review Desk reviews guides about NOUN portal
          access, course registration, results, eLearn, TMA activity, study
          centres, and support workflows.
        </p>
        {/* REVIEWER_NAMED: owner decision 2026-12-21 — desk is staffed by
            Victorious (founder/editor); real name deliberately not published. */}
        <h2>Who reviews here</h2>
        <p>
          This desk is staffed by Victorious, founder and editor of NOUN
          Compass. As a current student of Information Technology at the
          National Open University of Nigeria, the desk holder uses the same
          portal, eLearn, TMA, and support systems these guides describe, and
          brings several years of technical support and digital operations
          experience resolving high volumes of customer issues. Every workflow
          guide is reviewed against the current portal flow before it is
          treated as current.
        </p>
        <h2>What this desk covers</h2>
        <ul>
          <li>Portal login, password reset, and profile updates</li>
          <li>Course registration, carryover handling, and course-code errors</li>
          <li>Exam registration, timetables, e-exam and POP formats</li>
          <li>Results viewing, missing results, and grade questions</li>
          <li>eLearn materials, TMA submission, and study-centre logistics</li>
          <li>Support tickets and escalation routes</li>
        </ul>
        <h2>How a review is performed</h2>
        <p>
          Every workflow guide is checked against the current portal flow: the
          desk verifies that the steps a student would actually take still
          match the live system, that the guide separates general workflow
          guidance from details that vary by programme, semester, study
          centre, or account status, and that the next step after each task is
          useful rather than a dead end.
        </p>
        <p>
          The desk also verifies that no guide makes account-specific promises
          — no guarantee that a registration slot opens, a result posts, or a
          ticket is answered by a certain day — and that students are told to
          confirm final status inside their own official NOUN record before
          acting on money or deadlines.
        </p>
        <h2>What triggers a recheck</h2>
        <p>
          Portal redesigns, session changes, new registration or examination
          rules, and reader correction reports trigger a priority recheck.
          Workflow guides are the pages students use mid-task under pressure,
          so an outdated step here blocks real work.
        </p>
        <h2>Report an issue</h2>
        <p>
          If a workflow has changed or a guide no longer matches the current
          portal flow, send a correction through the{" "}
          <Link href="/contact">contact page</Link>. The full standard is in
          the <Link href="/corrections-policy">corrections policy</Link>.
        </p>
      </section>
    </main>
  );
}