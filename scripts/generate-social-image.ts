import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { chromium } from "@playwright/test";

import { site } from "../src/data/site.ts";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(projectRoot, "scripts/social-image.html");
const outputPath = resolve(projectRoot, "src/assets/images/og-image.png");

const siteHost = new URL(site.baseURL).host;
const employerLogoSVG = await readFile(
  resolve(projectRoot, site.currentEmployerLogoPath),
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
      personLocation: site.location,
      personName: site.name,
      personRole: site.jobTitle,
    },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: outputPath, type: "png" });
} finally {
  await browser.close();
}
