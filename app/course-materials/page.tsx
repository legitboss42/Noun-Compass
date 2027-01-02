import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs, DisclaimerBox } from "@/components/article-elements";
import { CourseMaterialSummaryTool } from "@/components/course-material-summary-tool";
import { SectionScrollButton } from "@/components/section-scroll-button";
import { SemesterPassHubBanner } from "@/components/semester-pass-hub-banner";
import {
  courseMaterialDownloadUrl,
  courseMaterials,
  courseMaterialStats,
  courseMaterialsRetrievedAt,
} from "@/lib/course-materials";
import { createMetadata } from "@/lib/metadata";
import { getCurrentUser } from "@/lib/platform/auth";
import { materialKeyForIndex } from "@/lib/platform/ai-practice-materials";
import { normalizeCourseCode } from "@/lib/platform/course-codes";
import { examSummariesAvailable } from "@/lib/platform/exam-summaries";
import { membershipIsActive } from "@/lib/platform/membership";
import { createClient } from "@/lib/supabase/server";
import { site } from "@/data/site";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; faculty?: string; page?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const base = createMetadata(
    "NOUN Course Materials Library",
    "Search NOUN course codes, open study guides, and download course materials from the NounCompass library.",
    "/course-materials",
  );
  const hasFilter = Boolean(
    (params.q ?? "").trim() ||
      (params.faculty ?? "").trim() ||
      ((params.page ?? "").trim() && (params.page ?? "").trim() !== "1"),
  );

  if (!hasFilter) return base;

  return {
    ...base,
    robots: { index: false, follow: true },
  };
}

const pageSize = 24;
const popularCodes = [
  "GST101",
  "GST102",
  "GST302",
  "CIT104",
  "MTH101",
  "ACC101",
  "BIO101",
  "CHM101",
];

// Original editorial curation: catalog counts are computed from the indexed
// data at render time; the guidance text is NOUN Compass's own and is not
// available from the NOUN source pages.
const facultyCatalogCounts = courseMaterials.reduce<Record<string, number>>((acc, material) => {
  acc[material.sourceFaculty] = (acc[material.sourceFaculty] ?? 0) + 1;
  return acc;
}, {});

const facultyCount = (faculty: string) => (facultyCatalogCounts[faculty] ?? 0).toLocaleString();

const facultyGroups = [
  {
    id: "general-studies",
    title: "Cross-programme compulsory courses",
    faculties: ["General Studies"],
    body: "General Studies codes are shared by every NOUN undergraduate regardless of programme, so the same GST material is read side by side by Arts, Sciences, and Management students. When a summary or a friend's notes disagree with your facilitator, the facilitator's instructions for your semester win.",
  },
  {
    id: "professional-faculties",
    title: "Professional and programme-specific faculties",
    faculties: ["Law", "Health Sciences", "Computing"],
    body: "These catalogues are smaller and tied closely to one programme each. Level placement and sequencing matter more here, so check the level and semester fields against your registration record before opening a file. If your code is missing from the library, do not assume it does not exist — report it and check the linked NOUN page.",
  },
  {
    id: "broad-faculties",
    title: "Broad teaching faculties",
    faculties: ["Social Sciences", "Arts", "Management Sciences", "Education", "Agriculture", "Sciences"],
    body: "The largest groups in the library, and the ones where codes are shared across many programmes. Similar titles can sit under different codes, so match the code, title, and level against your own programme list before downloading. The credit-unit field is the quickest way to see the workload before you commit.",
  },
];

export default async function CourseMaterialsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; faculty?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const faculty = (params.faculty ?? "").trim();
  const requestedPage = Math.max(1, Number(params.page) || 1);
  const normalizedQuery = query.toLowerCase();
  const faculties = [
    ...new Set(courseMaterials.map((material) => material.sourceFaculty)),
  ].sort();
  const filtered = courseMaterials.filter(
    (material) =>
      (!faculty || material.sourceFaculty === faculty) &&
      (!normalizedQuery ||
        `${material.code} ${material.title}`
          .toLowerCase()
          .includes(normalizedQuery)),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(requestedPage, pageCount);
  const results = filtered.slice((page - 1) * pageSize, page * pageSize);
  const checked = new Intl.DateTimeFormat("en-NG", {
    dateStyle: "long",
  }).format(new Date(courseMaterialsRetrievedAt));
  const user = await getCurrentUser();
  const supabase = user ? await createClient() : null;
  const [{ data: membership }, { data: profile }] =
    user && supabase
      ? await Promise.all([
          supabase
            .from("memberships")
            .select("status,ends_at")
            .eq("user_id", user.id)
            .eq("status", "active")
            .gt("ends_at", new Date().toISOString())
            .order("ends_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from("profiles")
            .select("selected_course_codes")
            .eq("id", user.id)
            .maybeSingle(),
        ])
      : [{ data: null }, { data: null }];
  const premium = membershipIsActive(membership?.status, membership?.ends_at);
  const registeredCourseCodes = new Set(
    Array.isArray(profile?.selected_course_codes)
      ? profile.selected_course_codes.map((code) => normalizeCourseCode(String(code))).filter(Boolean)
      : [],
  );

  const pageHref = (nextPage: number) => {
    const next = new URLSearchParams();

    if (query) next.set("q", query);
    if (faculty) next.set("faculty", faculty);
    next.set("page", String(nextPage));

    return `/course-materials?${next.toString()}`;
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "NOUN Course Materials Library",
    description:
      "Search NOUN course materials by course code or title and download them through the NounCompass library.",
    url: `${site.url}/course-materials`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: results.slice(0, 12).map((material, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${material.code} ${material.title}`,
        url: `${site.url}/course-materials?q=${encodeURIComponent(material.code)}`,
      })),
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Course Materials Library",
        item: `${site.url}/course-materials`,
      },
    ],
  };

  return (
    <main id="main-content" className="course-materials-page">
      <div className="category-hero category-hero-enhanced course-materials-hero">
        <div className="container">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Course Materials Library" },
            ]}
          />
          <span className="eyebrow">Study library</span>
          <h1>NOUN Course Materials Library</h1>
          <p>
            Search with the course code on your registration slip, verify the
            title and faculty, then open the matching PDF or compare it with
            the linked NOUN source page.
          </p>
          <div className="material-stats">
            <span>
              {courseMaterialStats.uniqueCourseCodes.toLocaleString()} indexed
              course codes
            </span>
            <span>{courseMaterialStats.sourcePages} linked NOUN course pages</span>
            <span>Last checked {checked}</span>
          </div>
          <div className="category-hero-actions">
            <SectionScrollButton className="button" targetId="material-browser">Search the library</SectionScrollButton>
            <Link className="category-hero-secondary" href="/dashboard/profile">Check registered courses <span aria-hidden="true">&rarr;</span></Link>
          </div>
          <aside className="category-hero-note"><strong>Match the exact code.</strong><span>Course titles and placements can vary by programme and session. Your current registration record comes first.</span></aside>
        </div>
      </div>

      <div className="container section material-library">
        <section className="seo-intro material-intro">
          <h2>Find the right course before you study</h2>
          <p>
            NOUN course titles, codes, levels, and semester placements can
            shift across programmes and sessions. Search with the exact code on
            your registration slip, compare the title and faculty, and make
            sure you are opening the right material for your own record.
          </p>
        </section>

        <aside className="material-source-disclaimer">
          <strong>About this library</strong>
          <p>
            NounCompass organizes these course materials into a cleaner study
            library so students can find the right PDF faster. When you want to
            double-check the latest version or compare page details, use the
            linked NOUN page.
          </p>
          <p>
            Report broken, outdated, inaccurate, or wrongly listed materials
            through our{" "}
            <Link href="/takedown-policy">review and takedown page</Link>, or
            email{" "}
            <a
              href={`mailto:${site.contactEmail}?subject=NOUN%20Compass%20material%20report`}
            >
              {site.contactEmail}
            </a>
            .
          </p>
        </aside>

        <SemesterPassHubBanner hub="course-materials" />

        <DisclaimerBox />

        <section className="material-how">
          <h2>How to use this library</h2>
          <ol>
            <li>Enter the course code from your current registration record.</li>
            <li>
              Confirm the title, faculty, level, and semester shown in the
              result.
            </li>
            <li>Open a related NOUN Compass guide if you need extra help.</li>
            <li>If you want to compare versions, open the linked NOUN page.</li>
          </ol>
          <p className="material-how-note">
            <strong>What this library is:</strong> an independent, organised
            index of NOUN-published course materials with direct PDF delivery
            and a last-checked date on every listing.{" "}
            <strong>What it is not:</strong> a replacement for your current
            NOUN portal record, a past-question bank, or a guarantee that a
            listing matches the edition your facilitator distributes. When the
            two disagree, your registration record and the linked NOUN page
            take priority.
          </p>
        </section>

        <section className="faculty-guide" aria-labelledby="faculty-guide-heading">
          <h2 id="faculty-guide-heading">What to expect by faculty</h2>
          <p className="faculty-guide-lede">
            The library indexes {courseMaterials.length.toLocaleString()}{" "}
            materials across {faculties.length} faculty sources. Knowing which
            kind of catalogue you are searching saves time: the matching
            habits below differ by group, and every count here is computed
            live from the indexed data.
          </p>
          {facultyGroups.map((group) => (
            <article key={group.id} className="faculty-guide-group">
              <h3>
                {group.title}{" "}
                <span className="faculty-guide-count">
                  {group.faculties
                    .map((faculty) => `${faculty} (${facultyCount(faculty)})`)
                    .join(" · ")}
                </span>
              </h3>
              <p>{group.body}</p>
            </article>
          ))}
          <table className="faculty-guide-table">
            <caption>Indexed materials by faculty source</caption>
            <thead>
              <tr>
                <th scope="col">Faculty source</th>
                <th scope="col">Indexed materials</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(facultyCatalogCounts)
                .sort((a, b) => b[1] - a[1])
                .map(([faculty, count]) => (
                  <tr key={faculty}>
                    <th scope="row">
                      <a href={`/course-materials?faculty=${encodeURIComponent(faculty)}`}>
                        {faculty}
                      </a>
                    </th>
                    <td>{count.toLocaleString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>

        <section className="study-order">
          <h2>A study order that works</h2>
          <p>
            Course materials reward order. This sequence comes from how NOUN
            builds its own units — course guide, intended learning outcomes,
            formative assessment — and it works the same way across faculties:
          </p>
          <ol>
            <li>
              <strong>Start with the course guide, not the unit PDFs.</strong>{" "}
              The guide states the assessment weighting, required readings, and
              how the grade is built — context a single unit file cannot give
              you.
            </li>
            <li>
              <strong>Read each unit&apos;s intended learning outcomes first.</strong>{" "}
              NOUN units are structured around ILOs. They define what
              &ldquo;finished&rdquo; means for that unit before you read a
              page of content.
            </li>
            <li>
              <strong>Map TMA deadlines to units as you go.</strong> Tutor-Marked
              Assignments are deadline-driven; working backwards from the
              deadline keeps you ahead instead of catching up.
            </li>
            <li>
              <strong>Use the formative and self-assessment questions inside
              the material before exam season.</strong> They practise the
              application style examinations reward, rather than pure recall.
            </li>
            <li>
              <strong>Re-verify codes, titles, and semester placement every
              registration cycle.</strong> Codes are reused and titles are
              revised between editions; your registration slip is the tie-breaker.
            </li>
          </ol>
        </section>

        <section className="popular-codes">
          <h2>Popular course codes</h2>
          <div>
            {popularCodes.map((code) => (
              <Link key={code} href={`/course-materials?q=${code}`}>
                {code}
              </Link>
            ))}
          </div>
        </section>

        <section id="material-browser" className="material-browser" aria-labelledby="material-results">
          <form className="material-filters" action="/course-materials">
            <label>
              <span>Search course code or title</span>
              <input
                name="q"
                defaultValue={query}
                placeholder="Try GST101, accounting, public health..."
              />
            </label>
            <label>
              <span>Faculty source</span>
              <select name="faculty" defaultValue={faculty}>
                <option value="">All faculties</option>
                {faculties.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Search library</button>
          </form>

          <div className="material-results-heading">
            <h2 id="material-results">Course library results</h2>
            <span>
              {filtered.length.toLocaleString()} matches · page {page} of{" "}
              {pageCount}
            </span>
          </div>

          <div className="material-list">
            {results.map((material) => (
              <article key={`${material.code}-${material.url}`}>
                <div>
                  <strong>{material.code}</strong>
                  <span>{material.sourceFaculty}</span>
                </div>
                <h3>{material.title}</h3>
                <p className="material-detail">
                  {[
                    material.level && `${material.level} level`,
                    material.semester && `${material.semester} semester`,
                    material.creditUnits && `${material.creditUnits} units`,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Course material listing"}
                </p>
                <p>
                  Confirm the course details here, then download the matching
                  PDF from the NounCompass library.
                </p>
                <small>Last checked: {checked}</small>
                <div className="material-actions">
                  <Link
                    href={`/student-guides?q=${encodeURIComponent(material.code)}`}
                  >
                    Open Guide
                  </Link>
                  <a
                    className="material-download"
                    href={courseMaterialDownloadUrl(material)}
                    download
                  >
                    Download PDF
                  </a>
                  <a
                    href={material.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open NOUN Page
                  </a>
                  <CourseMaterialSummaryTool
                    materialKey={materialKeyForIndex(courseMaterials.indexOf(material))}
                    premium={premium}
                    maintenance={!examSummariesAvailable}
                    registered={registeredCourseCodes.has(normalizeCourseCode(material.code))}
                    signedIn={Boolean(user)}
                  />
                </div>
                <span className="request-material">
                  Need to compare versions or page details? Open the linked
                  NOUN page.
                </span>
              </article>
            ))}
          </div>

          {!results.length && (
            <div className="empty-state">
              <h2>No match found yet</h2>
              <p>
                Try the exact course code from your registration slip or remove
                the faculty filter.
              </p>
            </div>
          )}

          {pageCount > 1 && (
            <nav className="pagination" aria-label="Course library pages">
              {page > 1 && <Link href={pageHref(page - 1)}>Previous</Link>}
              <span>
                Page {page} of {pageCount}
              </span>
              {page < pageCount && <Link href={pageHref(page + 1)}>Next</Link>}
            </nav>
          )}
        </section>

        <section className="material-faq">
          <h2>Course materials library FAQ</h2>
          <details>
            <summary>Can I download the PDF here?</summary>
            <p>
              Yes. NounCompass delivers the PDF directly through this library.
              If you want to compare it with the current NOUN page, use the
              linked NOUN button.
            </p>
          </details>
          <details>
            <summary>How do I know a material matches my registered course?</summary>
            <p>
              Compare the code and title with your current registration record,
              then double-check the course details before you study from it.
            </p>
          </details>
          <details>
            <summary>How can I report a material concern?</summary>
            <p>
              Use the <Link href="/takedown-policy">Takedown Policy</Link> to
              report a broken, outdated, inaccurate, or wrongly listed material.
              Include the page URL and course code so the concern can be
              reviewed.
            </p>
          </details>
          <details>
            <summary>Why might a download temporarily fail?</summary>
            <p>
              The source file may be temporarily unavailable, too large for
              direct delivery, or rate-limited for a short time. You can still
              use the NOUN page button if needed.
            </p>
          </details>
          <details>
            <summary>What if I cannot find my course code?</summary>
            <p>
              Search using only the code, check spacing, or contact your study
              centre when the listing remains unclear.
            </p>
          </details>
        </section>

        <section className="related material-related">
          <h2>Read next</h2>
          <div>
            <Link href="/gst">
              <strong>GST study guides</strong>
              <small>Build a realistic study plan</small>
            </Link>
            <Link href="/articles/noun-course-materials-pdf">
              <strong>Materials guide</strong>
              <small>Know when a PDF is enough and when it is not</small>
            </Link>
            <Link href="/portal">
              <strong>Portal help</strong>
              <small>Handle registration and account tasks</small>
            </Link>
            <Link href="/articles/how-to-register-noun-courses">
              <strong>Course registration guide</strong>
              <small>Check courses before you submit</small>
            </Link>
            <Link href="/articles/how-to-check-noun-results">
              <strong>Results guide</strong>
              <small>Follow the next academic step</small>
            </Link>
            <Link href="/articles/noun-support-ticket-guide">
              <strong>Support guide</strong>
              <small>Report a broken or unclear material properly</small>
            </Link>
            <Link href="/student-guides">
              <strong>Student guides</strong>
              <small>Browse the full NOUN Compass library</small>
            </Link>
          </div>
        </section>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
    </main>
  );
}
