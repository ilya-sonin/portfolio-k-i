import { test, expect } from "@playwright/test";

test("core customer journey and concept pages", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("h1")).toContainText("К&И");
  await page.getByText("Автоматизируем.", { exact: true }).click();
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
  await page.getByRole("button", { name: "Написать в Telegram" }).click();
  await expect(page.locator("#contact-note")).toContainText(
    "Telegram: контакт пока не указан",
  );
  await page.locator(".project-caption a").first().click();
  await expect(page.locator("h1")).toHaveText("BLOOM");
  await expect(page.locator(".case-details")).toContainText(
    "Демонстрационный интерфейс",
  );
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768, 1166, 1440])
  test(`layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
    await page.goto("/");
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
        .getByRole("link", { name: "Работы", exact: true })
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

test("reduced motion keeps page usable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-wordmark")).toBeVisible();
  expect(
    await page
      .locator(".marquee-track")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  await page.locator('[data-step="6"]').click();
  await expect(page.locator("#result-state")).toHaveText("Проект в эфире");
});

test("essential content works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4321/");
  await expect(page.locator("h1")).toBeVisible();
  await page.getByText("Оживляем legacy.", { exact: true }).click();
  await expect(page.locator('[data-service="legacy"] p')).toBeVisible();
  await expect(page.locator(".project-caption a")).toHaveCount(2);
  await context.close();
});

for (const width of [390, 1166])
  test(`switching scenes preserves page position at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1153 });
    await page.goto("/");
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

test("K&I reveals names with keyboard and touch without moving layout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1100);
  const mark = page.locator(".hero-wordmark");
  const before = await page.locator(".hero-bottom").boundingBox();
  await mark.click();
  await expect(mark).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(700);
  expect(
    await page
      .locator(".wordmark-full")
      .first()
      .evaluate((el) => getComputedStyle(el).opacity),
  ).toBe("1");
  expect((await page.locator(".hero-bottom").boundingBox())?.y).toBe(before?.y);
  await page.keyboard.press("Escape");
  await expect(mark).toHaveAttribute("aria-pressed", "false");
  await mark.blur();
  await mark.focus();
  await expect(mark).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".footer-name")).toHaveCount(0);
});
