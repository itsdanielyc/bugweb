import { expect, test } from '@playwright/test';

const money = (text: string) => Number(text.replace(/[$,]/g, ''));

test('everything costs $94.48, and sorting by price proudly says so', async ({ page }) => {
  await page.goto('/#/shop');
  const sort = page.getByRole('button', { name: 'Sort by price' });
  await expect(sort).toBeVisible();
  await expect(page.locator('.bw-price')).toHaveCount(6);
  expect(await page.locator('.bw-price').allTextContents()).toEqual(Array(6).fill('$94.48'));

  await sort.click();
  await expect(page.getByText(/Cheapest: \$94\.48/)).toBeVisible();
  await expect(page.getByText(/Most expensive: \$94\.48/)).toBeVisible();
  await expect(page.locator('.bw-counter-pill')).toContainText('1 of 10');
});

test('Buy 1 starts an order that will not stop, until STOP', async ({ page }) => {
  await page.goto('/#/shop');
  const count = page.getByTestId('basket-count');
  await expect(count).toHaveText('0');
  await expect(page.getByText(/basket is empty/i)).toBeVisible();

  await page.getByRole('button', { name: 'Buy 1' }).first().click();
  const stop = page.getByRole('button', { name: 'STOP' });
  await expect(stop).toBeVisible();
  await expect(stop).toBeFocused();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const box = await stop.boundingBox();
  const viewport = page.viewportSize()!;
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);

  await expect
    .poll(async () => Number(await count.textContent()), { timeout: 2_500 })
    .toBeGreaterThan(3);

  await page.getByRole('button', { name: 'Buy 1' }).last().click(); // no second order
  await stop.click();
  await expect(stop).toBeHidden();
  await expect(page.locator('.bw-counter-pill')).toContainText('1 of 10');
  const stoppedAt = Number(await count.textContent());
  await page.waitForTimeout(700);
  await expect(count).toHaveText(String(stoppedAt));

  await page.getByRole('button', { name: 'Empty basket' }).click();
  await expect(count).toHaveText('0');
  await expect(page.getByText(/Order total so far: \$0\.00/)).toBeVisible();
});

test('left alone, the order stops itself at 212 items', async ({ page }) => {
  await page.goto('/#/shop');
  const count = page.getByTestId('basket-count');
  await page.getByRole('button', { name: 'Buy 1' }).first().click();

  await expect.poll(async () => Number(await count.textContent()), { timeout: 20_000 }).toBe(212);
  await expect(page.getByRole('button', { name: 'STOP' })).toBeHidden();
  await expect(page.getByText(/Order total so far: \$20,029\.76/)).toBeVisible();
  await expect(page.getByText(/× Blimpton Yacht/)).toBeVisible();
  expect(await page.locator('.bw-basket-line').count()).toBeLessThanOrEqual(8);
  await expect(page.locator('.bw-counter-pill')).toContainText('1 of 10');
});

test('the calculator total is right and the share is always wrong', async ({ page }) => {
  await page.goto('/#/shop');
  const qty = page.getByLabel('Quantity', { exact: true });
  const split = page.getByLabel('Split between how many people');
  const calculate = page.getByRole('button', { name: 'Calculate total' });

  const cases: [number, number][] = [[1, 1], [3, 2], [7, 5], [12, 4], [100, 3], [2, 1], [1_000_000, 7]];
  for (const [q, people] of cases) {
    await qty.fill(String(q));
    await split.fill(String(people));
    await calculate.click();
    const total = money((await page.getByText(/^TOTAL: /).textContent())!.replace('TOTAL: ', ''));
    expect(total).toBeCloseTo(q * 94.48, 2);
    const share = money((await page.getByTestId('share').textContent())!);
    expect(Math.abs(share - (q * 94.48) / people)).toBeGreaterThan(0.01);
    await expect(page.getByText(/Verified:/)).toContainText(`× ${people} =`);
  }
  await expect(page.locator('.bw-counter-pill')).toContainText('1 of 10');

  await page.getByRole('button', { name: 'Go to checkout' }).click();
  await expect(page.getByText(/checkout is closed for our reliability award ceremony/i)).toBeVisible();
});

test('the calculator refuses bad input on the right field, and shows no result', async ({ page }) => {
  await page.goto('/#/shop');
  const qty = page.getByLabel('Quantity', { exact: true });
  const split = page.getByLabel('Split between how many people');
  const calculate = page.getByRole('button', { name: 'Calculate total' });

  for (const bad of ['', '0', '-3', 'abc', '1.5', '1e400']) {
    await qty.fill(bad);
    await split.fill('2');
    await calculate.click();
    await expect(qty).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#calc-qty-error')).toContainText(/whole number/);
    await expect(page.getByTestId('share')).toHaveCount(0);
  }

  await qty.fill('2');
  await split.fill('0');
  await calculate.click();
  await expect(split).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#calc-split-error')).toContainText(/whole number/);
  await expect(page.getByTestId('share')).toHaveCount(0);
  await expect(page.locator('.bw-counter-pill')).toContainText('0 of 10');
});

test('the keyboard can come back to STOP after leaving it', async ({ page }) => {
  await page.goto('/#/shop');
  await page.getByRole('button', { name: /^Buy/ }).first().press('Enter');
  const stop = page.locator('#bw-stop');
  await expect(stop).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(stop).not.toBeFocused();
  await page.keyboard.press('Tab');
  await expect(stop).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(stop).toBeHidden();
});

/** The lowest contrast between an element's text and any colour in its background gradient. */
function worstContrast(node: Element): number {
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const colours = (css: string) =>
    [...css.matchAll(/rgb\((\d+), (\d+), (\d+)\)/g)].map((m) => luminance(m.slice(1).map(Number)));
  const text = colours(getComputedStyle(node).color)[0]!;
  let box: Element | null = node;
  while (box && getComputedStyle(box).backgroundImage === 'none') box = box.parentElement;
  const backs = colours(getComputedStyle(box!).backgroundImage);
  return Math.min(...backs.map((back) => (Math.max(text, back) + 0.05) / (Math.min(text, back) + 0.05)));
}

test('coloured buttons and the header stay readable, also when pointed at or pressed', async ({ page }) => {
  await page.goto('/#/shop');
  expect(await page.locator('.bw-tagline').evaluate(worstContrast)).toBeGreaterThanOrEqual(4.5);
  const sort = page.getByRole('button', { name: 'Sort by price' });
  expect(await sort.evaluate(worstContrast)).toBeGreaterThanOrEqual(4.5);
  await sort.hover();
  expect(await sort.evaluate(worstContrast)).toBeGreaterThanOrEqual(4.5);

  await page.getByRole('button', { name: /^Buy/ }).first().press('Enter');
  const stop = page.locator('#bw-stop');
  expect(await stop.evaluate(worstContrast)).toBeGreaterThanOrEqual(4.5);
  await stop.hover();
  expect(await stop.evaluate(worstContrast)).toBeGreaterThanOrEqual(4.5);
  // Pressed from the keyboard, so the pointed-at colours cannot stand in.
  await page.mouse.move(0, 0);
  await stop.focus();
  await page.keyboard.down('Space');
  expect(await stop.evaluate((node) => node.matches(':active:not(:hover)'))).toBe(true);
  expect(await stop.evaluate(worstContrast)).toBeGreaterThanOrEqual(4.5);
  await page.keyboard.up('Space');
  await expect(stop).toBeHidden();
});

test('a runaway order does not carry on behind the collapse', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/shop');
  await page.getByRole('button', { name: /^Buy/ }).first().press('Enter');
  const basket = await page.getByTestId('basket-count').elementHandle();
  await page.evaluate(() => document.dispatchEvent(new Event('bw:show-collapse')));
  await expect(page.getByRole('button', { name: 'Begin reboot' })).toBeVisible();
  const before = await basket!.textContent();
  await page.waitForTimeout(500);
  expect(await basket!.textContent()).toBe(before);
});
