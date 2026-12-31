import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Progress } from '../core/progress';
import { scannerDemo } from './scanner-demo';

function setup() {
  document.body.innerHTML = '';
  const header = document.createElement('header');
  header.textContent = 'Site header stays put';
  const main = document.createElement('main');
  const hero = document.createElement('div');
  const other = document.createElement('p');
  other.textContent = 'Page content';
  hero.append(other);
  main.append(hero);
  document.body.append(header, main);

  const progress = {
    found: () => [],
    discover: vi.fn(),
    onDiscover: () => () => {},
    reset: vi.fn(),
  } as unknown as Progress;
  const say = vi.fn();
  const cleanup = scannerDemo(hero, { progress, say });
  const button = hero.querySelector<HTMLButtonElement>('button')!;
  return { header, main, hero, progress, say, cleanup: cleanup!, button };
}

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '';
});

afterEach(() => vi.useRealTimers());

test('status lines appear one by one, then the crash replaces only main', () => {
  const { header, main, hero, progress, button } = setup();

  button.click();
  expect(hero.querySelectorAll('.bw-scanner-lines li')).toHaveLength(0);

  vi.advanceTimersByTime(700);
  expect(hero.querySelectorAll('.bw-scanner-lines li')).toHaveLength(1);

  vi.advanceTimersByTime(1400);
  expect(hero.querySelectorAll('.bw-scanner-lines li')).toHaveLength(3);

  vi.advanceTimersByTime(700);
  const lines = [...hero.querySelectorAll('.bw-scanner-lines li')];
  expect(lines).toHaveLength(4);
  expect(lines[3]!.textContent).toContain('perf—');
  expect(main.querySelector('.bw-crash')).toBeNull();

  vi.advanceTimersByTime(900);
  const crash = main.querySelector('.bw-crash');
  expect(crash).not.toBeNull();
  expect(crash!.querySelector('h1')!.textContent).toMatch(/problem has been detected/i);
  expect(main.contains(hero)).toBe(false);
  expect(document.body.contains(header)).toBe(true);
  expect(progress.discover).toHaveBeenCalledWith('scanner-demo');
});

test('returning from the crash restores the page, refocuses the button, and a second run works', () => {
  const { main, hero, button } = setup();

  button.click();
  vi.advanceTimersByTime(3700);
  expect(main.querySelector('.bw-crash')).not.toBeNull();

  const back = [...main.querySelectorAll('button')].find((b) => b.textContent?.startsWith('Return'))!;
  back.click();
  expect(main.querySelector('.bw-crash')).toBeNull();
  expect(main.contains(hero)).toBe(true);
  expect(hero.textContent).toContain('Page content');
  expect(document.activeElement).toBe(button);
  expect(button.disabled).toBe(false);

  button.click();
  vi.advanceTimersByTime(3700);
  expect(main.querySelector('.bw-crash')).not.toBeNull();
});

test('clicking repeatedly does not start two demos', () => {
  const { main, hero, button } = setup();

  button.click();
  button.click();
  button.click();
  vi.advanceTimersByTime(10_000);

  expect(hero.querySelectorAll('.bw-scanner-panel')).toHaveLength(1);
  expect(main.querySelectorAll('.bw-crash')).toHaveLength(1);
});

test('cleanup stops the demo and restores the page if the crash is showing', () => {
  const { main, hero, button, cleanup } = setup();

  button.click();
  vi.advanceTimersByTime(3700);
  expect(main.querySelector('.bw-crash')).not.toBeNull();

  cleanup();
  expect(main.querySelector('.bw-crash')).toBeNull();
  expect(main.contains(hero)).toBe(true);

  vi.advanceTimersByTime(10_000);
  expect(main.querySelector('.bw-crash')).toBeNull();
});

test('cleanup mid-demo leaves no crash behind', () => {
  const { main, button, cleanup } = setup();

  button.click();
  vi.advanceTimersByTime(700);
  cleanup();
  vi.advanceTimersByTime(10_000);
  expect(main.querySelector('.bw-crash')).toBeNull();
});
