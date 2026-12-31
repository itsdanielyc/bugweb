import { afterEach, expect, test, vi } from 'vitest';
import { createProgress } from '../core/progress';
import { PRICE_CENTS, formatMoney } from './megastore';
import {
  MAX_COUNT,
  correctShareCents,
  createWrongMaths,
  faultyShareCents,
  parseCount,
} from './wrong-maths';

afterEach(() => {
  document.body.replaceChildren();
});

test('counts accept whole numbers from 1 to 1,000,000', () => {
  expect(parseCount('1')).toEqual({ ok: true, value: 1 });
  expect(parseCount(' 12 ')).toEqual({ ok: true, value: 12 });
  expect(parseCount('1000000')).toEqual({ ok: true, value: MAX_COUNT });
});

test.each(['', '0', '-3', 'abc', '1.5', '1e400', '1000001'])('counts refuse %j', (raw) => {
  expect(parseCount(raw).ok).toBe(false);
});

test.each([
  [1, 1],
  [3, 2],
  [7, 5],
  [12, 4],
  [100, 3],
  [2, 1],
  [1_000_000, 7],
])('share for %i items split %i ways is wrong by more than a cent', (qty, people) => {
  const total = qty * PRICE_CENTS;
  const share = faultyShareCents(total, people);
  expect(Math.abs(share - correctShareCents(total, people))).toBeGreaterThan(1);
  expect(share).toBeGreaterThanOrEqual(0);
  expect(Number.isFinite(share)).toBe(true);
});

test('share is always wrong, for many random inputs', () => {
  let seed = 123456789;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 500; i += 1) {
    const qty = 1 + Math.floor(random() * MAX_COUNT);
    const people = 1 + Math.floor(random() * MAX_COUNT);
    const total = qty * PRICE_CENTS;
    const share = faultyShareCents(total, people);
    expect(Math.abs(share - correctShareCents(total, people))).toBeGreaterThan(1);
    expect(share).toBeGreaterThanOrEqual(0);
    expect(formatMoney(share)).toMatch(/^\$[\d,]+\.\d\d$/);
    expect(formatMoney(share)).not.toMatch(/NaN|Infinity/);
  }
});

test('money formats as dollars with cents', () => {
  expect(formatMoney(0)).toBe('$0.00');
  expect(formatMoney(PRICE_CENTS)).toBe('$94.48');
  expect(formatMoney(944800)).toBe('$9,448.00');
});

const mount = () => {
  const discover = vi.fn();
  const context = {
    progress: { ...createProgress(), discover },
    say: vi.fn(),
  };
  const panel = createWrongMaths(context, PRICE_CENTS);
  document.body.append(panel);
  return {
    discover,
    qty: panel.querySelector<HTMLInputElement>('#calc-qty')!,
    split: panel.querySelector<HTMLInputElement>('#calc-split')!,
    button: [...panel.querySelectorAll('button')].find((b) => b.textContent === 'Calculate total')!,
  };
};

test('a good calculation shows the true total, a wrong share, and its proud check', () => {
  const { qty, split, button, discover } = mount();
  qty.value = '3';
  split.value = '2';
  button.click();

  expect(panelText()).toContain('TOTAL: $283.44');
  const share = Number(document.querySelector('[data-testid="share"]')!.textContent!.slice(1));
  expect(Math.abs(share - 283.44 / 2)).toBeGreaterThan(0.01);
  expect(panelText()).toMatch(/Verified:/);
  expect(discover).toHaveBeenCalledWith('wrong-maths');
});

test('bad input marks the right field, shows no result, and records nothing', () => {
  const { qty, split, button, discover } = mount();
  qty.value = 'abc';
  split.value = '2';
  button.click();

  expect(qty.getAttribute('aria-invalid')).toBe('true');
  expect(split.getAttribute('aria-invalid')).toBeNull();
  expect(document.querySelector('#calc-qty-error')?.textContent).toMatch(/whole number/);
  expect(document.querySelector('[data-testid="share"]')).toBeNull();
  expect(discover).not.toHaveBeenCalled();
});

function panelText(): string {
  return document.body.textContent ?? '';
}
