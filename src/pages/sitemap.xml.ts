import type { APIRoute } from "astro";

import { getLastModifiedISO } from "../data/git";
import { getHomepageData } from "../data/homepage";
import { site } from "../data/site";

export const GET: APIRoute = async ({ site: configuredSite }) => {
  const origin = configuredSite ?? new URL(site.baseURL);
  const homeURL = new URL("/", origin).href;
  const homepage = await getHomepageData();
  const lastmod = getLastModifiedISO(homepage.date);

  const xml = [
    '<?xml version="1.0" encoding="utf-8" standalone="yes"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    "  <url>",
    `    <loc>${homeURL}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    "  </url>",
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
