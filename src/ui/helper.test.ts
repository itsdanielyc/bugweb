import { beforeEach, expect, test, vi } from 'vitest';
import { createProgress } from '../core/progress';
import { makeHelper } from './helper';

Object.defineProperty(window, 'matchMedia', {
  configurable: true,
  writable: true,
  value: (query: string) => ({ matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {} }),
});

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
});

const dismissOf = (node: HTMLElement) =>
  [...node.querySelectorAll('button')].find((b) => b.textContent === 'Dismiss Professor Hoot')!;

test('first dismissal wins a hurt remark; the second dismisses until shown again', () => {
  const progress = createProgress();
  const helper = makeHelper('hello', progress);
  document.body.append(helper.node);

  dismissOf(helper.node).click();
  expect(helper.node.isConnected).toBe(true);
  expect(helper.node.textContent).toContain('withdraw to my office');
  expect(progress.found()).toEqual(['helper']);

  dismissOf(helper.node).click();
  expect(helper.node.isConnected).toBe(false);
  expect(makeHelper('back yet?', progress).dismissed()).toBe(true);

  helper.say('are you there?');
  expect(helper.node.isConnected).toBe(false);

  const show = document.createElement('button');
  show.id = 'bw-show-helper';
  document.body.append(show);
  show.click();
  expect(helper.node.isConnected).toBe(true);
  expect(helper.dismissed()).toBe(false);
});

test('dismissal still works when storage is blocked', () => {
  const real = window.localStorage;
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      getItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('blocked'); },
      removeItem: () => { throw new Error('blocked'); },
    },
  });
  try {
    const helper = makeHelper('hello', createProgress());
    document.body.append(helper.node);
    dismissOf(helper.node).click();
    dismissOf(helper.node).click();
    expect(helper.dismissed()).toBe(true);
    expect(helper.node.isConnected).toBe(false);
  } finally {
    Object.defineProperty(window, 'localStorage', { configurable: true, value: real });
    vi.restoreAllMocks();
  }
});

test('on a phone he starts closed, with a sign that he has something to say', () => {
  const spy = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
  try {
    const { node } = makeHelper('hello', createProgress());
    expect(node.dataset.open).toBe('false');
    expect(node.dataset.unread).toBe('true');
  } finally {
    spy.mockRestore();
  }
});
