import { execFileSync } from "node:child_process";

const trackedPaths = ["src/content/homepage.md", "src/data/site.ts"];

export function getLastModifiedISO(fallbackISO: string): string {
  try {
    const output = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", ...trackedPaths],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      },
    ).trim();

    if (output && !Number.isNaN(Date.parse(output))) {
      return output;
    }
  } catch {
    // Fall back when Git history is unavailable in shallow or archived builds.
  }

  return fallbackISO;
}
