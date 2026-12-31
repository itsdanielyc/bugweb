import { expect, test } from '@playwright/test';

test('live demo boasts, stops on the crash screen, and returns twice', async ({ page }) => {
  await page.goto('/#/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const demoButton = page.getByRole('button', { name: 'Watch the live demo' });
  for (let run = 0; run < 2; run += 1) {
    await demoButton.click();
    await expect(page.getByRole('heading', { name: /problem has been detected/i })).toBeVisible({
      timeout: 10_000,
    });
    // The crash replaces only the page content inside main, not the site.
    await expect(page.locator('.bw-header')).toBeVisible();

    await page.getByRole('button', { name: 'Return to the Blimpton home page' }).click();
    await expect(demoButton).toBeVisible();
    await expect(demoButton).toBeFocused();
    await expect(page.getByRole('heading', { name: /Your website/i })).toBeVisible();
  }
});

test('fake closes breed offers up to six, the real close always works, none reappear', async ({ page }) => {
  await page.goto('/#/');

  const fakeCloses = page.getByRole('button', { name: '×' });
  // The reward card also closes with "Close this window", so look at offers only.
  const offers = page.getByRole('region', { name: /offer/i });
  const realCloses = offers.getByRole('button', { name: 'Close this window' });

  await expect(realCloses).toHaveCount(1);
  await expect(fakeCloses.first()).toBeVisible();

  for (let i = 0; i < 15; i += 1) {
    await fakeCloses.first().click();
  }

  const open = await realCloses.count();
  expect(open).toBeGreaterThanOrEqual(2);
  expect(open).toBeLessThanOrEqual(6);

  const titles = await offers.locator('.bw-window-title').allTextContents();
  expect(titles.length).toBe(open);
  for (const title of titles) expect(title).toContain('OFFER');

  while ((await realCloses.count()) > 0) {
    await realCloses.first().click();
  }
  await expect(realCloses).toHaveCount(0);

  await page.waitForTimeout(3100);
  await expect(realCloses).toHaveCount(0);
});

test('visitor counter starts normal then misbehaves by itself', async ({ page }) => {
  await page.goto('/#/');

  const odometer = page.locator('.bw-odometer');
  await expect(odometer).toBeVisible();
  const first = await odometer.textContent();
  expect(first).toBeTruthy();

  await expect
    .poll(async () => (await odometer.textContent()) !== first, { timeout: 12_000 })
    .toBe(true);

  await expect
    .poll(async () => (await odometer.textContent())?.includes('19100') ?? false, { timeout: 12_000 })
    .toBe(true);

  // Screen readers get one calm label, however the digits behave.
  await expect(odometer).toHaveAttribute('aria-label', 'Visitor counter');
});

test('starting the demo keeps the keyboard where it was', async ({ page }) => {
  await page.goto('/#/');
  const demo = page.getByRole('button', { name: 'Watch the live demo' });
  await demo.press('Enter');
  await expect(page.getByText('Live demo — Blimpton monitoring in action')).toBeVisible();
  await expect(demo).toBeFocused();
  await expect(demo).toHaveCSS('opacity', '1');
});
