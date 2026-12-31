import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { bugIds } from '../core/catalog';
import { createProgress } from '../core/progress';
import { createRewards } from './rewards';

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  document.body.innerHTML = '';
});
afterEach(() => vi.useRealTimers());

const card = () => document.querySelector('.bw-rewards .bw-window');
const close = () => card()?.querySelector<HTMLButtonElement>('.bw-window-close')?.click();

test('a discovery waits a second, then shows its fact card until escaped', () => {
  const progress = createProgress();
  createRewards(progress);
  progress.discover('placeholder');
  vi.advanceTimersByTime(999);
  expect(card()).toBeNull();
  vi.advanceTimersByTime(1);
  expect(card()?.getAttribute('aria-label')).toContain('THIS REALLY HAPPENED');
  expect(card()?.querySelector('a')?.getAttribute('href')).toContain('hollywoodreporter.com');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(card()).toBeNull();
});

test('the bug without a fact gets a short BUG FOUND window', () => {
  const progress = createProgress();
  createRewards(progress);
  progress.discover('popups');
  vi.advanceTimersByTime(1000);
  expect(card()?.getAttribute('aria-label')).toBe('BUG FOUND');
  expect(card()?.textContent).toContain('The popup that had friends');
});

test('close-together discoveries queue and the tenth close fires once', () => {
  const progress = createProgress();
  const onAllFound = vi.fn();
  createRewards(progress, onAllFound);
  for (const id of bugIds) progress.discover(id);
  vi.advanceTimersByTime(1000);
  for (let i = 0; i < bugIds.length; i += 1) {
    expect(card()).not.toBeNull();
    close();
    expect(card()).toBeNull();
    vi.advanceTimersByTime(1000);
  }
  expect(card()).toBeNull();
  expect(onAllFound).toHaveBeenCalledTimes(1);
});

test('starting again puts away the card of a forgotten bug, so finding it earns a new one', () => {
  const progress = createProgress();
  const onAllFound = vi.fn();
  createRewards(progress, onAllFound);
  progress.discover('popups');
  vi.advanceTimersByTime(1000);
  expect(card()).not.toBeNull();
  progress.reset();
  expect(card()).toBeNull();
  progress.discover('popups');
  vi.advanceTimersByTime(1000);
  expect(card()).not.toBeNull();
  expect(onAllFound).not.toHaveBeenCalled();
});
