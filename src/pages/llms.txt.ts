import type { APIRoute } from "astro";

import { getHomepageData } from "../data/homepage";
import { renderLlmsTxt } from "../data/markdown";
import { site } from "../data/site";

export const GET: APIRoute = async ({ site: configuredSite }) => {
  const origin = configuredSite ?? new URL(site.baseURL);
  const homepage = await getHomepageData();

  return new Response(renderLlmsTxt(homepage, origin), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
