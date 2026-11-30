import type { APIRoute } from "astro";

import { site } from "../data/site";

export const GET: APIRoute = ({ site: configuredSite }) => {
  const origin = configuredSite ?? new URL(site.baseURL);
  const sitemapURL = new URL("/sitemap.xml", origin).href;
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemapURL}\n`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
