import { beforeEach, expect, test, vi } from 'vitest';
import type { Progress } from '../core/progress';
import { popups } from './popups';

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
  const cleanup = popups(root, { progress, say });
  const windows = () => [...root.querySelectorAll<HTMLElement>('.bw-window')];
  const fakeClose = () => root.querySelector<HTMLButtonElement>('button.bw-window-fake-close')!;
  return { root, progress, say, cleanup: cleanup!, windows, fakeClose };
}

beforeEach(() => {
  document.body.innerHTML = '';
});

test('starts with one offer window whose fake closes are real × buttons', () => {
  const { windows, fakeClose } = setup();

  expect(windows()).toHaveLength(1);
  expect(windows()[0]!.textContent).toContain('OFFER');
  const fake = fakeClose();
  expect(fake.tagName).toBe('BUTTON');
  expect(fake.type).toBe('button');
  expect(fake.textContent).toBe('×');
  expect(windows()[0]!.querySelector('.bw-window-close')!.textContent).toBe('Close this window');
});

test('a fake close opens a different offer and records the bug', () => {
  const { progress, windows, fakeClose } = setup();

  fakeClose().click();

  expect(windows()).toHaveLength(2);
  expect(progress.discover).toHaveBeenCalledWith('popups');
  const titles = windows().map((w) => w.querySelector('.bw-window-title')!.textContent);
  expect(new Set(titles).size).toBe(titles.length);
  for (const title of titles) expect(title).toContain('OFFER');
});

test('never more than six windows; a fake close at six is harmless and funny', () => {
  const { windows, fakeClose } = setup();

  for (let i = 0; i < 15; i += 1) fakeClose().click();

  expect(windows().length).toBeLessThanOrEqual(6);
  expect(windows()).toHaveLength(6);
  expect(windows()[0]!.querySelector('.bw-popup-note')!.textContent).toMatch(/decorative/);
});

test('every window closes with its real button, focus lands somewhere sensible, none reappear', () => {
  const { root, windows, fakeClose } = setup();

  fakeClose().click();
  fakeClose().click();
  expect(windows()).toHaveLength(3);

  while (windows().length > 0) {
    windows()[0]!.querySelector<HTMLButtonElement>('.bw-window-close')!.click();
    expect(document.activeElement).not.toBe(document.body);
  }
  expect(windows()).toHaveLength(0);
  // Last landing spot is the offers region itself.
  expect(document.activeElement).toBe(root.querySelector('.bw-popups'));
});

test('cleanup removes every offer window', () => {
  const { root, windows, fakeClose, cleanup } = setup();

  fakeClose().click();
  expect(windows()).toHaveLength(2);
  cleanup();
  expect(root.querySelectorAll('.bw-window')).toHaveLength(0);
});
