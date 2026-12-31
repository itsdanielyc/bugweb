import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Context } from '../core/view';
import { meltingMap } from './melting-map';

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

test('Get directions melts the map, gives directions through the lake, and records the bug', () => {
  const discover = vi.fn();
  const root = document.createElement('div');
  const cleanup = meltingMap(root, fakeContext(discover));

  expect(root.textContent).toContain('THE LAKE');
  root.querySelector<HTMLButtonElement>('button')!.click();
  vi.advanceTimersByTime(900);

  expect(root.querySelector('svg')?.getAttribute('aria-label')).toContain('crossing the lake');
  expect(root.textContent).toContain('straight across the lake');
  expect(discover).toHaveBeenCalledWith('melting-map');
  (cleanup as (() => void) | undefined)?.();
});
