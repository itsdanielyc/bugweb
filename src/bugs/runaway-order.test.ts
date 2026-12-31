import { afterEach, expect, test, vi } from 'vitest';
import { createProgress } from '../core/progress';
import { MAX_ITEMS, createRunawayBasket, delayForCount, productIndexFor } from './runaway-order';

const products = Array.from({ length: 6 }, (_, i) => ({ name: `Product ${i + 1}`, priceCents: 9448 }));

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

test('buying gets faster, up to a limit', () => {
  expect(delayForCount(0)).toBeGreaterThan(delayForCount(10));
  expect(delayForCount(10)).toBeGreaterThan(delayForCount(50));
  expect(delayForCount(100_000)).toBeGreaterThanOrEqual(25);
});

test('the order drifts through every product, up to the yacht, within the maximum', () => {
  const seen = new Set<number>();
  for (let addition = 1; addition <= MAX_ITEMS; addition += 1) {
    seen.add(productIndexFor(0, addition, products.length));
  }
  expect(seen).toEqual(new Set(products.map((_, i) => i)));
  expect(productIndexFor(0, 41, products.length)).toBe(products.length - 1);
});

test('Buy 1 starts one runaway order; STOP stops it at once and records the bug', () => {
  vi.useFakeTimers();
  const discover = vi.fn();
  const basket = createRunawayBasket(products, {
    progress: { ...createProgress(), discover },
    say: vi.fn(),
  });
  document.body.append(basket.node);
  const count = () => basket.node.querySelector('[data-testid="basket-count"]')!.textContent;
  const stop = basket.node.querySelector<HTMLButtonElement>('#bw-stop')!;

  expect(count()).toBe('0');
  basket.buy(0);
  expect(stop.hidden).toBe(false);
  expect(document.activeElement).toBe(stop);

  basket.buy(2); // During a runaway order this must not start a second one.
  vi.advanceTimersByTime(1000);
  expect(Number(count())).toBeGreaterThan(3);
  const beforeSecondBuyRate = Number(count());

  stop.click();
  expect(stop.hidden).toBe(true);
  expect(discover).toHaveBeenCalledWith('runaway-order');
  vi.advanceTimersByTime(1000);
  expect(Number(count())).toBeGreaterThanOrEqual(beforeSecondBuyRate);
  const stoppedAt = count();
  vi.advanceTimersByTime(1000);
  expect(count()).toBe(stoppedAt);

  basket.cleanup();
  expect(document.querySelector('#bw-stop')).toBeNull();
});

test('emptying the basket also stops a runaway order and counts as finding it', () => {
  vi.useFakeTimers();
  const discover = vi.fn();
  const basket = createRunawayBasket(products, {
    progress: { ...createProgress(), discover },
    say: vi.fn(),
  });
  document.body.append(basket.node);
  const empty = [...basket.node.querySelectorAll('button')].find((b) => b.textContent === 'Empty basket')!;
  empty.click();
  expect(discover).not.toHaveBeenCalled();
  basket.buy(0);
  empty.click();
  vi.advanceTimersByTime(1000);
  expect(discover).toHaveBeenCalledWith('runaway-order');
  expect(basket.node.querySelector('[data-testid="basket-count"]')!.textContent).toBe('0');
  basket.cleanup();
});
