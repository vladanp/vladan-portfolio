import type { HomepageData } from "./homepage.ts";
import { site } from "./site.ts";

export function renderHomepageMarkdown(
  homepage: HomepageData,
  siteOrigin: URL,
): string {
  const canonicalURL = new URL("/", siteOrigin).href;
  const approachLines = homepage.approach.map(
    (item) => `### ${item.title}\n\n${item.summary}`,
  );
  const toolsetLines = homepage.toolsets.map(
    (toolset) => `* **${toolset.label}:** ${toolset.items}`,
  );
  const contactLines = [
    `* [Email](mailto:${site.email})`,
    ...site.socialLinks.map((link) => `* [${link.name}](${link.url})`),
  ];

  return [
    `# ${site.name}`,
    "",
    `${site.jobTitle} · ${site.location}`,
    "",
    homepage.heroStatement,
    "",
    `${homepage.currentRoleLabel}: [${site.currentEmployer}](${site.currentEmployerUrl})`,
    "",
    `## ${homepage.approachSectionTitle}`,
    "",
    `**${homepage.approachLede}**`,
    "",
    homepage.approachIntro,
    "",
    approachLines.join("\n\n"),
    "",
    `### ${homepage.aiLabel}: ${homepage.aiTitle}`,
    "",
    homepage.aiSummary,
    "",
    "### Toolsets",
    "",
    ...toolsetLines,
    "",
    `## ${homepage.contactSectionTitle}`,
    "",
    `**${homepage.aboutTitle}**`,
    "",
    homepage.aboutSummary,
    "",
    ...contactLines,
    "",
    `Canonical page: ${canonicalURL}`,
    "",
  ].join("\n");
}

export function renderLlmsTxt(homepage: HomepageData, siteOrigin: URL): string {
  const homeURL = new URL("/", siteOrigin).href;
  const markdownURL = new URL("/index.md", siteOrigin).href;
  const profileLinks = site.socialLinks.map(
    (link) => `* [${link.name}](${link.url}): Public profile`,
  );

  return [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${homepage.heroStatement} ${homepage.approachIntro}`,
    "",
    `Currently at [${site.currentEmployer}](${site.currentEmployerUrl}) in ${site.location}.`,
    "",
    "## Pages",
    "",
    `* [Portfolio](${homeURL}): Public profile, engineering approach, toolsets, and contact details`,
    `* [Portfolio Markdown](${markdownURL}): Plain Markdown version of the homepage`,
    "",
    "## Focus",
    "",
    ...site.knowsAbout.map((topic) => `* ${topic}`),
    "",
    "## Contact and profiles",
    "",
    `* [Email](mailto:${site.email}): Direct email contact`,
    ...profileLinks,
    "",
  ].join("\n");
}
