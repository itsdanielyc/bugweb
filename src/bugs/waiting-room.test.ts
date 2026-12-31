import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Context } from '../core/view';
import { createWaitingRoom } from './waiting-room';

function fakeContext(discover: Context['progress']['discover']): Context {
  return {
    progress: {
      found: () => [],
      discover,
      onDiscover: () => () => {},
      reset: () => {},
    },
    say: () => {},
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('the queue gets worse, records the bug once, and cleanup stops it', () => {
  const discover = vi.fn();
  const root = document.createElement('div');
  const cleanup = createWaitingRoom(() => {})(root, fakeContext(discover));

  const ahead = root.querySelector<HTMLElement>('[data-testid="ahead"]')!;
  const bar = root.querySelector<HTMLElement>('[role="progressbar"]')!;
  const before = Number(ahead.textContent);
  const widthBefore = Number(bar.getAttribute('aria-valuenow'));

  vi.advanceTimersByTime(1800);
  expect(Number(ahead.textContent)).toBeGreaterThan(before);
  expect(Number(bar.getAttribute('aria-valuenow'))).toBeLessThan(widthBefore);
  expect(discover).toHaveBeenCalledTimes(1);
  expect(discover).toHaveBeenCalledWith('waiting-room');

  (cleanup as (() => void) | undefined)?.();
  const stoppedAt = ahead.textContent;
  vi.advanceTimersByTime(10_000);
  expect(ahead.textContent).toBe(stoppedAt);
});
