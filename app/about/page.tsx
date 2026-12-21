import Link from "next/link";
import { TrustPage } from "@/components/trust-page";
import { courseMaterials } from "@/lib/course-materials";
import { site } from "@/data/site";
import { createMetadata } from "@/lib/metadata";
export const metadata = createMetadata(
  "About NOUN Compass and Our Student Guides",
  "Learn why NOUN Compass exists, how we research NOUN student guides, and the standards we use to keep help practical and independent.",
  "/about",
);
export default function Page() {
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About NOUN Compass",
    url: `${site.url}/about`,
    description: "Learn why NOUN Compass exists and how it helps NOUN students find practical, easier-to-follow help.",
    about: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
      description: site.description,
      logo: `${site.url}/images/brand/nouncompass-icon-512.png`,
    },
  };
  return <TrustPage title="About NOUN Compass" eyebrow="Independent student support" intro="We explain NOUN processes in plain language so students can spend less time guessing.">
    <h2>Our purpose</h2>
    <p>NOUN Compass is an independent website for current and future NOUN students. We publish clear guides, useful tools, study help, and links that make it easier to find the right official page. The site exists for one reason: official NOUN information is real but spread across portals, PDFs, and notices, and a student who cannot find the right page quickly can miss a deadline or pay the wrong amount.</p>
    <h2>What you will find here</h2>
    <p>Task guides for admission, school fees, portal and registration, examinations, results, and support requests, written around the question a student is actually trying to answer. A course-material library indexing {courseMaterials.length.toLocaleString()} NOUN-published materials across the university&apos;s faculties, with direct links and a last-checked date on every listing. Working tools such as the CGPA calculator, fee estimators, and study-order checklists. And a Semester Pass that unlocks practice exams and deeper course support for a flat one-time fee.</p>
    <h2>How our guides are produced</h2>
    <p>Every operational guide moves through a tracked editorial process. A writer checks the intended student question and the current NOUN workflow, an author and an assigned reviewer are recorded for the guide, and each guide carries a source note and an editorial disposition. We do not publish a &ldquo;last checked&rdquo; date unless a current source review has actually been recorded; where rechecking is still pending, the guide says so rather than implying a verification that did not happen.</p>
    <p>Guides that involve money, registration, examinations, or results are rechecked first whenever a fee schedule, session, or portal flow changes, and reader reports about outdated steps are treated as correction reports.</p>
    <h2>Quality checks</h2>
    <p>Before publication, guides run through automated content quality checks that look for duplicated sections, hollow pages that list course codes without explaining anything, and boilerplate repeated across articles. Human review desks cover the areas where mistakes cost students the most: the <Link href="/reviewers/student-finance">Student Finance Review Desk</Link> for fee, Remita, e-wallet, refund, and NELFUND guidance, and the <Link href="/reviewers/student-workflow">Student Workflow Review Desk</Link> for portal, registration, results, and support workflows. Full details are in our <Link href="/editorial-policy">editorial policy</Link> and <Link href="/corrections-policy">corrections policy</Link>.</p>
    <h2>Our sources</h2>
    <p>We prefer direct official NOUN pages for claims about fees, registration, examinations, results, study centres, and admissions. Where the best available evidence is older or indirect, a guide says what was verified, what remains uncertain, and what the student should confirm before paying, registering, travelling, or submitting a request. We do not invent freshness: an edit is not a recheck.</p>
    <h2>How the site is funded</h2>
    <p>NOUN Compass is funded by readers through the optional Semester Pass and by clearly labelled advertising. Advertising and partnerships do not decide our recommendations, and sponsored material, if introduced, will be labelled clearly. Site actions are never disguised as something else.</p>
    <h2>Responsible material access</h2>
    <p>We review reports about copyrighted, outdated, inaccurate, broken, or wrongly listed material links. Where a valid concern is confirmed, we may remove a link, update its source, correct its metadata, or add an appropriate warning. Read our <Link href="/copyright-policy">Copyright Policy</Link> and <Link href="/takedown-policy">Takedown Policy</Link>.</p>
    <h2>Our independence</h2>
    <p>NounCompass is not part of NOUN. We do not speak for the university, and we do not replace official advice. Always double-check fees, deadlines, admission details, and course-material information through official NOUN channels.</p>
    <h2>Who is behind the site</h2>
    <p>NOUN Compass is founded and edited by <Link href="/authors/victor">Victorious</Link>, who is responsible for product direction, technical quality, and publishing standards. Day-to-day student guides are published under the <Link href="/authors/editorial-team">NOUN Compass Editorial Team</Link> byline, which describes the shared process and responsibility applied to guides rather than a single person.</p>
    <p>Questions or feedback? <Link href="/contact">Contact the editorial team</Link>.</p>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }} />
  </TrustPage>;
}