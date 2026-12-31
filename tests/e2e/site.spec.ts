import { expect, test } from '@playwright/test';

test('publishing the company history only adds more placeholder text', async ({ page }) => {
  await page.goto('/#/about');
  await expect(page.getByText(/lorem ipsum/i)).toBeVisible();
  await page.getByRole('button', { name: 'Publish final text' }).click();
  await expect(page.getByText(/sed do eiusmod/i)).toBeVisible();
});

test('nothing is ever sent to another site', async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !request.url().startsWith('data:')) outside.push(request.url());
  });
  for (const name of ['', 'shop', 'signup', 'contact', 'about', 'nowhere']) {
    await page.goto(`/#/${name}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  expect(outside).toEqual([]);
});

test('small buttons and links are big enough to press', async ({ page }) => {
  for (const route of ['', 'shop', 'signup', 'contact', 'about']) {
    await page.goto(`/#/${route}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const small = await page.locator('button:visible, .bw-footer-links a, .bw-rail-links a:visible')
      .evaluateAll((all) => all
        .map((node) => ({ text: node.textContent, box: node.getBoundingClientRect() }))
        .filter(({ box }) => box.width < 24 || box.height < 24)
        .map(({ text, box }) => `${text} ${Math.round(box.width)}×${Math.round(box.height)}`));
    expect(small).toEqual([]);
  }
});
