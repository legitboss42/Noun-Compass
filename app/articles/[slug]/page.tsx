import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import {
  AdPlaceholder,
  ArticleScreenshot,
  AuthorBox,
  Breadcrumbs,
  DisclaimerBox,
  FAQBlock,
  LastCheckedBox,
  MdxHeading,
  RelatedReads,
  SourceReviewBox,
  SourceNote,
  TableOfContents,
  slugifyHeading,
} from "@/components/article-elements";
import { BlogCover } from "@/components/BlogCover";
import { SemesterPassCta } from "@/components/semester-pass-cta";
import { getAllArticles, getArticle, formatDate } from "@/lib/articles";
import { getArticleFaqs } from "@/lib/article-faqs";
import { getEditorialProfile } from "@/lib/editorial";
import { getEditorialDisposition, getIndexableArticles } from "@/lib/editorial-dispositions";
import { getArticleSearchIntentOverride } from "@/lib/search-intent-overrides";
import { getCategory, site } from "@/data/site";

const ARTICLE_SEO_TITLE_OVERRIDES = {
  "noun-study-centres-in-kano": "NOUN Study Centres in Kano | Centre Guide",
  "noun-core-courses-vs-electives": "NOUN Core Courses vs Electives | Explained",
  "noun-portal-password-reset": "NOUN Portal Password Reset | Recover Access",
  "noun-study-centres-in-benin": "NOUN Study Centres in Benin | Edo Guide",
  "how-to-read-noun-cgpa-class-of-degree-and-outstanding-credit": "Check NOUN CGPA & Class of Degree",
  "noun-study-centres-in-lagos": "NOUN Study Centres in Lagos | Centre Guide",
} satisfies Record<string, string>;

export function generateStaticParams() {
  return getIndexableArticles().map(({ slug }) => ({ slug }));
}

function extractMdxFaqs(content: string) {
  const faqStart = content.search(/^##\s+Frequently Asked Questions/im);
  if (faqStart < 0) return [];
  const faqContent = content.slice(faqStart).split(/\n##\s+/)[0];
  const matches = [...faqContent.matchAll(/^###\s+(.+)\n+([\s\S]*?)(?=\n###\s+|\n##\s+|$)/gm)];

  return matches
    .map((match) => ({
      question: match[1].trim(),
      answer: match[2].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(),
    }))
    .filter((faq) => faq.question && faq.answer);
}

function hasMdxFaqSection(content: string) {
  return /^##\s+Frequently Asked Questions/im.test(content);
}

function removeMdxFaqSection(content: string) {
  return content.replace(/\n##\s+Frequently Asked Questions[\s\S]*$/im, "").trimEnd();
}

function extractHeadings(content: string) {
  return [...content.matchAll(/^##\s+(.+)$/gm)]
    .map((match) => match[1].replace(/\[(.*?)\]\([^)]+\)/g, "$1").trim())
    .map((label) => ({ label, id: slugifyHeading(label) }))
    .filter((heading, index, list) => heading.id && list.findIndex((item) => item.id === heading.id) === index)
    .slice(0, 12);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);

  if (!article) return {};

  const intentOverride = getArticleSearchIntentOverride(slug);
  const url = `${site.url}/articles/${slug}`;
  const image = `${url}/opengraph-image`;
  const seoTitle = intentOverride?.seoTitle ?? ARTICLE_SEO_TITLE_OVERRIDES[slug as keyof typeof ARTICLE_SEO_TITLE_OVERRIDES] ?? article.seoTitle ?? article.title;
  const seoDescription = intentOverride?.seoDescription ?? article.seoDescription ?? article.description;
  const primaryKeyword = intentOverride?.primaryKeyword ?? article.primaryKeyword;
  const secondaryKeywords = intentOverride?.secondaryKeywords ?? article.secondaryKeywords;
  const disposition = getEditorialDisposition(slug);
  const verifiedReview = disposition?.reviewVerification === "verified" ? disposition : null;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: [primaryKeyword, ...secondaryKeywords],
    authors: [
      {
        name: article.author,
        url: getEditorialProfile(article.author).href,
      },
    ],
    creator: article.author,
    publisher: site.name,
    category: article.category,
    alternates: { canonical: url },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url,
      type: "article",
      ...(verifiedReview ? {
        publishedTime: verifiedReview.dateMetadata.publishedAt,
        modifiedTime: verifiedReview.dateMetadata.updatedAt,
      } : {}),
      authors: [article.author],
      tags: [primaryKeyword, ...secondaryKeywords],
      images: [{ url: image, width: 1200, height: 630, alt: intentOverride?.title ?? article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images: [image],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);

  if (!article) notFound();

  const intentOverride = getArticleSearchIntentOverride(slug);
  const displayTitle = intentOverride?.title ?? article.title;
  const displayDescription = intentOverride?.description ?? article.description;
  const primaryKeyword = intentOverride?.primaryKeyword ?? article.primaryKeyword;
  const secondaryKeywords = intentOverride?.secondaryKeywords ?? article.secondaryKeywords;
  const allArticles = getAllArticles();
  const related = article.relatedArticles
    .map((item) => getArticle(item))
    .filter(Boolean)
    .slice(0, 3) as typeof allArticles;
  const faqs = getArticleFaqs(article.slug);
  const mdxFaqs = extractMdxFaqs(article.content);
  const usesInlineFaqSection = hasMdxFaqSection(article.content);
  const articleContent = usesInlineFaqSection ? removeMdxFaqSection(article.content) : article.content;
  const visibleFaqs = [...faqs, ...mdxFaqs].filter(
    (faq, index, list) => list.findIndex((item) => item.question === faq.question) === index,
  );
  const intentHeading = intentOverride?.intentSection
    ? {
        label: intentOverride.intentSection.heading,
        id: slugifyHeading(intentOverride.intentSection.heading),
      }
    : null;
  const mdxHeadings = extractHeadings(articleContent);
  const headings = intentHeading
    ? [intentHeading, ...mdxHeadings.filter((heading) => heading.id !== intentHeading.id)].slice(0, 12)
    : mdxHeadings;
  const category = getCategory(article.category);
  const categoryLabel = category?.name ?? article.category.replace("-", " ");
  const articleUrl = `${site.url}/articles/${article.slug}`;
  const categoryUrl = `${site.url}/${article.category}`;
  const authorProfile = getEditorialProfile(article.author);
  const reviewerProfile = getEditorialProfile(article.reviewer);
  const disposition = getEditorialDisposition(article.slug);
  const verifiedReview = disposition?.reviewVerification === "verified" ? disposition : null;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: displayTitle,
    description: displayDescription,
    image: `${articleUrl}/opengraph-image`,
    ...(verifiedReview ? {
      datePublished: verifiedReview.dateMetadata.publishedAt,
      dateModified: verifiedReview.dateMetadata.updatedAt,
    } : {}),
    inLanguage: "en-NG",
    isAccessibleForFree: true,
    keywords: [primaryKeyword, ...secondaryKeywords].join(", "),
    articleSection: categoryLabel,
    author: {
      "@type": authorProfile.type,
      name: article.author,
      url: authorProfile.href,
      description: authorProfile.description,
      ...(authorProfile.type === "Organization" ? {
        logo: { "@type": "ImageObject", url: `${site.url}/images/brand/nouncompass-icon-512.png` },
      } : {}),
    },
    editor: {
      "@type": reviewerProfile.type,
      name: reviewerProfile.name,
      url: reviewerProfile.href,
      description: reviewerProfile.description,
      ...(reviewerProfile.type === "Organization" ? {
        logo: { "@type": "ImageObject", url: `${site.url}/images/brand/nouncompass-icon-512.png` },
      } : {}),
    },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
      logo: { "@type": "ImageObject", url: `${site.url}/images/brand/nouncompass-icon-512.png` },
    },
    citation: [
      article.officialSourceUrl,
      ...(article.reviewedSources?.map((item) => item.url) ?? []),
    ].filter((value, index, list) => list.indexOf(value) === index),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
  };

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: displayTitle,
    url: articleUrl,
    description: displayDescription,
    inLanguage: "en-NG",
    isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
    breadcrumb: { "@id": `${articleUrl}#breadcrumb` },
    about: [primaryKeyword, ...secondaryKeywords],
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${articleUrl}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: categoryLabel, item: categoryUrl },
      { "@type": "ListItem", position: 3, name: displayTitle, item: articleUrl },
    ],
  };

  const faqSchema = visibleFaqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: visibleFaqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }
    : null;

  const internalHubLinks = [
    { href: categoryUrl, label: `More about ${categoryLabel.toLowerCase()}`, description: `See the other ${categoryLabel.toLowerCase()} guides.` },
    { href: "/student-guides", label: "Find another student guide", description: "Search by the task you need to complete." },
    { href: "/course-materials", label: "Look up a course material", description: "Search the library with your course code." },
    { href: "/tools", label: "Use a student tool", description: "Check fees, results, CGPA, or plan your study week." },
  ];

  const categoryCautions: Record<string, string> = {
    admission: "Check the current entry requirements for the programme you want before you apply.",
    fees: "Use the amount shown for your own student record before making a payment.",
    portal: "Portal labels can move, so match these steps with the screen in front of you.",
    results: "Treat your official result statement as the final academic record.",
    examinations: "Confirm the current timetable, venue, and registration status for your own courses.",
    "study-centres": "Confirm the address and services before travelling to a study centre.",
    gst: "Use the current course material as your main study source.",
    "student-guides": "Check any account-specific step against your own NOUN record.",
  };
  const summaryCaution = categoryCautions[article.category] ?? "Check any detail that can change on the relevant official NOUN page.";

  return (
    <main id="main-content">
      <article>
        <header className="article-header">
          <div className="container article-header-inner">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: categoryLabel, href: `/${article.category}` },
                { label: displayTitle },
              ]}
            />
            <Link className="category-label" href={`/${article.category}`}>
              {categoryLabel}
            </Link>
            <h1>{displayTitle}</h1>
            <p className="article-deck">{displayDescription}</p>
            <div className="article-meta">
              <span>
                By <strong>{article.author}</strong>
              </span>
              <span>
                Reviewed by <Link href={reviewerProfile.href}><strong>{article.reviewer}</strong></Link>
              </span>
              {verifiedReview ? <span>Updated {formatDate(verifiedReview.dateMetadata.updatedAt)}</span> : <span>Current source recheck pending</span>}
              <span>{article.readingTime}</span>
            </div>
          </div>
        </header>

        <div className="container article-layout">
          <aside className="article-side">
            <TableOfContents headings={headings} />
            <AdPlaceholder position="sidebar" />
          </aside>

          <div className="article-main">
            <figure className="article-feature-image">
              <BlogCover
                title={displayTitle}
                subtitle={displayDescription}
                category={article.category}
                image={article.image}
                imageAlt={displayTitle}
                mode="feature"
              />
              <figcaption>
                Guide cover for {displayTitle}.
              </figcaption>
            </figure>

            {verifiedReview ? <LastCheckedBox date={verifiedReview.currentSourceReview.reviewedAt} /> : null}
            <SourceReviewBox
              summary={article.sourceReviewSummary}
              reviewedSources={article.reviewedSources}
              reviewHighlights={article.reviewHighlights}
              reviewedAt={verifiedReview?.currentSourceReview.reviewedAt}
            />

            <div className="summary-box">
              <strong>In short</strong>
              <p>
                {displayDescription} {summaryCaution}
              </p>
            </div>

            <AdPlaceholder position="after intro" />

            <div className="prose">
              {intentOverride?.intentSection ? (
                <section aria-labelledby={slugifyHeading(intentOverride.intentSection.heading)}>
                  <h2 id={slugifyHeading(intentOverride.intentSection.heading)}>{intentOverride.intentSection.heading}</h2>
                  <p>{intentOverride.intentSection.summary}</p>
                  <ul>
                    {intentOverride.intentSection.bullets.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  <p>
                    Verify the current rule on the{" "}
                    <a href={intentOverride.intentSection.officialSource.href} target="_blank" rel="noopener noreferrer">
                      {intentOverride.intentSection.officialSource.label}
                    </a>
                    {intentOverride.intentSection.nextStep ? (
                      <>
                        . Then <Link href={intentOverride.intentSection.nextStep.href}>{intentOverride.intentSection.nextStep.label}</Link>.
                      </>
                    ) : "."}
                  </p>
                </section>
              ) : null}
              <MDXRemote
                source={articleContent}
                components={{
                  ArticleScreenshot,
                  h2: (props) => <MdxHeading level={2} {...props} />,
                  h3: (props) => <MdxHeading level={3} {...props} />,
                  h4: (props) => <MdxHeading level={4} {...props} />,
                }}
                options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
              />
            </div>

            <SemesterPassCta slug={slug} />

            <SourceNote url={article.officialSourceUrl} />

            <section className="related">
              <span className="eyebrow">Where to go next</span>
              <h2>Continue with the task you need</h2>
              <div>
                {internalHubLinks.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <span>{categoryLabel}</span>
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </Link>
                ))}
              </div>
            </section>

            <AdPlaceholder position="before FAQ" />

            {visibleFaqs.length > 0 && <FAQBlock faqs={visibleFaqs} />}

            <RelatedReads articles={related.length ? related : allArticles.slice(0, 3)} />
            <AdPlaceholder position="below related articles" />
            <AuthorBox author={article.author} reviewer={article.reviewer} />
            <DisclaimerBox />
          </div>
        </div>
      </article>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
    </main>
  );
}
