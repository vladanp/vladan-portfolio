import type { APIRoute } from "astro";

import { site } from "../data/site";

export const GET: APIRoute = () => {
  const manifest = {
    name: `${site.name} | ${site.jobTitle}`,
    short_name: site.name,
    description: site.manifestDescription,
    lang: site.locale,
    id: "./",
    scope: "./",
    icons: [
      {
        src: "android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "android-chrome-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    theme_color: site.themeColorLight,
    background_color: site.themeColorLight,
    display: "standalone",
    start_url: "./",
  };

  return new Response(`${JSON.stringify(manifest, null, 2)}\n`, {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
    },
  });
};
