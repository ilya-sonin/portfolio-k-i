import {test,expect} from '@playwright/test';
test('hero buttons roll and still follow anchors',async({page})=>{
 await page.goto('/');await page.evaluate(()=>document.fonts.ready);const button=page.locator('.hero-actions>a').first();await button.hover();await page.waitForTimeout(750);expect(await button.locator('.button-rotor').evaluate(el=>getComputedStyle(el).transform)).toContain('matrix3d');const before=await page.evaluate(()=>performance.timeOrigin);await button.click();await expect(page).toHaveURL(/#contact$/);expect(await page.evaluate(()=>performance.timeOrigin)).toBe(before);
});
test('hero motion respects reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.waitForTimeout(4200);expect(await page.locator('.badge-sculpture').evaluateAll(els=>els.every(el=>getComputedStyle(el).transform==='none'))).toBe(true);
});
