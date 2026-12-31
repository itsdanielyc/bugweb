import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Progress } from '../core/progress';
import { visitorCounter } from './visitor-counter';

function setup() {
  document.body.innerHTML = '';
  const root = document.createElement('div');
  document.body.append(root);
  const progress = {
    found: () => [],
    discover: vi.fn(),
    onDiscover: () => () => {},
    reset: vi.fn(),
  } as unknown as Progress;
  const say = vi.fn();
  const cleanup = visitorCounter(root, { progress, say });
  const digits = root.querySelector<HTMLElement>('.bw-odometer')!;
  return { root, say, cleanup: cleanup!, digits };
}

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '';
});

afterEach(() => vi.useRealTimers());

test('starts normal, then jumps, runs backwards, shows 19100, and gives up in words', () => {
  const { digits } = setup();

  expect(digits.textContent).toBe('0000148');

  vi.advanceTimersByTime(1000);
  expect(digits.textContent).not.toBe('0000148');

  vi.advanceTimersByTime(3000);
  expect(digits.textContent).toContain('19100');

  vi.advanceTimersByTime(3000);
  expect(digits.textContent).toBe('ENOUGH');
});

test('changes at most about once a second and its accessible label never changes', () => {
  const { digits } = setup();
  const label = digits.getAttribute('aria-label');

  vi.advanceTimersByTime(999);
  expect(digits.textContent).toBe('0000148');

  vi.advanceTimersByTime(1);
  expect(digits.textContent).toBe('0000149');
  expect(digits.getAttribute('aria-label')).toBe(label);

  vi.advanceTimersByTime(7000);
  expect(digits.getAttribute('aria-label')).toBe(label);
});

test('cleanup stops the counter', () => {
  const { digits, cleanup } = setup();

  vi.advanceTimersByTime(2000);
  const settled = digits.textContent;
  cleanup();
  vi.advanceTimersByTime(10_000);
  expect(digits.textContent).toBe(settled);
});

test('Hoot remarks on 19100 once', () => {
  const { say } = setup();
  vi.advanceTimersByTime(20_000);
  expect(say).toHaveBeenCalledTimes(1);
  expect(say).toHaveBeenCalledWith(expect.stringContaining('acceptable'));
});
