import { beforeEach, expect, test, vi } from 'vitest';
import { createProgress } from './progress';

beforeEach(() => localStorage.clear());

test('a found bug is announced once and survives a reload', () => {
  const progress = createProgress();
  const listener = vi.fn();
  progress.onDiscover(listener);

  progress.discover('helper');
  progress.discover('helper');

  expect(listener).toHaveBeenCalledTimes(1);
  expect(createProgress().found()).toEqual(['helper']);
});

test('reset forgets everything, also after a reload', () => {
  const progress = createProgress();
  progress.discover('helper');
  progress.reset();
  expect(progress.found()).toEqual([]);
  expect(createProgress().found()).toEqual([]);
});

test.each(['not json', '{"a":1}', '["no-such-bug", 7]', 'null'])('ignores damaged saved data: %s', (saved) => {
  localStorage.setItem('bugweb.found', saved);
  expect(createProgress().found()).toEqual([]);
});

test('still works when the browser blocks storage', () => {
  const progress = createProgress(() => {
    throw new Error('blocked');
  });
  progress.discover('popups');
  expect(progress.found()).toEqual(['popups']);
});
