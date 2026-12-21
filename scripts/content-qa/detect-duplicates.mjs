// Content QA detector: finds AdSense "low value content" risk patterns in article MDX.
//
// Detectors:
//  1. findIntraArticleDuplicates — identical subsection bodies under different headings
//     within one article (the FAQ-copying-body pattern).
//  2. findCrossArticleDuplicates — identical ## section bodies shared across articles
//     (templated/scaled content signal).
//  3. flagHollowCoursePages — course-code-targeted articles (primaryKeyword like "GST302 ...")
//     whose body never defines or describes the course: keyword shells. Keyword
//     density is reported as context, but only the missing definition triggers.
//
// Usage: node scripts/content-qa/detect-duplicates.mjs [--dir content/articles] [--json]
// Exit code 1 when any finding exists (usable as a CI / pre-application gate).

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const MIN_INTRA_WORDS = 25;
const MIN_CROSS_WORDS = 30;

// Section headings that are intentional site navigation, not content. Identical
// link lists under these headings are boilerplate shared across the whole site
// (every page's "related reading" widget) and are exempt from the cross-article
// duplicate check. Content sections must never use these headings.
const NAV_BOILERPLATE_HEADINGS = new Set(["related noun guides"]);

export function parseArticle(mdx) {
  const match = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const frontmatter = {};
  let body = mdx;
  if (match) {
    body = mdx.slice(match[0].length);
    for (const line of match[1].split(/\r?\n/)) {
      const field = line.match(/^([A-Za-z][A-Za-z0-9]*):\s*(.*)$/);
      if (!field) continue;
      let value = field[2].trim();
      if (value === ">" || value === "|" || value === ">-" || value === "|-") continue; // block scalar
      value = value.replace(/^['"]|['"]$/g, "");
      if (value) frontmatter[field[1]] = value;
    }
  }
  return { frontmatter, body };
}

function normalizeText(text) {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links -> anchor text
    .replace(/[*_`]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function wordCount(text) {
  return normalizeText(text).split(" ").filter(Boolean).length;
}

// Returns [{level, heading, body}] for every heading of level >= minLevel,
// with the body running until the next heading of level <= this one.
function extractSections(body, minLevel = 2, maxLevel = 6) {
  const lines = body.split(/\r?\n/);
  const sections = [];
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading && heading[1].length >= minLevel && heading[1].length <= maxLevel) {
      if (current) sections.push(current);
      current = { level: heading[1].length, heading: heading[2], bodyLines: [] };
      continue;
    }
    if (heading && heading[1].length < minLevel) {
      // A heading above minLevel ends the current section.
      if (current) {
        sections.push(current);
        current = null;
      }
      continue;
    }
    if (current) current.bodyLines.push(line);
  }
  if (current) sections.push(current);
  return sections.map((s) => ({ level: s.level, heading: s.heading, body: s.bodyLines.join("\n") }));
}

export function findIntraArticleDuplicates(parsed) {
  const sections = extractSections(parsed.body, 2).filter((s) => wordCount(s.body) >= MIN_INTRA_WORDS);
  const findings = [];
  for (let i = 0; i < sections.length; i += 1) {
    for (let j = i + 1; j < sections.length; j += 1) {
      const a = normalizeText(sections[i].body);
      const b = normalizeText(sections[j].body);
      if (a && a === b) {
        findings.push({
          a: { heading: sections[i].heading, level: sections[i].level },
          b: { heading: sections[j].heading, level: sections[j].level },
          words: wordCount(sections[i].body),
        });
      }
    }
  }
  return findings;
}

export function findCrossArticleDuplicates(articles) {
  const byBody = new Map();
  for (const { file, parsed } of articles) {
    for (const section of extractSections(parsed.body, 2, 2)) {
      if (NAV_BOILERPLATE_HEADINGS.has(section.heading.toLowerCase())) continue;
      const normalized = normalizeText(section.body);
      if (wordCount(section.body) < MIN_CROSS_WORDS) continue;
      if (!byBody.has(normalized)) byBody.set(normalized, []);
      byBody.get(normalized).push({ file, heading: section.heading });
    }
  }
  const findings = [];
  for (const [normalized, entries] of byBody) {
    const files = [...new Set(entries.map((e) => e.file))];
    if (files.length < 2) continue;
    findings.push({ section: entries[0].heading, files, words: wordCount(normalized) });
  }
  return findings.sort((a, b) => b.files.length - a.files.length);
}

const DEFINITION_VERBS =
  /\b(is|are|was|were|covers?|includes?|included|refers?|means|deals?|introduces?|entitled|comprises?|consists|teaches?|examines?|explores?|taught)\b/i;

export function flagHollowCoursePages(articles) {
  const findings = [];
  for (const { file, parsed } of articles) {
    const keyword = parsed.frontmatter.primaryKeyword || "";
    const codeMatch = keyword.match(/^([A-Z]{3}\d{3})\b/);
    if (!codeMatch) continue;
    const code = codeMatch[1];
    // Headings are labels, not definitions: a course code inside a heading
    // ("## GST302 is missing from your portal") must not count as substance.
    const bodyText = parsed.body
      .split(/\r?\n/)
      .filter((line) => !/^#{1,6}\s/.test(line))
      .join("\n");
    const occurrences = (bodyText.match(new RegExp(`\\b${code}\\b`, "g")) || []).length;
    const words = wordCount(bodyText);
    const sentences = bodyText.split(/(?<=[.?!])\s+/);
    const definitionSentences = sentences.filter(
      (sentence) => sentence.includes(code) && DEFINITION_VERBS.test(sentence),
    );
    const densityPer100 = words > 0 ? (occurrences / words) * 100 : 0;
    // Trigger rule: a course-code page is hollow when no body sentence defines
    // or describes the course. Keyword density is reported as context for
    // manual review but is not a trigger on its own — long-form summaries
    // naturally mention a code sparsely after defining it once.
    const reasons = [];
    if (definitionSentences.length === 0) reasons.push("no sentence defines or describes the course");
    if (reasons.length > 0) {
      findings.push({ file, primaryKeyword: keyword, code, occurrences, words, densityPer100: Number(densityPer100.toFixed(2)), reasons });
    }
  }
  return findings;
}

export async function scanDirectory(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith(".mdx")) files.push(join(dir, entry.name));
  }
  files.sort();
  const articles = [];
  for (const file of files) {
    articles.push({ file: file.split("/").pop(), path: file, parsed: parseArticle(await readFile(file, "utf8")) });
  }
  return articles;
}

function renderReport({ intra, cross, hollow }) {
  const lines = ["# Content QA report", ""];
  lines.push(`## Intra-article duplicate sections (${intra.length} findings)`, "");
  if (intra.length === 0) lines.push("None.", "");
  for (const f of intra) {
    lines.push(`- **${f.file}**: "${f.a.heading}" == "${f.b.heading}" (${f.words} words duplicated)`);
  }
  lines.push("", `## Cross-article duplicate ## sections (${cross.length} findings)`, "");
  if (cross.length === 0) lines.push("None.", "");
  for (const f of cross) {
    lines.push(`- **"${f.section}"** (${f.words} words) shared by: ${f.files.join(", ")}`);
  }
  lines.push("", `## Hollow course-page candidates (${hollow.length} findings)`, "");
  if (hollow.length === 0) lines.push("None.", "");
  for (const f of hollow) {
    lines.push(`- **${f.file}** (${f.primaryKeyword}, code ${f.code} appears ${f.occurrences}x in ${f.words} words): ${f.reasons.join("; ")}`);
  }
  lines.push("");
  return lines.join("\n");
}

async function main() {
  const args = process.argv.slice(2);
  const dirIndex = args.indexOf("--dir");
  const dir = dirIndex >= 0 ? args[dirIndex + 1] : "content/articles";
  const asJson = args.includes("--json");
  const articles = await scanDirectory(dir);
  const report = {
    articles: articles.length,
    intra: articles.flatMap(({ file, parsed }) =>
      findIntraArticleDuplicates(parsed).map((f) => ({ file, ...f })),
    ),
    cross: findCrossArticleDuplicates(articles),
    hollow: flagHollowCoursePages(articles),
  };
  if (asJson) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    const intraWithFiles = report.intra.map(({ file, ...rest }) => ({ file, ...rest }));
    process.stdout.write(
      renderReport({ intra: intraWithFiles, cross: report.cross, hollow: report.hollow }),
    );
  }
  const totalFindings = report.intra.length + report.cross.length + report.hollow.length;
  process.exitCode = totalFindings > 0 ? 1 : 0;
}

const invokedPath = process.argv[1] ? pathToFileURL(process.argv[1]).href : "";
if (invokedPath === import.meta.url) {
  main();
}