import { type ChildProcess, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm } from "node:fs/promises";
import path, { dirname } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

import { chromium } from "@playwright/test";

const localURL = "http://127.0.0.1:4173/";
const requestedURL = process.argv[2];
const targetURL = new URL(requestedURL ?? localURL);
const projectRoot = path.resolve(dirname(fileURLToPath(import.meta.url)), "..");
const reportDirectory = path.join(projectRoot, ".lighthouseci");
const previewOutDir = path.join(projectRoot, ".astro-lighthouse-dist");
// Node runs CLIs directly because spawning "pnpm" without a shell fails on Windows.
const astroCLI = path.join(projectRoot, "node_modules/astro/bin/astro.mjs");
const lighthouseCLI = path.join(
  projectRoot,
  "node_modules/lighthouse/cli/index.js",
);
const runCount = Number(
  process.env.LIGHTHOUSE_RUNS ?? (requestedURL ? "3" : "1"),
);
const chromeFlags = [
  "--headless=new",
  ...(process.env.CI ? ["--no-sandbox"] : []),
].join(" ");
const categories = [
  "performance",
  "accessibility",
  "best-practices",
  "seo",
] as const;

type Category = (typeof categories)[number];

const thresholds: Record<Category, number> = {
  accessibility: 1,
  "best-practices": 1,
  performance: 1,
  seo: 1,
};

if (!["http:", "https:"].includes(targetURL.protocol)) {
  throw new Error("The Lighthouse target must use HTTP or HTTPS.");
}

if (targetURL.username || targetURL.password) {
  throw new Error("The Lighthouse target must not contain credentials.");
}

if (!Number.isInteger(runCount) || runCount < 1 || runCount > 5) {
  throw new Error("LIGHTHOUSE_RUNS must be an integer between 1 and 5.");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readCategoryScore(report: unknown, category: Category): number | null {
  if (!isRecord(report) || !isRecord(report.categories)) return null;
  const entry = report.categories[category];
  if (!isRecord(entry) || typeof entry.score !== "number") return null;
  return entry.score;
}

function runNodeCLI(
  cliPath: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  label: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [cliPath, ...args], {
      cwd: projectRoot,
      env,
      stdio: "inherit",
    });
    child.once("error", reject);
    child.once("exit", (code, signal) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(
        new Error(
          `${label} exited with ${signal ? `signal ${signal}` : `code ${code}`}`,
        ),
      );
    });
  });
}

async function waitForServer(
  url: string,
  server: ChildProcess,
  deadline = Date.now() + 30_000,
): Promise<void> {
  if (server.exitCode !== null || server.signalCode !== null) {
    throw new Error("Astro preview exited before startup.");
  }

  try {
    const response = await fetch(url, { cache: "no-store" });
    if (response.ok) return;
  } catch {
    // The server may still be starting.
  }

  if (Date.now() >= deadline) {
    throw new Error(
      `Astro preview did not become ready at ${url} within 30 seconds.`,
    );
  }

  await delay(250);
  return waitForServer(url, server, deadline);
}

function playwrightChromePath(): string | undefined {
  const executablePath = chromium.executablePath();
  return existsSync(executablePath) ? executablePath : undefined;
}

function median(values: number[]): number {
  const sorted = values.toSorted((left, right) => left - right);
  // With an even count, the lower middle score keeps one weak run visible.
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

async function collectAuditScores(
  chromePath: string | undefined,
  scores: Record<Category, number[]>,
  runNumber = 1,
): Promise<void> {
  if (runNumber > runCount) return;

  const reportPath = path.join(reportDirectory, `lighthouse-${runNumber}.json`);
  const environment = chromePath
    ? { ...process.env, CHROME_PATH: chromePath }
    : process.env;

  await runNodeCLI(
    lighthouseCLI,
    [
      targetURL.href,
      "--quiet",
      "--locale=en-US",
      `--chrome-flags=${chromeFlags}`,
      "--only-categories=performance,accessibility,best-practices,seo",
      "--output=json",
      `--output-path=${reportPath}`,
    ],
    environment,
    "Lighthouse",
  );

  const report: unknown = JSON.parse(await readFile(reportPath, "utf8"));
  for (const category of categories) {
    const score = readCategoryScore(report, category);
    if (score === null) {
      throw new Error(
        `Lighthouse returned an invalid score for ${category} on run ${runNumber}.`,
      );
    }
    scores[category].push(score);
  }

  return collectAuditScores(chromePath, scores, runNumber + 1);
}

async function main(): Promise<void> {
  let server: ChildProcess | undefined;

  const stopServer = () => {
    server?.kill();
  };
  const handleSignal = (signal: NodeJS.Signals) => {
    stopServer();
    process.exit(signal === "SIGINT" ? 130 : 143);
  };

  process.on("SIGINT", handleSignal);
  process.on("SIGTERM", handleSignal);

  try {
    await rm(reportDirectory, { force: true, recursive: true });
    await mkdir(reportDirectory, { recursive: true });

    if (!requestedURL) {
      const previewEnv: NodeJS.ProcessEnv = {
        ...process.env,
        ASTRO_OUT_DIR: previewOutDir,
        SITE_URL: localURL,
      };
      await runNodeCLI(astroCLI, ["build"], previewEnv, "Astro build");
      server = spawn(
        process.execPath,
        [astroCLI, "preview", "--host", "127.0.0.1", "--port", "4173"],
        {
          cwd: projectRoot,
          env: previewEnv,
          stdio: "inherit",
        },
      );
      await delay(100);
      await waitForServer(localURL, server);
    }

    const chromePath = process.env.CHROME_PATH ?? playwrightChromePath();
    const scores: Record<Category, number[]> = {
      accessibility: [],
      "best-practices": [],
      performance: [],
      seo: [],
    };

    await collectAuditScores(chromePath, scores);

    const failures: string[] = [];
    for (const category of categories) {
      const threshold = thresholds[category];
      const score = median(scores[category]);
      console.log(
        `${category}: ${Math.round(score * 100)} (minimum ${threshold * 100})`,
      );
      if (score < threshold) failures.push(`${category}: ${score}`);
    }

    if (failures.length > 0) {
      throw new Error(`Lighthouse thresholds failed: ${failures.join(", ")}`);
    }
  } finally {
    process.off("SIGINT", handleSignal);
    process.off("SIGTERM", handleSignal);
    stopServer();
    if (!requestedURL) {
      await rm(previewOutDir, { force: true, recursive: true });
    }
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
