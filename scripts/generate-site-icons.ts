import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { chromium } from "@playwright/test";

type IconMode = "transparent" | "opaque" | "maskable";

interface IconSpec {
  mode: IconMode;
  relativePath: string;
  size: number;
}

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(projectRoot, "scripts/site-icon.html");
const outputs: readonly IconSpec[] = [
  {
    mode: "transparent",
    relativePath: "src/assets/images/favicon-16x16.png",
    size: 16,
  },
  {
    mode: "transparent",
    relativePath: "src/assets/images/favicon-32x32.png",
    size: 32,
  },
  {
    mode: "opaque",
    relativePath: "src/assets/images/apple-touch-icon.png",
    size: 180,
  },
  {
    mode: "opaque",
    relativePath: "public/android-chrome-192x192.png",
    size: 192,
  },
  {
    mode: "opaque",
    relativePath: "public/android-chrome-512x512.png",
    size: 512,
  },
  {
    mode: "maskable",
    relativePath: "public/android-chrome-maskable-512x512.png",
    size: 512,
  },
];

// Wrap a 32x32 PNG payload in a minimal single entry ICO container.
function buildIcoFromPng(png: Buffer, size: number): Buffer {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(size >= 256 ? 0 : size, 6);
  header.writeUInt8(size >= 256 ? 0 : size, 7);
  header.writeUInt8(0, 8);
  header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18);
  return Buffer.concat([header, png]);
}

const browser = await chromium.launch();

try {
  const results = await Promise.allSettled(
    outputs.map(async ({ mode, relativePath, size }) => {
      const page = await browser.newPage({
        deviceScaleFactor: 1,
        viewport: { height: size, width: size },
      });

      try {
        await page.goto(pathToFileURL(sourcePath).href, { waitUntil: "load" });
        if (mode !== "transparent") {
          await page.evaluate((bodyClass) => {
            document.body.className = bodyClass;
          }, mode);
        }
        await page.screenshot({
          omitBackground: mode === "transparent",
          path: resolve(projectRoot, relativePath),
          type: "png",
        });
      } finally {
        await page.close();
      }
    }),
  );

  const failure = results.find((result) => result.status === "rejected");
  if (failure) throw failure.reason;

  const favicon32 = await readFile(
    resolve(projectRoot, "src/assets/images/favicon-32x32.png"),
  );
  await writeFile(
    resolve(projectRoot, "public/favicon.ico"),
    buildIcoFromPng(favicon32, 32),
  );
} finally {
  await browser.close();
}
