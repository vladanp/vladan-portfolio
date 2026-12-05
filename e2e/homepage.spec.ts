import { expect, test } from "@playwright/test";

test.describe("homepage", () => {
  test("presents the profile cleanly without header chrome or JavaScript", async ({
    page,
  }) => {
    const response = await page.goto("/");

    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(
      "Vladan Petrovic | Senior Software Engineer",
    );
    await expect(page.locator("header")).toHaveCount(0);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Vladan Petrović");
    await expect(page.locator(".profile__eyebrow")).toContainText(
      "Senior Software Engineer",
    );
    await expect(page.locator(".profile__eyebrow")).toContainText(
      "Belgrade, Serbia",
    );
    await expect(page.locator(".profile__employer")).toContainText(
      "Currently at",
    );
    await expect(page.locator(".profile__employer")).toContainText("Rivian");

    const rivianLink = page.getByRole("link", {
      name: "Rivian company website, opens in a new tab",
    });
    await expect(rivianLink).toHaveAttribute("href", "https://rivian.com/");
    await expect(rivianLink).toHaveAttribute("target", "_blank");
    await expect(rivianLink).toHaveAttribute("rel", "external noopener");

    await expect(page.locator(".stack-list__item")).toHaveText([
      "TypeScript",
      "React",
      "Next.js",
      "React Router",
      "Vite",
      "Node.js",
      "Turborepo",
      "Docker",
      "AWS",
    ]);

    const runtimeScripts = page.locator(
      'script:not([type="application/ld+json"])',
    );
    await expect(runtimeScripts).toHaveCount(0);

    await expect(page.locator(".site-footer__endpoints")).toHaveAttribute(
      "data-nosnippet",
      "",
    );
    await expect(
      page.locator(".site-footer__endpoints a", { hasText: "index.md" }),
    ).toHaveAttribute("href", "/index.md");
    await expect(
      page.locator(".site-footer__endpoints a", { hasText: "llms.txt" }),
    ).toHaveAttribute("href", "/llms.txt");
  });

  test("does not publish or link a CV", async ({ page, request }) => {
    await page.goto("/");

    await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
    await expect(page.getByRole("link", { name: /\bCV\b/ })).toHaveCount(0);
    expect((await request.get("/vladan-petrovic-cv.pdf")).status()).toBe(404);
  });

  test("uses named text links for contact and professional profiles", async ({
    page,
  }) => {
    await page.goto("/");

    const emailLink = page.locator('a[href="mailto:hello@vladan.dev"]');
    await expect(emailLink).toContainText("Email");
    await expect(emailLink).toContainText("hello@vladan.dev");
    await expect(emailLink).not.toHaveAttribute("target");

    const profileLinks = page.locator(".contact-links a[rel~='me']");
    await expect(profileLinks).toHaveCount(2);
    await expect(profileLinks).toContainText(["LinkedIn", "GitHub"]);
    expect(
      await profileLinks.evaluateAll((links) =>
        links.map((link) => ({
          href: link.getAttribute("href"),
          target: link.getAttribute("target"),
        })),
      ),
    ).toEqual([
      {
        href: "https://www.linkedin.com/in/vladanpet",
        target: "_blank",
      },
      { href: "https://github.com/vladanp", target: "_blank" },
    ]);
  });

  test("inlines the employer wordmark SVG with intrinsic dimensions", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator("main img")).toHaveCount(0);
    const logoWrapper = page.locator(".employer-wordmark__logo");
    await expect(logoWrapper).toHaveAttribute("aria-hidden", "true");
    const logoSVG = logoWrapper.locator("svg");
    await expect(logoSVG).toHaveCount(1);
    await expect(logoSVG).toHaveAttribute("width", "409");
    await expect(logoSVG).toHaveAttribute("height", "56");
    await expect(logoSVG).toHaveAttribute("fill", "currentColor");
  });

  test("has consistent search, social, and professional metadata", async ({
    page,
    request,
  }) => {
    await page.goto("/");

    const description = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    expect(description).toContain("Senior Software Engineer");
    expect(description).toContain("Rivian");
    expect(description).toContain("Vladan Petrovic");
    expect(description).toContain("TypeScript");
    expect(description).toContain("AI coding agents");
    expect(description).toBe(description?.trim());
    await expect(page.locator('meta[name="author"]')).toHaveAttribute(
      "content",
      "Vladan Petrovic",
    );
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
      "content",
      "strict-origin-when-cross-origin",
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "index, follow, max-image-preview:large, max-snippet:-1",
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "profile",
    );
    await expect(
      page.locator('meta[property="profile:first_name"]'),
    ).toHaveAttribute("content", "Vladan");
    await expect(
      page.locator('meta[property="profile:last_name"]'),
    ).toHaveAttribute("content", "Petrović");
    await expect(
      page.locator('meta[property="profile:username"]'),
    ).toHaveAttribute("content", "vladanp");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "http://127.0.0.1:4321/",
    );
    await expect(
      page.locator('link[rel="alternate"][type="text/markdown"]'),
    ).toHaveAttribute("href", "/index.md");

    await Promise.all(
      [
        'meta[property="og:description"]',
        'meta[name="twitter:description"]',
      ].map((selector) =>
        expect(page.locator(selector)).toHaveAttribute("content", description!),
      ),
    );

    const imageAlt = await page
      .locator('meta[property="og:image:alt"]')
      .getAttribute("content");
    expect(imageAlt).toBe(
      "Vladan Petrović, Senior Software Engineer, currently at Rivian",
    );
    await expect(
      page.locator('meta[property="og:image:type"]'),
    ).toHaveAttribute("content", "image/png");
    await expect(
      page.locator('meta[property="og:image:width"]'),
    ).toHaveAttribute("content", "1200");
    await expect(
      page.locator('meta[property="og:image:height"]'),
    ).toHaveAttribute("content", "630");
    await expect(
      page.locator('meta[name="twitter:image:alt"]'),
    ).toHaveAttribute("content", imageAlt!);
    const socialImageURL = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect((await request.get(socialImageURL!)).status()).toBe(200);

    const rawStructuredData = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    const structuredData = JSON.parse(rawStructuredData!);
    expect(structuredData).toMatchObject({
      "@context": "https://schema.org",
      "@graph": expect.arrayContaining([
        {
          "@id": "http://127.0.0.1:4321/#website",
          "@type": "WebSite",
          alternateName: ["Vladan Petrovic", "vladan.dev"],
          inLanguage: "en-US",
          name: "Vladan Petrović",
          publisher: {
            "@id": "http://127.0.0.1:4321/#person",
          },
          url: "http://127.0.0.1:4321/",
        },
      ]),
    });

    const profilePage = structuredData["@graph"].find(
      (item: { "@type": string }) => item["@type"] === "ProfilePage",
    );
    expect(profilePage).toMatchObject({
      "@id": "http://127.0.0.1:4321/#profilepage",
      "@type": "ProfilePage",
      dateCreated: "2024-08-19T11:56:48+02:00",
      primaryImageOfPage: {
        "@type": "ImageObject",
        caption: imageAlt,
        height: 630,
        url: socialImageURL,
        width: 1200,
      },
      mainEntity: {
        "@id": "http://127.0.0.1:4321/#person",
        "@type": "Person",
        alternateName: "Vladan Petrovic",
        description,
        familyName: "Petrović",
        givenName: "Vladan",
        homeLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressCountry: "RS",
            addressLocality: "Belgrade",
          },
          name: "Belgrade, Serbia",
        },
        identifier: "vladanp",
        image: socialImageURL,
        jobTitle: "Senior Software Engineer",
        knowsAbout: [
          "TypeScript",
          "JavaScript",
          "React",
          "Next.js",
          "React Router",
          "Vite",
          "Node.js",
          "Turborepo",
          "Docker",
          "AWS",
          "Software architecture",
          "Continuous integration",
          "Developer experience",
          "AI coding agents",
          "Cloud automations",
        ],
        name: "Vladan Petrović",
        sameAs: [
          "https://www.linkedin.com/in/vladanpet",
          "https://github.com/vladanp",
        ],
        url: "http://127.0.0.1:4321/",
        worksFor: {
          "@type": "Organization",
          name: "Rivian",
          url: "https://rivian.com/",
        },
      },
      description,
      inLanguage: "en-US",
      isPartOf: {
        "@id": "http://127.0.0.1:4321/#website",
      },
      name: await page.title(),
      url: "http://127.0.0.1:4321/",
    });
    expect(Date.parse(profilePage.dateModified)).not.toBeNaN();
    expect(Date.parse(profilePage.dateModified)).toBeGreaterThanOrEqual(
      Date.parse(profilePage.dateCreated),
    );
  });

  test("keeps the public positioning concise and current", async ({ page }) => {
    await page.goto("/");

    const visibleText = await page.locator("body").innerText();
    expect(visibleText).not.toMatch(/\b(?:19|20)\d{2}\b/);

    const copy = [
      visibleText,
      await page.title(),
      await page.locator('meta[name="description"]').getAttribute("content"),
      await page
        .locator('meta[property="og:image:alt"]')
        .getAttribute("content"),
    ].join("\n");
    expect(copy).not.toMatch(/[\u2012-\u2015\u2212]|[\p{L}\d]-\p{L}/u);
  });
});
