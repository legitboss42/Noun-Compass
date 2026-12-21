import Link from "next/link";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata(
  "Victorious: Founder and Editor",
  "Read about Victorious, the founder and editor responsible for NOUN Compass product direction, publishing standards, and student-help workflows.",
  "/authors/victor",
);

export default function Page() {
  return (
    <main id="main-content" className="trust-page">
      <section className="container section">
        <span className="eyebrow">Founder profile</span>
        <h1>Victorious</h1>
        {/* OWNER_INPUT_NEEDED: formal credentials and background (education,
            professional history, any direct NOUN student experience) — real
            material from the owner only; never invent a bio for AdSense
            reapplication. */}
        <p>
          Victorious is the founder and editor of NOUN Compass, responsible for
          the site direction, technical quality, and publishing standards behind
          its student-help guides and tools.
        </p>
        <h2>Editorial role</h2>
        <p>
          The role combines product development, student workflow research, and
          editorial review. Published guides are written to help students
          understand NOUN processes while still checking final decisions,
          deadlines, fees, and account-specific details on official channels.
        </p>
        <h2>What this role covers</h2>
        <ul>
          <li>
            Product direction for the site: which student tasks get guides,
            tools, and course coverage first.
          </li>
          <li>
            The course-material library: how NOUN-published materials are
            indexed, matched to course codes, and kept linked to their
            official source pages.
          </li>
          <li>
            Content quality tooling: automated checks that catch duplicated
            sections, hollow pages, and boilerplate before publication, plus
            the review desks that cover fee and workflow guides.
          </li>
          <li>
            The Semester Pass: practice-exam development, member support, and
            the refund and correction standards around it.
          </li>
          <li>
            Reader feedback: corrections, source updates, and support
            requests routed through the editorial process.
          </li>
        </ul>
        <h2>Accountability</h2>
        <p>
          Editorial responsibility for every published guide sits with this
          role, even where the guide carries the{" "}
          <Link href="/authors/editorial-team">Editorial Team</Link> byline or
          was reviewed through a{" "}
          <Link href="/reviewers/student-workflow">review desk</Link>. The
          full standard is in the{" "}
          <Link href="/editorial-policy">editorial policy</Link>.
        </p>
        <h2>Contact and corrections</h2>
        <p>
          For corrections, source updates, or editorial questions, use the{" "}
          <Link href="/contact">contact page</Link> or read the{" "}
          <Link href="/editorial-policy">editorial policy</Link>.
        </p>
      </section>
    </main>
  );
}