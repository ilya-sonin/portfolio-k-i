import { test, expect } from "@playwright/test";

test("core customer journey and concept pages", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("h1")).toContainText("КАТЯ");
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

for (const width of [320, 390, 768, 1440])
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
  await expect(page.locator(".hero-name")).toBeVisible();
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
