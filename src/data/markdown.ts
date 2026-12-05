import type { HomepageData } from "./homepage.ts";
import { site } from "./site.ts";

export function renderHomepageMarkdown(
  homepage: HomepageData,
  siteOrigin: URL,
): string {
  const canonicalURL = new URL("/", siteOrigin).href;
  const contactLines = [
    `* [Email](mailto:${site.email})`,
    ...site.socialLinks.map((link) => `* [${link.name}](${link.url})`),
  ];

  return [
    `# ${site.name}`,
    "",
    `${site.jobTitle} · ${site.location}`,
    "",
    `${homepage.currentRoleLabel}: [${site.currentEmployer}](${site.currentEmployerUrl})`,
    "",
    homepage.intro,
    "",
    homepage.aiFocus,
    "",
    "## Stack",
    "",
    homepage.stack.join(" · "),
    "",
    "## Contact",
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
    `${homepage.intro} ${homepage.aiFocus}`,
    "",
    `Currently at [${site.currentEmployer}](${site.currentEmployerUrl}) in ${site.location}.`,
    "",
    "## Pages",
    "",
    `* [Portfolio](${homeURL}): Public profile, focus, stack, and contact details`,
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
