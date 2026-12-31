import type { View } from '../core/view';
import { makeCrashScreen } from '../ui/crash';
import { el, makeButton } from '../ui/widgets';
import './scanner-demo.css';

const LINES = [
  'Checking uptime… 100%. Flawless, as expected.',
  'Checking response times… instantaneous. Our monitors are impressed with themselves.',
  'Checking the backup servers… backed up, double-checked, and polished.',
  'Final report: your website is up, reliable, and perf—',
];
const LINE_MS = 700;
const STOP_MS = 900;

/**
 * "Watch the live demo": boastful status lines, then a mid-sentence stop and
 * the pretend crash screen. The crash replaces the page content inside
 * <main> only; its button puts everything back and refocuses this button.
 */
export const scannerDemo: View = (root, { progress, say }) => {
  const button = makeButton('Watch the live demo', 'primary');

  const panel = el('div', 'bw-scanner-panel');
  panel.hidden = true;
  const lines = el('ul', 'bw-scanner-lines');
  lines.setAttribute('aria-live', 'polite');
  panel.append(el('p', 'bw-scanner-title', 'Live demo — Blimpton monitoring in action'), lines);
  root.append(button, panel);

  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };
  const stopTimers = () => {
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
  };

  let running = false;
  let crashed = false;
  let saved: Node[] = [];
  // Resolved lazily and cached: once the crash has replaced main's children
  // this view's own nodes are detached, so closest('main') would fail then.
  let hostEl: HTMLElement | null = null;
  const host = (): HTMLElement =>
    (hostEl ??= root.closest('main') ?? root.parentElement ?? root);

  const restore = () => {
    if (!crashed) return;
    crashed = false;
    host().replaceChildren(...saved);
    saved = [];
    running = false;
    button.removeAttribute('aria-disabled');
    panel.hidden = true;
    lines.replaceChildren();
    button.focus();
  };

  const showCrash = () => {
    if (crashed) return;
    crashed = true;
    const screen = makeCrashScreen(restore);
    const target = host();
    saved = [...target.childNodes];
    target.replaceChildren(screen);
    progress.discover('scanner-demo');
    say('The demonstration has concluded. Flawlessly, apart from that.');
    screen.querySelector<HTMLButtonElement>('button')?.focus();
  };

  const addLine = (text: string) => lines.append(el('li', undefined, text));

  button.addEventListener('click', () => {
    if (running || crashed) return;
    running = true;
    // Not `disabled`, which would throw away the keyboard's place on the page.
    button.setAttribute('aria-disabled', 'true');
    lines.replaceChildren();
    panel.hidden = false;
    say('Witness our monitoring at its most flawless.');

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) {
      for (const line of LINES) addLine(line);
      later(showCrash, 1200);
    } else {
      LINES.forEach((line, i) => later(() => addLine(line), (i + 1) * LINE_MS));
      later(showCrash, LINES.length * LINE_MS + STOP_MS);
    }
  });

  return () => {
    stopTimers();
    running = false;
    if (crashed) restore();
    panel.remove();
  };
};
