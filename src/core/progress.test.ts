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

test('change listeners hear discoveries and resets until unsubscribed', () => {
  const progress = createProgress();
  const listener = vi.fn();
  const off = progress.onChange(listener);
  progress.discover('helper');
  progress.reset();
  off();
  progress.discover('popups');
  expect(listener).toHaveBeenCalledTimes(2);
});

test('finale flag survives a reload and reset clears it', () => {
  const progress = createProgress();
  expect(progress.hasSeenFinale()).toBe(false);
  progress.markFinaleSeen();
  expect(createProgress().hasSeenFinale()).toBe(true);
  progress.reset();
  expect(createProgress().hasSeenFinale()).toBe(false);
});

test('still works when the browser blocks storage', () => {
  const progress = createProgress(() => {
    throw new Error('blocked');
  });
  progress.discover('popups');
  expect(progress.found()).toEqual(['popups']);
});

test('a bug found in another tab is kept, and shows up here', () => {
  const here = createProgress();
  const changed = vi.fn();
  here.onChange(changed);
  const other = createProgress();
  other.discover('megastore');
  here.discover('helper');
  expect(createProgress().found()).toEqual(['helper', 'megastore']);

  other.reset();
  other.discover('popups');
  other.markFinaleSeen();
  changed.mockClear();
  window.dispatchEvent(new StorageEvent('storage', { key: 'bugweb.found' }));
  expect(here.found()).toEqual(['popups']);
  expect(here.hasSeenFinale()).toBe(true);
  expect(changed).toHaveBeenCalled();
});
