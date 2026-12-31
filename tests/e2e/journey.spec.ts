import { expect, test, type Page } from '@playwright/test';

const NINE = [
  'scanner-demo', 'popups', 'helper', 'megastore', 'runaway-order',
  'wrong-maths', 'phantom-birthday', 'waiting-room', 'melting-map',
];

async function preset(page: Page, ids: string[]) {
  await page.goto('/');
  await page.evaluate((list) => localStorage.setItem('bugweb.found', JSON.stringify(list)), ids);
  await page.reload();
}

test('publishing the history earns one card, and the collection reopens it', async ({ page }) => {
  await page.goto('/#/about');
  await page.getByRole('button', { name: 'Publish final text' }).click();
  const card = page.getByRole('region', { name: /this really happened/i });
  await expect(card).toBeVisible();
  await expect(card).toHaveCount(1);
  const link = card.getByRole('link');
  expect(await link.getAttribute('href')).toContain('hollywoodreporter.com');
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);

  await page.getByRole('button', { name: 'Publish final text' }).click();
  await page.waitForTimeout(1300);
  await expect(card).toHaveCount(0);

  await page.goto('/#/');
  await page.getByRole('button', { name: 'The page nobody finished' }).click();
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Close this window' }).click();
  await expect(card).toHaveCount(0);
});

test('Professor Hoot takes two dismissals, stays gone, then returns from the footer', async ({ page }) => {
  await page.goto('/#/');
  const toggle = page.getByRole('button', { name: /show or hide his message/ });
  const dismiss = page.getByRole('button', { name: 'Dismiss Professor Hoot' });
  if (!(await dismiss.isVisible())) await toggle.click();

  await dismiss.click();
  await expect(page.getByText(/withdraw to my office/)).toBeVisible();
  await expect(page.getByText('1 of 10')).toBeVisible();
  await dismiss.click();
  await expect(toggle).toHaveCount(0);

  await page.goto('/#/shop');
  await expect(toggle).toHaveCount(0);
  await page.reload();
  await expect(toggle).toHaveCount(0);
  await page.getByRole('button', { name: 'Show Professor Hoot' }).click();
  await expect(toggle).toBeVisible();
});

test('the tenth bug collapses the site once, reboots home, and Start again resets', async ({ page }) => {
  await preset(page, NINE);
  await page.goto('/#/about');
  await page.getByRole('button', { name: 'Publish final text' }).click();
  const card = page.getByRole('region', { name: /this really happened/i });
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Close this window' }).click();

  const begin = page.getByRole('button', { name: 'Begin reboot' });
  await expect(begin).toBeVisible({ timeout: 10_000 });
  await begin.click();
  const cont = page.getByRole('button', { name: 'Continue' });
  await expect(cont).toBeHidden();
  await expect(cont).toBeVisible({ timeout: 9_000 });
  await cont.click();

  await expect(page.getByText('10 of 10')).toBeVisible();
  await expect(page.getByText(/everything has been fixed/i)).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Begin reboot' })).toHaveCount(0);
  await expect(page.getByText('10 of 10')).toBeVisible();
  await expect(page.getByRole('button', { name: 'See the collapse again' })).toBeVisible();

  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByText('0 of 10')).toBeVisible();
  await expect(page.getByText(/forget everything/i)).toHaveCount(0);
});

test('Start again asks before forgetting a partial collection', async ({ page }) => {
  await preset(page, ['placeholder']);
  await expect(page.getByText('1 of 10')).toBeVisible();

  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByText(/forget everything/i)).toBeVisible();
  await page.getByRole('button', { name: 'Keep my bugs' }).click();
  await expect(page.getByText('1 of 10')).toBeVisible();
  await expect(page.getByText(/forget everything/i)).toHaveCount(0);

  await page.getByRole('button', { name: 'Start again' }).click();
  await page.getByRole('button', { name: 'Yes, forget' }).click();
  await expect(page.getByText('0 of 10')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start again' })).toHaveCount(0);
  await expect(page.getByText('Still hiding…').first()).toBeVisible();
});

test('after starting again, every bug can be found again without a reload', async ({ page }) => {
  await page.goto('/');
  const dismiss = page.getByRole('button', { name: 'Dismiss Professor Hoot' });
  if (await dismiss.isHidden()) await page.getByRole('button', { name: /professor hoot says/i }).click();
  await dismiss.click();
  await expect(page.locator('.bw-count')).toHaveText('1 of 10');
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.getByRole('button', { name: 'Yes, forget' }).click();
  await expect(page.locator('.bw-count')).toHaveText('0 of 10');
  await dismiss.click();
  await expect(page.locator('.bw-count')).toHaveText('1 of 10');
});

test('leaving the collapse with the back button does not break the next one', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript((ids) => {
    localStorage.setItem('bugweb.found', JSON.stringify(ids));
    localStorage.setItem('bugweb.finale-seen', '1');
  }, [...NINE, 'placeholder']);
  await page.goto('/#/about');
  await page.goto('/#/');
  await page.getByRole('button', { name: 'See the collapse again' }).click();
  await expect(page.getByRole('button', { name: 'Begin reboot' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'About us' })).toBeVisible();
  await page.goto('/#/');
  await page.getByRole('button', { name: 'See the collapse again' }).click();
  await expect(page.getByRole('button', { name: 'Begin reboot' })).toBeVisible();
});

test('the page can still be scrolled while its pieces fall', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 500 });
  await preset(page, [...NINE, 'placeholder']);
  await page.getByRole('button', { name: 'See the collapse again' }).click();
  await expect(page.locator('.bw-fall-l').first()).toBeAttached();
  const before = await page.evaluate(() => window.scrollY);
  await page.keyboard.press(before > 200 ? 'PageUp' : 'PageDown');
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 1200 }).not.toBe(before);
  await expect(page.getByRole('button', { name: 'Begin reboot' })).toHaveCount(0);
  expect(await page.evaluate(() => {
    window.scrollTo(50, window.scrollY);
    return getComputedStyle(document.documentElement).overflowX;
  })).toBe('hidden');
});

test('two open tabs share one collection and one Professor Hoot', async ({ page, context }) => {
  await page.goto('/#/shop');
  const other = await context.newPage();
  await other.goto('/#/about');
  await page.getByRole('button', { name: 'Sort by price' }).click();
  await expect(other.locator('.bw-count')).toHaveText('1 of 10');
  await other.getByRole('button', { name: 'Publish final text' }).click();
  await expect(page.locator('.bw-count')).toHaveText('2 of 10');

  const dismiss = page.getByRole('button', { name: 'Dismiss Professor Hoot' });
  if (await dismiss.isHidden()) await page.getByRole('button', { name: /professor hoot says/i }).click();
  await dismiss.click();
  await dismiss.click();
  await expect(other.locator('.bw-helper')).toHaveCount(0);
  await other.getByRole('button', { name: 'Show Professor Hoot' }).click();
  await expect(page.locator('.bw-helper')).toBeVisible();
  await page.reload();
  await expect(page.locator('.bw-count')).toHaveText('3 of 10');
});
