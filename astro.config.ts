import { defineConfig, fontProviders } from "astro/config";

const site = process.env.SITE_URL ?? "https://vladan.dev/";
const outDir = process.env.ASTRO_OUT_DIR ?? "./dist";

export default defineConfig({
  site,
  outDir,
  output: "static",
  build: {
    inlineStylesheets: "always",
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Schibsted Grotesk",
      cssVariable: "--font-schibsted-grotesk",
      fallbacks: [
        "ui-sans-serif",
        "-apple-system",
        "BlinkMacSystemFont",
        "Segoe UI",
        "sans-serif",
      ],
      options: {
        variants: [
          {
            display: "swap",
            src: ["./src/assets/fonts/schibsted-grotesk.woff2"],
            style: "normal",
            weight: "400 700",
          },
        ],
      },
    },
  ],
  markdown: {
    syntaxHighlight: false,
  },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "base-uri 'self'",
        "font-src 'self'",
        "form-action 'none'",
        "img-src 'self'",
        "object-src 'none'",
      ],
    },
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
      cssMinify: "lightningcss",
    },
    css: {
      lightningcss: {
        targets: {
          chrome: 123 << 16,
          firefox: 120 << 16,
          safari: (17 << 16) | (5 << 8),
        },
      },
      transformer: "lightningcss",
    },
  },
});
