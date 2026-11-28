import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { chromium } from "@playwright/test";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(projectRoot, "scripts/social-image.html");
const outputPath = resolve(projectRoot, "assets/images/og-image.png");

function readTomlString(content: string, key: string): string {
  const match = content.match(new RegExp(`^${key}\\s*=\\s*"([^"]+)"`, "m"));
  if (!match) {
    throw new Error(`Missing required TOML key: ${key}`);
  }
  return match[1];
}

const [hugoConfig, paramsConfig] = await Promise.all([
  readFile(resolve(projectRoot, "config/_default/hugo.toml"), "utf8"),
  readFile(resolve(projectRoot, "config/_default/params.toml"), "utf8"),
]);

const siteHost = new URL(readTomlString(hugoConfig, "baseURL")).host;
const name = readTomlString(paramsConfig, "name");
const jobTitle = readTomlString(paramsConfig, "jobTitle");
const location = readTomlString(paramsConfig, "location");
const employerLogoPath = readTomlString(paramsConfig, "currentEmployerLogo");
const employerLogoSVG = await readFile(
  resolve(projectRoot, "assets", employerLogoPath),
  "utf8",
);

const browser = await chromium.launch();

try {
  const page = await browser.newPage({
    deviceScaleFactor: 1,
    viewport: { height: 630, width: 1200 },
  });
  await page.goto(pathToFileURL(sourcePath).href, { waitUntil: "load" });
  await page.evaluate(
    ({ host, logoSVG, personLocation, personName, personRole }) => {
      for (const [selector, value] of [
        [".context", personLocation],
        ["h1", personName],
        [".role", personRole],
        [".url", host],
      ]) {
        const element = document.querySelector(selector);
        if (element) element.textContent = value;
      }

      const logoImage = document.querySelector(".current img");
      if (logoImage) {
        const template = document.createElement("template");
        template.innerHTML = logoSVG.trim();
        const svg = template.content.firstElementChild;
        if (svg) logoImage.replaceWith(svg);
      }
    },
    {
      host: siteHost,
      logoSVG: employerLogoSVG,
      personLocation: location,
      personName: name,
      personRole: jobTitle,
    },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: outputPath, type: "png" });
} finally {
  await browser.close();
}
