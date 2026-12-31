import type { Progress } from '../core/progress';
import { el, makeBugCounter, makeButton } from './widgets';

const LOGO_SVG = `<svg viewBox="0 0 48 48" role="img" aria-label="Blimpton shield logo" xmlns="http://www.w3.org/2000/svg">
  <path d="M24 3 L42 8 V24 C42 35 34 42 24 45 C14 42 6 35 6 24 V8 Z" fill="#ffffff" stroke="#b8860b" stroke-width="3"/>
  <text x="24" y="32" text-anchor="middle" font-family="Verdana, Geneva, sans-serif" font-size="24" font-weight="bold" fill="#0b2e6f">B</text>
  <circle cx="18" cy="13" r="2.2" fill="#b8860b"/>
  <circle cx="30" cy="13" r="2.2" fill="#b8860b"/>
</svg>`;

const NAV: { name: string; label: string; href: string }[] = [
  { name: '', label: 'Home', href: '#/' },
  { name: 'shop', label: 'Shop', href: '#/shop' },
  { name: 'signup', label: 'Sign up', href: '#/signup' },
  { name: 'contact', label: 'Contact', href: '#/contact' },
  { name: 'about', label: 'About us', href: '#/about' },
];

/**
 * Shared page frame: header with logo and bug counter, pipe-separated
 * navigation, main slot and footer. Pages fill `main` via `frame.main`.
 */
export function makeFrame(
  active: string,
  progress: Progress,
): { node: HTMLElement; main: HTMLElement; cleanup: () => void } {
  const frame = el('div', 'bw-frame');

  const skip = makeButton('Skip to main content', 'small');
  skip.className = 'bw-skip';

  const header = el('header', 'bw-header');

  const top = el('div', 'bw-header-top');
  const logo = el('div', 'bw-logo');
  const mark = el('div', 'bw-logo-mark');
  mark.innerHTML = LOGO_SVG;
  const wordmarkWrap = el('div');
  wordmarkWrap.append(
    el('div', 'bw-wordmark', 'BLIMPTON RELIABILITY SYSTEMS'),
    el('div', 'bw-tagline', 'We keep websites up. Usually. Est. 1999.'),
  );
  logo.append(mark, wordmarkWrap);

  const counter = makeBugCounter(progress);
  top.append(logo, counter.node);
  header.append(top);

  const nav = el('nav', 'bw-nav');
  nav.setAttribute('aria-label', 'Main navigation');
  NAV.forEach((item, index) => {
    if (index > 0) {
      const sep = el('span', 'bw-nav-sep', '|');
      sep.setAttribute('aria-hidden', 'true');
      nav.append(sep);
    }
    const link = el('a', undefined, item.label);
    link.href = item.href;
    if (item.name === active) link.setAttribute('aria-current', 'page');
    nav.append(link);
  });
  header.append(nav);

  const main = el('main', 'bw-main');
  main.id = 'bw-main';
  main.tabIndex = -1;
  skip.addEventListener('click', () => main.focus());

  const footer = el('footer', 'bw-footer');
  const footerLinks = el('nav', 'bw-footer-links');
  footerLinks.setAttribute('aria-label', 'Footer');
  for (const item of NAV) {
    const link = el('a', undefined, item.label);
    link.href = item.href;
    footerLinks.append(link);
  }
  const showHelper = makeButton('Show Professor Hoot', 'small');
  showHelper.id = 'bw-show-helper';
  footerLinks.append(showHelper);

  const disclaimer = el(
    'p',
    'bw-disclaimer',
    'Parody website: Blimpton is invented, the shop and sign-up are pretend, ' +
      'and nothing you type leaves your browser. There is always a real way out.',
  );
  const updated = el(
    'p',
    'bw-fineprint',
    'Last updated: Tuesday, some time in 2001, at 11:58 p.m. (server time, which is also wrong). ' +
      'Best viewed at 800 × 600 with the lights dimmed.',
  );
  const rights = el(
    'p',
    'bw-fineprint',
    'Copyright © 1999–2001 Blimpton Reliability Systems Ltd. All rights reserved, including the right to be down.',
  );
  footer.append(footerLinks, disclaimer, updated, rights);

  frame.append(skip, header, main, footer);
  return { node: frame, main, cleanup: counter.cleanup };
}
