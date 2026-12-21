import Link from "next/link";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata(
  "Student Finance Review Desk",
  "Learn how the Student Finance Review Desk checks NOUN Compass school-fee, Remita, e-wallet, refund, and NELFUND guides.",
  "/reviewers/student-finance",
);

export default function Page() {
  return (
    <main id="main-content" className="trust-page">
      <section className="container section">
        <span className="eyebrow">Review desk</span>
        <h1>Student Finance Review Desk</h1>
        <p>
          The Student Finance Review Desk reviews guides about NOUN fees,
          Remita references, e-wallet balances, refunds, payment evidence, and
          NELFUND-related student finance workflows.
        </p>
        {/* OWNER_INPUT_NEEDED: named reviewer credentials (who staffs this
            desk, relevant background) — provide real material before the
            next AdSense reapplication; do not let this page imply a named
            individual until then. */}
        <h2>What this desk covers</h2>
        <ul>
          <li>Compulsory fees, semester charges, and fee estimates for new and returning students</li>
          <li>Remita reference generation, bank transfer, and payment-status checks</li>
          <li>NOUN e-wallet funding, balances, and deduction order</li>
          <li>Refund requests and payment-failure follow-ups</li>
          <li>NELFUND and loan-related payment questions</li>
        </ul>
        <h2>How a review is performed</h2>
        <p>
          Every finance guide is checked against the current official payment
          workflow before it is treated as current. The desk verifies that the
          guide avoids promising outcomes — no guide may guarantee that a
          payment posts, a refund arrives, or a balance updates by a certain
          date — and that students are pointed to their own portal bill,
          receipt, and payment record as the final authority rather than a
          blog figure or another student&apos;s experience.
        </p>
        <p>
          The desk also checks the evidence guidance: a guide should tell
          students what to keep (reference number, receipt, dated screenshot,
          timeline) and should warn against repeating a payment before the
          first status is explained.
        </p>
        <h2>What triggers a recheck</h2>
        <p>
          Fee schedules, session changes, payment-platform updates, and reader
          correction reports all trigger a priority recheck, because finance
          errors cost students real money. A guide whose recheck is pending
          says so; it never carries a fresh-looking date without a recorded
          source review.
        </p>
        <h2>Report an issue</h2>
        <p>
          If a fee, payment, or finance workflow appears outdated, report it
          through the <Link href="/contact">contact page</Link> so the guide can
          be reviewed. The full standard is in the{" "}
          <Link href="/corrections-policy">corrections policy</Link>.
        </p>
      </section>
    </main>
  );
}