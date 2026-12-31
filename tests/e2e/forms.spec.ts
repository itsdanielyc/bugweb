import { expect, test } from '@playwright/test';

async function aheadCount(page: import('@playwright/test').Page): Promise<number> {
  const text = await page.getByTestId('ahead').textContent();
  return Number(text?.trim());
}

test('a real birthday is refused, 29 February 1900 is accepted, and leaving the waiting room works', async ({ page }) => {
  await page.goto('/#/signup');
  await expect(page.getByRole('heading', { level: 1, name: 'Sign up' })).toBeVisible();

  // Nothing chosen: an ordinary message, and nothing recorded.
  await page.getByRole('button', { name: 'Join Blimpton' }).click();
  await expect(page.getByText(/Please choose a day, month and year/)).toBeVisible();
  await expect(page.getByText(/Bugs found:\s*0 of 10/)).toBeVisible();

  // A date that really happened is refused, with one-press 29 February 1900.
  await page.getByLabel('Full name').fill('A Visitor');
  await page.getByLabel('Day', { exact: true }).selectOption('14');
  await page.getByLabel('Month', { exact: true }).selectOption('6');
  await page.getByLabel('Year', { exact: true }).selectOption('1985');
  await page.getByRole('button', { name: 'Join Blimpton' }).click();
  await expect(page.getByText(/really happened/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Waiting room' })).toHaveCount(0);
  await expect(page.getByText(/Bugs found:\s*0 of 10/)).toBeVisible();

  // 29 February 2000 really happened too (2000 was a leap year).
  await page.getByLabel('Day', { exact: true }).selectOption('29');
  await page.getByLabel('Month', { exact: true }).selectOption('2');
  await page.getByLabel('Year', { exact: true }).selectOption('2000');
  await page.getByRole('button', { name: 'Join Blimpton' }).click();
  await expect(page.getByText(/really happened/)).toBeVisible();
  await expect(page.getByText(/Bugs found:\s*0 of 10/)).toBeVisible();

  // The suggestion fills in the birthday that never was, in one press.
  await page.getByRole('button', { name: 'Use 29 February 1900' }).click();
  await expect(page.getByLabel('Day', { exact: true })).toHaveValue('29');
  await expect(page.getByLabel('Month', { exact: true })).toHaveValue('2');
  await expect(page.getByLabel('Year', { exact: true })).toHaveValue('1900');

  await page.getByRole('button', { name: 'Join Blimpton' }).click();
  await expect(page.getByText(/Happy birthday!.*Thursday/)).toBeVisible();
  const room = page.getByRole('region', { name: 'Waiting room' });
  await expect(room).toBeVisible();

  const before = await aheadCount(page);
  await expect
    .poll(async () => aheadCount(page), { timeout: 12_000 })
    .toBeGreaterThan(before);
  await expect(page.getByText(/Bugs found:\s*2 of 10/)).toBeVisible();

  // Leaving always works at once and brings back the empty form.
  await page.getByRole('button', { name: 'Leave the waiting room' }).click();
  await expect(page.getByRole('region', { name: 'Waiting room' })).toHaveCount(0);
  await expect(page.getByText(/You have left the waiting room/)).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue('');
  await expect(page.getByLabel('Full name')).toBeFocused();
});

test('31 June is accepted because it never happened', async ({ page }) => {
  await page.goto('/#/signup');
  await page.getByLabel('Day', { exact: true }).selectOption('31');
  await page.getByLabel('Month', { exact: true }).selectOption('6');
  await page.getByLabel('Year', { exact: true }).selectOption('1990');
  await page.getByRole('button', { name: 'Join Blimpton' }).click();
  await expect(page.getByText(/Happy birthday!.*Sunday/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Waiting room' })).toBeVisible();
});

test('Get directions melts the map through the lake, and Send message sends nothing', async ({ page }) => {
  await page.goto('/#/contact');
  await expect(page.getByRole('button', { name: 'Get directions' })).toBeVisible();
  await page.getByRole('button', { name: 'Get directions' }).click();
  await expect(page.getByText(/straight across the lake/)).toBeVisible();
  await expect(page.getByText(/Bugs found:\s*1 of 10/)).toBeVisible();

  await page.getByLabel('Your name').fill('A Visitor');
  await page.getByLabel('Message', { exact: true }).fill('Hello Blimpton.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText(/nothing was sent/)).toBeVisible();
  await expect(page.getByLabel('Your name')).toHaveValue('');
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('');
});

test('under reduced motion the melted map still arrives with no running animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/contact');
  await page.getByRole('button', { name: 'Get directions' }).click();
  await expect(page.getByText(/straight across the lake/)).toBeVisible();
  await expect(page.getByText(/Bugs found:\s*1 of 10/)).toBeVisible();
  const running = await page.evaluate(() =>
    document.getAnimations().filter((animation) => animation.playState === 'running').length,
  );
  expect(running).toBe(0);
});

test('asking for directions keeps the keyboard where it was', async ({ page }) => {
  await page.goto('/#/contact');
  const ask = page.getByRole('button', { name: 'Get directions' });
  await ask.press('Enter');
  await expect(page.getByText(/heading east toward the lake/)).toBeVisible();
  await expect(ask).toBeFocused();
});
