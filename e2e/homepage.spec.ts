import { expect, test } from "@playwright/test";

test.describe("homepage", () => {
  test("presents the current role clearly", async ({ page }) => {
    const response = await page.goto("/");

    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(
      "Vladan Petrovic | Senior Software Engineer",
    );
    await expect(page.locator(".site-header")).toHaveCount(1);
    await expect(page.locator(".site-header__identity")).toHaveText(
      "Vladan Petrović",
    );
    await expect(
      page.getByRole("link", { name: "Vladan Petrović", exact: true }),
    ).toHaveAttribute("aria-current", "page");
    // The header shows the mark, so the hero is the only visible name.
    await expect(page.locator(".site-header__mark")).toBeVisible();
    expect(
      (await page.locator(".site-header__name").boundingBox())!.width,
    ).toBeLessThanOrEqual(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("Vladan Petrović");
    await expect(page.locator(".hero__role")).toHaveText(
      "Senior Software Engineer",
    );
    await expect(page.locator(".current-role")).toContainText("Currently at");
    await expect(page.locator(".current-role")).toContainText("Rivian");

    const navLinks = page.locator(".site-nav a");
    await expect(navLinks).toHaveText([
      "Approach",
      "Contact",
      "LinkedIn",
      "GitHub",
    ]);

    await expect(page.locator("main section")).toHaveCount(3);

    const rivianLink = page.getByRole("link", {
      name: "Rivian company website, opens in a new tab",
    });
    await expect(rivianLink).toHaveAttribute("href", "https://rivian.com/");
    await expect(rivianLink).toHaveAttribute("target", "_blank");
    await expect(rivianLink).toHaveAttribute("rel", "external noopener");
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
    await expect(emailLink).toHaveText(/Email/);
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
    const logoWrapper = page.locator(".current-role__logo");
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
    expect(description).toContain("software architecture");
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
      "index, follow, max-image-preview:large",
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
    const runtimeScripts = page.locator(
      'script:not([type="application/ld+json"])',
    );
    const scriptSources = await runtimeScripts.evaluateAll((scripts) =>
      scripts.map((script) => script.getAttribute("src")),
    );
    expect(scriptSources.length).toBeLessThanOrEqual(1);
    for (const source of scriptSources) {
      expect(source).toMatch(/^\/_astro\/.+\.js$/);
    }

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
        url: socialImageURL,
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
          "Node.js",
          "Full stack software development",
          "Software architecture",
          "Continuous integration",
          "Developer experience",
          "AI assisted software development",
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

  test("switches cleanly between human editorial and agent views", async ({
    page,
  }) => {
    await page.goto("/");

    const humanRadio = page.getByRole("radio", { name: "Human" });
    const agentRadio = page.getByRole("radio", { name: "Agent" });
    const agentView = page.locator("#agent-view");
    const identityBox = await page
      .locator(".site-header__identity")
      .boundingBox();
    const switchBox = await page.locator(".view-switch").boundingBox();

    expect(identityBox).not.toBeNull();
    expect(switchBox).not.toBeNull();
    expect(Math.abs(switchBox!.y - identityBox!.y)).toBeLessThan(16);

    await expect(humanRadio).toBeChecked();
    await expect(agentView).toBeHidden();
    await expect(agentView).toHaveAttribute("data-nosnippet", "");

    await page.locator('label[for="view-agent"]').click();
    await expect(agentRadio).toBeChecked();
    await expect(agentView).toBeVisible();
    await expect(page.locator(".site-nav a")).toHaveText([
      "Approach",
      "Contact",
      "LinkedIn",
      "GitHub",
    ]);
    await Promise.all(
      [0, 1, 2, 3].map((index) =>
        expect(page.locator(".site-nav a").nth(index)).toBeVisible(),
      ),
    );
    await expect(agentView).toContainText("# Vladan Petrović");
    await expect(agentView).toContainText('"ProfilePage"');
    const rawMarkdownLink = agentView.getByRole("link", {
      name: /Raw index\.md/,
    });
    await expect(rawMarkdownLink).toHaveAttribute("href", "/index.md");
    await expect(
      agentView.getByRole("link", { name: /Raw llms\.txt/ }),
    ).toHaveAttribute("href", "/llms.txt");

    await rawMarkdownLink.focus();
    await page.keyboard.press("Escape");
    await expect(humanRadio).toBeChecked();
    await expect(humanRadio).toBeFocused();
    await expect(agentView).toBeHidden();

    await page.locator('label[for="view-agent"]').click();
    await expect(agentView).toBeVisible();
    await page.locator(".site-nav a", { hasText: "Approach" }).click();
    await expect(humanRadio).toBeChecked();
    await expect(agentView).toBeHidden();
    await expect(page.locator("#approach")).toBeVisible();
  });
});
