import { test, expect } from '@playwright/test';

test('button springs past its resting face, reverses, and retains its hit area', async ({ page }) => {
  await page.goto('/portfolio-k-i/');
  const button = page.locator('.nav-cta');
  await expect(button).toHaveClass(/roll-control/);
  const box = await button.boundingBox();
  const back = button.locator('.roll-back');
  await expect(back).toHaveCSS('opacity', '0');
  await button.hover();
  // Observe the actual overshoot, rather than asserting only declared CSS.
  const overshoot = await back.evaluate(async el => {
    let peak = 0;
    const start = performance.now();
    while (performance.now() - start < 950) {
      const angle = parseFloat(getComputedStyle(el).rotate.replace('x ', ''));
      peak = Math.max(peak, angle);
      await new Promise(requestAnimationFrame);
    }
    return peak;
  });
  expect(overshoot).toBeGreaterThan(5);
  await expect(back).toHaveCSS('opacity', '1');
  await expect(button.locator('.roll-front')).toHaveCSS('opacity', '0');
  expect(await button.boundingBox()).toEqual(box);
  await page.screenshot({ path: '.reports/button-motion-desktop.png' });
  await page.mouse.move(0, 300);
  await button.hover();
  await page.mouse.move(0, 300);
  await expect(back).toHaveCSS('opacity', '0');
  await expect(button.locator('.roll-front')).toHaveCSS('opacity', '1');
  await button.focus();
  await expect(back).toHaveCSS('opacity', '1');
});

test('reduced motion preserves feedback without spatial movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/portfolio-k-i/');
  const button = page.locator('.nav-cta');
  await button.hover();
  await expect(button.locator('.roll-back')).toHaveCSS('opacity', '1');
  for (const face of await button.locator('.roll-face, .roll-content').all()) {
    await expect(face).toHaveCSS('translate', 'none');
    await expect(face).toHaveCSS('rotate', 'none');
    expect(await face.evaluate(el => parseFloat(getComputedStyle(el).transitionDuration))).toBeLessThan(.001);
  }
});
