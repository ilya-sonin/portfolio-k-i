import {test,expect} from '@playwright/test';
for(const width of [390,1440]) test(`home project opens portfolio popup at ${width}`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/portfolio-k-i/');await page.locator('.work-caption.is-active a').first().click();await expect(page).toHaveURL(/\/portfolio\/\?project=borisovo/);await expect(page.locator('#case-borisovo')).toBeVisible();await page.reload();await expect(page.locator('#case-borisovo')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#case-borisovo')).not.toBeVisible();await expect(page).toHaveURL(/\/portfolio\/$/);await page.getByRole('button',{name:'Подробнее о проекте HARDCOMP.RU'}).click();await expect(page.locator('#case-hardcomp')).toBeVisible();await expect(page.locator('a[href*="/projects/"]')).toHaveCount(0);
});
test('фильтр кейсов по категории',async({page})=>{
 await page.goto('/portfolio-k-i/portfolio/');
 await expect(page.locator('.portfolio-tile:visible')).toHaveCount(16);
 await page.locator('.portfolio-filters button[data-filter="AI"]').click();
 await expect(page.locator('.portfolio-filters button[data-filter="AI"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.portfolio-tile:visible')).toHaveCount(4);
 await expect(page.locator('.portfolio-tile:visible .concept-early').first()).toBeVisible();
 await page.locator('.portfolio-filters button[data-filter="all"]').click();
 await expect(page.locator('.portfolio-tile:visible')).toHaveCount(16);
});
test('модалка прокручивается с клавиатуры',async({page})=>{
 await page.setViewportSize({width:390,height:700});
 await page.goto('/portfolio-k-i/portfolio/?project=assistly');
 const inner=page.locator('#case-assistly .dialog-inner');
 await expect(inner).toBeFocused();
 await expect(inner).toHaveAttribute('tabindex','0');
 await expect(page.locator('#case-assistly .concept-early')).toBeVisible();
 await page.keyboard.press('End');
 await expect.poll(()=>inner.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
});
