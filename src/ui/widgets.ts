import { bugIds, bugs } from '../core/catalog';
import type { Fact } from '../core/facts';
import type { Progress } from '../core/progress';

/** Small DOM helper shared by the design pieces. Static copy only. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* ---------- Buttons ---------- */

export type ButtonVariant = 'primary' | 'gold' | 'stop' | 'small' | 'plain';

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bw-btn bw-btn-primary',
  gold: 'bw-btn bw-btn-gold',
  stop: 'bw-btn bw-btn-stop',
  small: 'bw-btn bw-btn-small',
  plain: 'bw-btn',
};

/** A real <button>. Variants: primary, gold, stop (giant), small, plain. */
export function makeButton(
  label: string,
  variant: ButtonVariant = 'plain',
): HTMLButtonElement {
  const button = el('button', variantClass[variant], label);
  button.type = 'button';
  return button;
}

/* ---------- In-page window ---------- */

export interface WindowOptions {
  title: string;
  /** Fake closes: real buttons labelled "×" whose action the caller supplies. */
  fakeCloses?: number;
  /** Called with this window when a fake close is pressed. */
  onFakeClose?: (win: HTMLElement) => void;
  body: HTMLElement[];
}

/**
 * Era in-page window with a grey title bar. The real close is an ordinary
 * button labelled in words ("Close this window") and removes the window.
 * Fake closes are real buttons named "×" too, so keyboard and screen-reader
 * users meet the joke head-on; what they do is up to the caller.
 */
export function makeWindow({ title, fakeCloses = 0, onFakeClose, body }: WindowOptions): HTMLElement {
  const win = el('section', 'bw-window');
  win.setAttribute('aria-label', title);

  const bar = el('div', 'bw-window-bar');
  bar.append(el('span', 'bw-window-title', title));
  for (let i = 0; i < fakeCloses; i += 1) {
    const fakeClose = el('button', 'bw-window-fake-close', '×');
    fakeClose.type = 'button';
    fakeClose.addEventListener('click', () => onFakeClose?.(win));
    bar.append(fakeClose);
  }
  const close = el('button', 'bw-window-close', 'Close this window');
  close.type = 'button';
  close.addEventListener('click', () => win.remove());
  bar.append(close);

  const bodyEl = el('div', 'bw-window-body');
  bodyEl.append(...body);

  win.append(bar, bodyEl);
  return win;
}

/* ---------- Form field ---------- */

export interface FieldOptions {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  type?: string;
}

/** Labelled field with hint/error slots. Error text wires via aria-describedby. */
export function makeField(
  { id, label, hint, error, type = 'text' }: FieldOptions,
): HTMLElement {
  const wrap = el('div', 'bw-field');

  const labelEl = el('label', undefined, label);
  labelEl.htmlFor = id;

  const input = document.createElement('input');
  input.id = id;
  input.name = id;
  input.type = type;
  if (error) input.setAttribute('aria-invalid', 'true');

  const describedBy: string[] = [];
  if (hint) describedBy.push(`${id}-hint`);
  if (error) describedBy.push(`${id}-error`);
  if (describedBy.length) input.setAttribute('aria-describedby', describedBy.join(' '));

  wrap.append(labelEl, input);
  if (hint) {
    const hintEl = el('p', 'bw-field-hint', hint);
    hintEl.id = `${id}-hint`;
    wrap.append(hintEl);
  }
  if (error) {
    const errorEl = el('p', 'bw-field-error', error);
    errorEl.id = `${id}-error`;
    wrap.append(errorEl);
  }
  return wrap;
}

/* ---------- Fact card ---------- */

/**
 * "This really happened" reward, shown as an in-page window when a
 * real-world bug is found. The source is a real link from core/facts.ts.
 */
export function makeFactCard(fact: Fact): HTMLElement {
  const headline = el('h3', 'bw-fact-headline', fact.headline);
  const year = el('p', undefined, `Year: `);
  year.append(el('span', 'bw-fact-year', fact.year));
  const story = el('p', undefined, fact.story);

  const sourceLine = el('p', 'bw-fact-source', 'Source: ');
  const link = el('a', undefined, fact.source.name);
  link.href = fact.source.url;
  link.target = '_blank';
  link.rel = 'noopener';
  sourceLine.append(link);

  const win = makeWindow({
    title: 'THIS REALLY HAPPENED!',
    body: [headline, year, story, sourceLine],
  });
  win.classList.add('bw-fact-window');
  return win;
}

/* ---------- Bug counter + collection ---------- */

/** Header counter: "Bugs found: n of 10". Updates live; returns unsubscribe. */
export function makeBugCounter(progress: Progress): { node: HTMLElement; cleanup: () => void } {
  const pill = el('div', 'bw-counter-pill');
  const render = () => {
    pill.replaceChildren(
      el('span', undefined, 'Bugs found: '),
      el('span', 'bw-count', `${progress.found().length} of ${bugIds.length}`),
    );
  };
  render();
  const cleanup = progress.onDiscover(render);
  return { node: pill, cleanup };
}

/** Collection of all 10 bugs: found titles shown, the rest as "Not found yet". */
export function makeBugCollection(progress: Progress): HTMLElement {
  const wrap = el('div');
  const found = new Set(progress.found());
  if (found.size === 0) {
    wrap.append(
      el(
        'p',
        'bw-empty',
        'No bugs found yet. Every broken thing on this site is listed below once you find it — 10 in all. Happy hunting!',
      ),
    );
  }
  const list = el('ul', 'bw-collection');
  for (const id of bugIds) {
    const item = el('li', undefined, found.has(id) ? bugs[id] : 'Still hiding…');
    item.dataset.found = String(found.has(id));
    list.append(item);
  }
  wrap.append(list);
  return wrap;
}

/* ---------- Visitor counter (design mock) ---------- */

/**
 * Odometer-style visitor counter. The accessible label is deliberately
 * static ("Visitor counter"): the digits may change whatever they like
 * without announcing every change to screen readers.
 */
export function makeVisitorCounter(digits = '0000148'): HTMLElement {
  const wrap = el('div');
  const digitsEl = el('span', 'bw-odometer', digits);
  digitsEl.setAttribute('role', 'img');
  digitsEl.setAttribute('aria-label', 'Visitor counter');
  const caption = el(
    'p',
    'bw-fineprint',
    'You are visitor number (see above). Please do not tap the glass.',
  );
  wrap.append(digitsEl, caption);
  return wrap;
}
