import { expect, test } from "@playwright/test";

test.describe("generated site integrity", () => {
  test("publishes valid robots, sitemap, manifest, and AI agent endpoints", async ({
    request,
  }) => {
    const robotsResponse = await request.get("/robots.txt");
    expect(robotsResponse.status()).toBe(200);
    expect(await robotsResponse.text()).toBe(
      "User-agent: *\nAllow: /\n\nSitemap: http://127.0.0.1:4321/sitemap.xml\n",
    );

    const sitemapResponse = await request.get("/sitemap.xml");
    expect(sitemapResponse.status()).toBe(200);
    const sitemap = await sitemapResponse.text();
    expect(sitemap).toContain("<urlset");
    expect(sitemap).toContain("<loc>http://127.0.0.1:4321/</loc>");
    expect(sitemap.match(/<loc>/g)).toHaveLength(1);
    expect(sitemap.match(/<lastmod>/g)).toHaveLength(1);

    const manifestResponse = await request.get("/manifest.webmanifest");
    expect(manifestResponse.status()).toBe(200);
    expect(manifestResponse.headers()["content-type"]).toContain(
      "application/manifest+json",
    );
    const manifest = await manifestResponse.json();
    expect(manifest).toMatchObject({
      background_color: "#f5f1e8",
      description:
        "Portfolio of Vladan Petrovic, Senior Software Engineer at Rivian.",
      display: "standalone",
      id: "./",
      lang: "en-US",
      name: "Vladan Petrović | Senior Software Engineer",
      scope: "./",
      start_url: "./",
      theme_color: "#f5f1e8",
    });
    expect(manifest.icons).toHaveLength(3);
    expect(manifest.icons).toContainEqual(
      expect.objectContaining({
        purpose: "maskable",
        sizes: "512x512",
        src: "android-chrome-maskable-512x512.png",
      }),
    );
    await Promise.all(
      manifest.icons.map(async (icon: { src: string }) => {
        const iconURL = new URL(
          icon.src,
          "http://127.0.0.1:4321/manifest.webmanifest",
        );
        const iconResponse = await request.get(iconURL.href);
        expect(iconResponse.status()).toBe(200);
      }),
    );

    const llmsResponse = await request.get("/llms.txt");
    expect(llmsResponse.status()).toBe(200);
    const llmsText = await llmsResponse.text();
    expect(llmsText).toContain("# Vladan Petrović");
    expect(llmsText).toContain("http://127.0.0.1:4321/index.md");
    expect(llmsText).toContain("Rivian");
    expect(llmsText).toContain("mailto:hello@vladan.dev");

    const markdownResponse = await request.get("/index.md");
    expect(markdownResponse.status()).toBe(200);
    const markdownText = await markdownResponse.text();
    expect(markdownText).toContain("# Vladan Petrović");
    expect(markdownText).toContain("## Approach");
    expect(markdownText).toContain("## About and contact");
    expect(markdownText).toContain("Canonical page: http://127.0.0.1:4321/");

    expect((await request.get("/favicon.ico")).status()).toBe(200);
    expect((await request.get("/index.xml")).status()).toBe(404);
  });

  test("enforces a strict hash based Content Security Policy", async ({
    context,
  }) => {
    const paths = ["/", "/not-a-real-page"];
    const policies = await Promise.all(
      paths.map(async (path) => {
        const page = await context.newPage();
        await page.goto(path);
        const csp = await page
          .locator('meta[http-equiv="content-security-policy"]')
          .getAttribute("content");
        await page.close();
        return csp;
      }),
    );

    for (const csp of policies) {
      expect(csp).toBeTruthy();
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("form-action 'none'");
      expect(csp).toContain("sha256-");
      expect(csp).not.toContain("'unsafe-inline'");
      expect(csp).not.toContain("'unsafe-eval'");
    }
  });

  test("all local homepage resources resolve", async ({ page, request }) => {
    await page.goto("/");
    const references = await page.evaluate(() => {
      const values = new Set<string>();
      for (const image of document.querySelectorAll("img")) {
        if (image.src) values.add(image.src);
      }
      for (const link of document.querySelectorAll<HTMLLinkElement>(
        'link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"], link[rel="preload"], link[rel="alternate"]',
      )) {
        values.add(link.href);
      }
      return [...values].filter(
        (value) => new URL(value).origin === window.location.origin,
      );
    });

    expect(references.length).toBeGreaterThanOrEqual(8);
    await Promise.all(
      references.map(async (reference) => {
        const response = await request.get(reference);
        expect(response.status(), reference).toBeLessThan(400);
      }),
    );
  });

  test("fragment links point to elements that exist", async ({ context }) => {
    const paths = ["/", "/not-a-real-page"];
    const pages = await Promise.all(
      paths.map(async (path) => {
        const page = await context.newPage();
        await page.goto(path);
        return page;
      }),
    );
    const pageIds = await Promise.all(
      pages.map((page) =>
        page.evaluate(() =>
          [...document.querySelectorAll("[id]")].map((element) => element.id),
        ),
      ),
    );
    const idsByPath = new Map(
      paths.map((path, index) => [path, pageIds[index]] as const),
    );
    const links = (
      await Promise.all(
        pages.map((page) =>
          page
            .locator('a[href*="#"]')
            .evaluateAll((anchors: HTMLAnchorElement[]) =>
              anchors.map((anchor) => anchor.href),
            ),
        ),
      )
    ).flat();

    expect(links.length).toBeGreaterThanOrEqual(8);
    const brokenLinks = links.filter((link) => {
      const url = new URL(link);
      const ids = idsByPath.get(url.pathname) ?? [];
      return ids.filter((id) => id === url.hash.slice(1)).length !== 1;
    });
    expect(brokenLinks).toEqual([]);
  });

  test("renders text with the fingerprinted self hosted typeface", async ({
    page,
    request,
  }) => {
    await page.goto("/");

    const preloadedFont = await page
      .locator('link[rel="preload"][as="font"]')
      .getAttribute("href");
    expect(preloadedFont).toMatch(/^\/_astro\/fonts\/.+\.woff2$/);

    const loadedFamilies = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts]
        .filter((font) => font.status === "loaded")
        .map((font) => font.family.replaceAll('"', "").toLowerCase());
    });
    expect(
      loadedFamilies.some((family) => family.startsWith("schibsted grotesk")),
    ).toBe(true);
    expect(
      await page
        .locator("h1")
        .evaluate((element) => getComputedStyle(element).fontFamily),
    ).toMatch(/^"?Schibsted Grotesk/i);
    expect((await request.get("/fonts/OFL.txt")).status()).toBe(200);
  });

  test("homepage loads without browser or network errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("requestfailed", (request) =>
      errors.push(`${request.method()} ${request.url()}`),
    );

    await page.goto("/");
    expect(errors).toEqual([]);
  });

  test("resolves distinct light and dark color schemes", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const lightBackground = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );

    await page.emulateMedia({ colorScheme: "dark" });
    const darkBackground = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );

    expect(lightBackground).not.toBe(darkBackground);
  });

  test("uses the compact mobile layout without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");

    const columnCount = await page
      .locator(".hero__inner")
      .evaluate(
        (element) =>
          getComputedStyle(element).gridTemplateColumns.split(" ").length,
      );
    expect(columnCount).toBe(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);

    const toolsetLabel = await page
      .locator(".toolsets dt")
      .first()
      .boundingBox();
    const toolsetValue = await page
      .locator(".toolsets dd")
      .first()
      .boundingBox();
    expect(toolsetValue!.x).toBeCloseTo(toolsetLabel!.x, 0);

    const approachPaddings = await page
      .locator(".approach-item")
      .evaluateAll((items) =>
        items.map((item) => {
          const style = getComputedStyle(item);
          return {
            left: style.paddingLeft,
            right: style.paddingRight,
          };
        }),
      );
    expect(approachPaddings).toEqual(
      approachPaddings.map(() => ({ left: "0px", right: "0px" })),
    );
  });

  test("renders readable dark mode print styles without inverted logos", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark", media: "print" });
    await page.goto("/");

    const styles = await page.evaluate(() => {
      const bodyStyle = getComputedStyle(document.body);
      const logo = document.querySelector(".current-role__logo svg")!;
      const logoStyle = getComputedStyle(logo);
      const navStyle = getComputedStyle(document.querySelector(".site-nav")!);
      return {
        bodyBackground: bodyStyle.backgroundColor,
        bodyColor: bodyStyle.color,
        logoColor: logoStyle.color,
        logoFilter: logoStyle.filter,
        navDisplay: navStyle.display,
      };
    });

    expect(styles).toEqual({
      bodyBackground: "rgb(255, 255, 255)",
      bodyColor: "rgb(0, 0, 0)",
      logoColor: "rgb(0, 0, 0)",
      logoFilter: "none",
      navDisplay: "none",
    });
  });

  test("provides a working keyboard skip link", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName === "webkit",
      "WebKit does not move focus on synthetic Tab keypresses",
    );

    await page.goto("/");

    await page.keyboard.press("Tab");
    await expect(page.locator(".skip-link")).toBeFocused();
    await expect(page.locator(".skip-link")).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });

  test("removes optional motion when reduced motion is requested", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      ),
    ).toBe("auto");
    expect(
      await page
        .locator(".site-nav a")
        .first()
        .evaluate((element) => getComputedStyle(element).transitionDuration),
    ).toBe("0s");
  });
});
