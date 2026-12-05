# Vladan Petrovic Portfolio

[![CI and Deployment](https://github.com/vladanp/vladan-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/vladanp/vladan-portfolio/actions/workflows/ci.yml)
[![Production Audit](https://github.com/vladanp/vladan-portfolio/actions/workflows/audit.yml/badge.svg)](https://github.com/vladanp/vladan-portfolio/actions/workflows/audit.yml)

Source for [vladan.dev](https://vladan.dev/), the portfolio of Vladan
Petrovic, a Senior Software Engineer. It is a lightweight Astro 7 static site
with minimal progressive enhancement JavaScript, inlined Lightning CSS, built in
hash based Content Security Policy, and no external runtime dependencies.

## Technology

The site is built with Astro 7 using its Rust compiler, Vite 8, Lightning CSS,
and the built in Fonts and CSP APIs. Node.js tooling handles committed asset
generation and repository validation. Playwright, Axe, and Lighthouse cover
browser behavior, accessibility, and performance; Oxfmt, Oxlint, and
`astro check` provide formatting, linting, and TypeScript type checking.

The supported toolchain is defined in `.mise.toml`, `package.json`, and the
pnpm lockfile. With [mise](https://mise.jdx.dev/) installed:

```bash
mise trust
mise install
pnpm install
pnpm exec playwright install chromium webkit
```

## Local development

```bash
pnpm dev
```

The site is available at <http://127.0.0.1:4321/>. Run `pnpm preview` after
`pnpm build` to serve the production build locally at the same address.

## Build and validation

```bash
pnpm build               # static production build in dist/
pnpm typecheck           # Astro template and TypeScript diagnostics
pnpm html:validate       # validate generated HTML in dist/
pnpm test                # Chromium and WebKit desktop and mobile, integrity, and Axe tests
pnpm lighthouse          # local Lighthouse audit against a production preview server
pnpm format:check        # formatting validation
pnpm lint                # lint and type check JavaScript and TypeScript
pnpm commitlint --last   # validate the latest commit message
pnpm check               # format, lint, typecheck, build, HTML validation, browser tests, and Lighthouse
pnpm site-icons:build    # regenerate browser, touch, and install icons
pnpm social-image:build  # regenerate the social preview image
```

`pnpm lighthouse:production` audits the deployed site and requires network
access. Git hooks run formatting, linting, Astro type checking, and
Conventional Commit checks. Install them by running `pnpm install` or
`pnpm prepare`.

## Repository structure

- `src/data/`: typed public profile settings, Git modification lookup, shared
  Schema.org structured data builder, build time syntax tokenizers, and
  Markdown generators for `/index.md` and `/llms.txt`
- `src/content/` and `src/content.config.ts`: Zod validated homepage Markdown
  content
- `src/layouts/` and `src/components/`: Astro layout, editorial sections, and
  Human and Agent mode views
- `src/pages/`: homepage, `404.html`, `manifest.webmanifest`, `robots.txt`,
  `sitemap.xml`, `llms.txt`, and `index.md` static routes
- `src/styles/`: layered modern CSS (`@layer`, `:has()`, `light-dark()`,
  `oklch()`, native nesting) compiled and inlined with Lightning CSS
- `src/assets/`: fingerprinted images, brand SVGs, and self hosted variable
  font managed by Astro
- `public/`: `favicon.ico`, install icons, and font license copied unchanged
- `e2e/`: Playwright and Axe validation of generated pages and endpoints
- `scripts/`: Lighthouse validation and source templates for generated assets
- `.github/`: validation, deployment, production auditing, shared setup action,
  and workflow security checks

Public identity, contact details, current role data, and external links live in
`src/data/site.ts`. Homepage copy lives in `src/content/homepage.md`. The
editable site icon and social image sources are in `scripts/`; their generated
files are committed so production builds stay static and do not require a
browser. The web manifest, `/llms.txt`, `/index.md`, structured data, and the
social image generator all read identity details directly from
`src/data/site.ts`. When professional details change, update `src/data/site.ts`
and `src/content/homepage.md`, then regenerate the affected assets.

## Typeface

The site and social image use
[Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), stored in
`src/assets/fonts/` under the SIL Open Font License in `public/fonts/OFL.txt`.
The file is the variable font from Google Fonts, limited to weights 400 to 700,
the Latin 1 range, Serbian Latin letters, common punctuation, and arrows with
[fontTools](https://github.com/fonttools/fonttools) (`pip install fonttools
brotli`):

```bash
fonttools varLib.instancer "SchibstedGrotesk[wght].ttf" wght=400:700 \
  -o schibsted-grotesk.ttf
pyftsubset schibsted-grotesk.ttf --flavor=woff2 \
  --output-file=src/assets/fonts/schibsted-grotesk.woff2 \
  --layout-features=calt,ccmp,kern,liga,locl,mark,mkmk \
  --unicodes="U+0000-00FF,U+0106-0107,U+010C-010D,U+0110-0111,U+0131,U+0152-0153,U+0160-0161,U+017D-017E,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+FEFF,U+FFFD"
```

Astro's local Fonts API fingerprints the WOFF2 asset, emits the preload link,
and generates metric matched fallback font declarations automatically to limit
layout shift while it loads.

## CI and deployment

Pull requests to `main` run formatting, linting with type checking, Astro
diagnostics, a static production build, generated HTML validation, parallel
Playwright and Axe tests across Chromium and WebKit, endpoint and resource
integrity checks, and perfect Lighthouse thresholds across performance,
accessibility, best practices, and SEO. Pushes to `main` run the same
validation, then deploy the production build made in that run with GitHub's
Pages actions, so the deploy job never gets write access to the repository.
GitHub Pages must use GitHub Actions as its source; the custom domain is set in
the repository's Pages settings. Browser tests and the local Lighthouse audit
run against Astro's production preview server; the deployed files are audited
once they are live. Workflow and composite action files are also audited with
zizmor on change and on a weekly schedule, which checks that every pinned
action SHA matches its version comment.

After deployment, a separate workflow waits until the matching commit revision
is live at `vladan.dev` and runs a production Lighthouse audit with three
samples. The deployment job also records the source commit and public URL in
GitHub's `github-pages` environment.

Every pull request commit and title must follow Conventional Commits. CI also
validates commits pushed directly to `main` before allowing deployment. After a
production revision passes the live audit, Semantic Release analyzes the
commits since the previous version and creates a `vX.Y.Z` tag and GitHub
Release. Breaking changes create major versions, `feat` creates minor versions,
and `fix` or `perf` creates patch versions. Repository documentation, tests,
tooling, and CI changes remain visible in Git and deployment history but do not
create a release by themselves. This repository does not publish an npm package,
and release automation does not commit generated version files.

GitHub Releases provide durable version notes. GitHub deployment history, the
workflow run, and the live `build-revision` metadata remain the source of truth
for the exact commit currently shipped. Dependencies and SHA pinned GitHub
Actions are updated by hand. pnpm only installs versions published at least
seven days earlier and refuses versions published with weaker provenance than
earlier releases. CI reads its Node.js version from `.mise.toml`.

## License

Licensed under the [MIT License](./LICENSE).
