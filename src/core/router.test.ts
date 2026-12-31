import { afterEach, expect, test, vi } from 'vitest';
import { createProgress } from './progress';
import { startRouter } from './router';

const context = { progress: createProgress(), say: () => {} };
const page = (text: string, cleanup?: () => void) => ({
  title: text,
  view: (root: HTMLElement) => {
    root.textContent = text;
    return cleanup;
  },
});

let stop = () => {};
afterEach(() => {
  stop();
  location.hash = '';
});

const go = (hash: string) => {
  location.hash = hash;
  window.dispatchEvent(new HashChangeEvent('hashchange'));
};

test('leaving a page cleans it up and shows the next one', () => {
  window.scrollTo = vi.fn();
  const root = document.createElement('div');
  const cleanup = vi.fn();
  stop = startRouter(root, { '': page('home', cleanup), shop: page('shop') }, page('lost'), context);
  expect(root.textContent).toBe('home');

  go('#/shop');
  expect(cleanup).toHaveBeenCalled();
  expect(root.textContent).toBe('shop');
  expect(document.title).toBe('shop');
});

test.each(['#/nowhere', '#/constructor'])('an unknown address shows the fallback: %s', (hash) => {
  window.scrollTo = vi.fn();
  const root = document.createElement('div');
  stop = startRouter(root, { '': page('home') }, page('lost'), context);
  go(hash);
  expect(root.textContent).toBe('lost');
});
