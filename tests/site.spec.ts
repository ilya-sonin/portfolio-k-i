import { test, expect } from "@playwright/test";

test("core customer journey and concept pages", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/portfolio-k-i/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("h1")).toContainText("К&И");
  await page.locator('[data-service="ai"] summary').click();
  await expect(page.locator('[data-service="ai"]')).toHaveAttribute("open", "");
  await expect(page.locator('[data-service="web"]')).not.toHaveAttribute(
    "open",
    "",
  );
  await page.locator('[data-step="3"]').click();
  await expect(page.locator("#result-state")).toHaveText(
    "Первый концепт готов",
  );
  await expect(page.locator("#result-progress")).toHaveText("4 / 7");
  await expect(page.locator(".footer-contacts")).toContainText("orders_k-i@mail.ru");
  await expect(page.locator(".footer-contacts")).toContainText("@no_canary");
  await page.locator(".work-caption.is-active a").click();
  await expect(page.locator("#case-borisovo h2")).toHaveText("BORISOVO CLUB");
  await expect(page.locator("#case-borisovo .dialog-details")).toContainText(
    "15 000",
  );
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768, 1166, 1440])
  test(`layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
    await page.goto("/portfolio-k-i/");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.locator("img").evaluateAll((images) =>
      Promise.all(
        images.map(async (image) => {
          if (image instanceof HTMLImageElement) {
            image.loading = "eager";
            await image.decode();
          }
        }),
      ),
    );
    expect(
      await page
        .locator("img")
        .evaluateAll((images) =>
          images.every(
            (image) =>
              image instanceof HTMLImageElement &&
              image.complete &&
              image.naturalWidth > 0,
          ),
        ),
    ).toBe(true);
    if (width === 390 || width === 1440) {
      await page.screenshot({
        path: `.impeccable/review/${width === 390 ? "mobile" : "desktop"}-hero.png`,
      });
      await page.screenshot({
        path: `.impeccable/review/${width === 390 ? "mobile" : "desktop"}.png`,
        fullPage: true,
      });
    }
    if (width < 500) {
      await page.getByRole("button", { name: "Открыть меню" }).click();
      await expect(page.locator("#mobile-nav")).toBeVisible();
      await page
        .locator("#mobile-nav")
        .getByRole("link", { name: "Портфолио", exact: true })
        .click();
      await expect(page.locator("#mobile-nav")).toBeHidden();
      await expect(
        page.getByRole("button", { name: "Открыть меню" }),
      ).toBeVisible();
      await page.getByRole("button", { name: "Открыть меню" }).click();
      await page.locator("#mobile-nav a").first().focus();
      await page.keyboard.press("Escape");
      await expect(
        page.getByRole("button", { name: "Открыть меню" }),
      ).toBeFocused();
    }
  });

test("work carousel advances on hover, by itself and by tab", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/portfolio-k-i/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#work").scrollIntoViewIfNeeded();
  const front = page.locator('.work-slide[aria-hidden="false"]');
  await expect(front).toHaveClass(/project-borisovo/);
  await page.locator(".work-stage").hover();
  await page.waitForTimeout(1700);
  await expect(front).toHaveClass(/project-hardcomp/);
  await expect(page.locator(".work-caption.is-active h3")).toHaveText("HARDCOMP.RU");
  await page.waitForTimeout(5400);
  await expect(front).toHaveClass(/project-flowlink/);
  await page.locator('.work-tab[data-goto="4"]').click();
  await expect(front).toHaveClass(/project-assistly/);
  await expect(page.locator(".work-tab.is-active")).toContainText("ASSISTLY");
});

test("reduced motion keeps page usable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio-k-i/");
  await expect(page.locator(".hero-wordmark")).toBeVisible();
  expect(
    await page
      .locator(".marquee-track")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  await page.locator('[data-step="6"]').click();
  await expect(page.locator("#result-state")).toHaveText("Проект в эфире");
  await page.locator("#work").scrollIntoViewIfNeeded();
  await page.locator(".work-stage").hover();
  await page.waitForTimeout(1600);
  await expect(page.locator('.work-slide[aria-hidden="false"]')).toHaveClass(
    /project-borisovo/,
  );
});

test("essential content works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4321/portfolio-k-i/");
  await expect(page.locator("h1")).toBeVisible();
  await page.locator('[data-service="legacy"] summary').click();
  await expect(page.locator('[data-service="legacy"] p')).toBeVisible();
  await expect(page.locator(".work-caption a")).toHaveCount(5);
  await expect(page.locator(".work-caption.is-active")).toContainText("BORISOVO CLUB");
  await expect(page.locator('.work-slide[aria-hidden="false"]')).toHaveClass(
    /project-borisovo/,
  );
  await context.close();
});

for (const width of [390, 1166])
  test(`switching scenes preserves page position at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1153 });
    await page.goto("/portfolio-k-i/");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1100);
    const documentTop = (selector: string) =>
      page
        .locator(selector)
        .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.locator("#services").scrollIntoViewIfNeeded();
    const start = await documentTop("#work");
    const scroll = await page.evaluate(() => scrollY);
    for (const service of ["ai", "integrations", "legacy", "web"]) {
      await page.locator(`[data-service="${service}"] summary`).click();
      for (const delay of [30, 170, 300]) {
        await page.waitForTimeout(delay);
        expect(Math.abs((await documentTop("#work")) - start)).toBeLessThan(2);
        expect(
          Math.abs((await page.evaluate(() => scrollY)) - scroll),
        ).toBeLessThan(2);
      }
    }
    const amp = await page
      .locator(".service-amp")
      .evaluate((el) => ({ w: el.clientWidth, h: el.clientHeight }));
    expect(Math.abs(amp.w - amp.h)).toBeLessThan(2);
    await page.locator("#process").scrollIntoViewIfNeeded();
    const ecosystem = await documentTop("#ecosystem");
    for (const step of [3, 6, 1, 0]) {
      await page.locator(`[data-step="${step}"]`).click();
      await page.waitForTimeout(220);
      expect(
        Math.abs((await documentTop("#ecosystem")) - ecosystem),
      ).toBeLessThan(2);
      await page.waitForTimeout(350);
      expect(
        Math.abs((await documentTop("#ecosystem")) - ecosystem),
      ).toBeLessThan(2);
    }
  });

test("hero reveals names first, then turns them into team photos", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/portfolio-k-i/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  const mark = page.locator(".hero-wordmark");
  const photoK = page.locator(".wordmark-photo-k");
  const photoI = page.locator(".wordmark-photo-i");
  const bottom = await page.locator(".hero-bottom").boundingBox();
  await expect(photoK).toHaveCSS("opacity", "0");

  await mark.hover();
  await page.waitForTimeout(600);
  await expect(page.locator(".wordmark-full").first()).toHaveCSS("opacity", "1");
  await expect(photoK).toHaveCSS("opacity", "0");

  await page.waitForTimeout(2400);
  await expect(mark).toHaveClass(/is-photographed/);
  await expect(photoK).toHaveCSS("opacity", "1");
  await expect(photoI).toHaveCSS("opacity", "1");
  await expect(photoK.locator("img")).toHaveAttribute("src", "/portfolio-k-i/images/team/katya.webp");
  await expect(photoI.locator("img")).toHaveAttribute("src", "/portfolio-k-i/images/team/ilya.webp");
  expect(await photoK.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator(".wordmark-name").first()).toHaveCSS("opacity", "0");
  expect((await page.locator(".hero-bottom").boundingBox())?.y).toBe(bottom?.y);

  await page.mouse.move(700, 20);
  await page.waitForTimeout(900);
  await expect(photoK).toHaveCSS("opacity", "0");
  await expect(mark).not.toHaveClass(/is-photographed/);
});

test("K&I reveals names with keyboard and touch without moving layout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/portfolio-k-i/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1100);
  const mark = page.locator(".hero-wordmark");
  const before = await page.locator(".hero-bottom").boundingBox();
  await mark.click();
  await expect(mark).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(600);
  expect(
    await page
      .locator(".wordmark-full")
      .first()
      .evaluate((el) => getComputedStyle(el).opacity),
  ).toBe("1");
  expect((await page.locator(".hero-bottom").boundingBox())?.y).toBe(before?.y);
  await page.waitForTimeout(2200);
  await expect(page.locator(".wordmark-photo-k")).toHaveCSS("opacity", "1");
  expect((await page.locator(".hero-bottom").boundingBox())?.y).toBe(before?.y);
  await page.keyboard.press("Escape");
  await expect(mark).toHaveAttribute("aria-pressed", "false");
  await mark.blur();
  await mark.focus();
  await expect(mark).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".footer-name")).toHaveCount(0);
});

for (const width of [320, 390, 414])
  test(`mobile compositions stay compact and aligned at ${width}px`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width, height: 896 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4321/portfolio-k-i/");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);
    const controls = await page.locator(".hero-actions>a").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { y: r.y, height: r.height, width: r.width };
      }),
    );
    expect(Math.abs(controls[0].y - controls[1].y)).toBeLessThan(1);
    expect(controls.every((c) => c.height >= 48)).toBe(true);
    await expect(page.locator('[data-service="web"] summary')).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await page.waitForTimeout(500);
    await expect(page.locator('[data-service="web"]')).toHaveAttribute(
      "open",
      "",
    );
    const widths = await page.evaluate(() => ({
      list: document.querySelector(".service-list")!.clientWidth,
      layout: document.querySelector(".services-layout")!.clientWidth,
    }));
    expect(Math.abs(widths.list - widths.layout)).toBeLessThan(2);
    for (const category of ["ai", "integrations", "legacy"]) {
      await page.locator(`[data-service="${category}"] summary`).tap();
      await page.waitForTimeout(550);
      const remaining = await page.locator(".service-list").evaluate((el) => {
        const bottom = Math.max(
          ...Array.from(el.children).map(
            (child) => child.getBoundingClientRect().bottom,
          ),
        );
        return el.getBoundingClientRect().bottom - bottom;
      });
      expect(remaining).toBeLessThan(90);
    }
    await page.waitForTimeout(500);
    const front = page.locator('.work-slide[aria-hidden="false"]');
    const deckWidth = await page
      .locator(".work-deck")
      .evaluate((el) => el.getBoundingClientRect().width);
    const preview = await front.locator(".project-preview").evaluate((el) => ({
      height: el.getBoundingClientRect().height,
      width: el.getBoundingClientRect().width,
      transform: getComputedStyle(el).transform,
    }));
    expect(preview.height).toBeLessThan(420);
    expect(preview.transform).toBe("none");
    expect(Math.abs(preview.width - deckWidth)).toBeLessThan(2);
    await page.getByRole("link", { name: "Посмотреть проект BORISOVO CLUB" }).tap();
    await expect(page.locator("#case-borisovo h2")).toHaveText("BORISOVO CLUB");
    await context.close();
  });

test("desktop collapse returns to a complete mobile service and portfolio layout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/portfolio-k-i/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator('[data-service="legacy"] summary').click();
  await page.waitForTimeout(500);
  await page.locator('[data-service="legacy"] summary').click();
  await expect(page.locator(".service[open]")).toHaveCount(0);
  await page.locator("#work").scrollIntoViewIfNeeded();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1000);
  await expect(page.locator('[data-service="web"]')).toHaveAttribute(
    "open",
    "",
  );
  await expect(page.locator('[data-service="web"] summary')).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await expect(page.locator(".art-code>b")).toHaveText("Давайте\nсделаем.");
  expect(
    await page
      .locator('.work-slide[aria-hidden="false"]')
      .evaluate((el) => getComputedStyle(el).transform),
  ).toBe("none");
});
