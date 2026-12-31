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

const TICKER =
  '+++ BLIMPTON RELIABILITY SYSTEMS ACHIEVES RECORD UPTIME +++ ' +
  'OUR SERVERS REMAIN UP FOR A SECOND CONSECUTIVE DAY +++ ' +
  'VISITORS WELCOME — PLEASE SIGN THE GUESTBOOK +++ ' +
  'NOW WITH 12,000 SATISFIED CUSTOMERS (APPROXIMATE) +++ ';

function railBox(title: string, body: HTMLElement): HTMLElement {
  const box = el('section', 'bw-rail-box');
  const wrap = el('div', 'bw-box-body');
  wrap.append(body);
  box.append(el('h2', 'bw-box-title', title), wrap);
  return box;
}

/**
 * Shared page frame: branded header, slow news ticker, left link column,
 * main slot, right news/box column (desktop), and footer. Pages fill `main`.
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

  const ticker = el('div', 'bw-ticker');
  ticker.setAttribute('aria-label', `News: ${TICKER}`);
  // Duplicated so the loop is seamless and a headline is in view at once.
  const tickerInner = el('span', 'bw-ticker-inner', TICKER + TICKER);
  tickerInner.setAttribute('aria-hidden', 'true');
  ticker.append(tickerInner);

  /* Left column: main menu, bug counter note, badges. */
  const railLeft = el('aside', 'bw-rail bw-rail-left');
  railLeft.setAttribute('aria-label', 'Site menu');
  const menuList = el('ul', 'bw-rail-links');
  for (const item of NAV) {
    const a = el('a', undefined, item.label);
    a.href = item.href;
    if (item.name === active) a.setAttribute('aria-current', 'page');
    const li = el('li');
    li.append(a);
    menuList.append(li);
  }
  railLeft.append(railBox('MAIN MENU', menuList));

  const bugsBody = el('div');
  bugsBody.append(
    el('p', undefined, 'Ten reliability incidents are hidden around this site. Find them all and collect every badge.'),
    el('p', 'bw-fineprint', 'Counter at top right keeps score. Service is free.'),
  );
  railLeft.append(railBox('BUG HUNT', bugsBody));

  const badgesBody = el('div', 'bw-badges');
  for (const badge of ['Y2K READY!', 'BEST VIEWED 800 × 600', 'HTML 4.01', 'UPTIME SINCE 1999*']) {
    badgesBody.append(el('span', 'bw-badge', badge));
  }
  railLeft.append(railBox('CERTIFIED', badgesBody));

  const main = el('main', 'bw-main');
  main.id = 'bw-main';
  main.tabIndex = -1;
  skip.addEventListener('click', () => main.focus());

  /* Right column: news, contents, advertisement. */
  const railRight = el('aside', 'bw-rail bw-rail-right');
  railRight.setAttribute('aria-label', 'News and notices');

  const newsBody = el('div');
  newsBody.append(el('p', undefined, 'Blimpton servers pass inspection for the fourth year running. Full report available on request.'), el('p', 'bw-fineprint', 'Posted 09:14, server time.'));
  railRight.append(railBox('LATEST NEWS', newsBody));

  const contentsList = el('ul', 'bw-rail-links');
  const contents: [string, string][] = [
    ['#/shop', 'Megastore'],
    ['#/signup', 'Join Blimpton'],
    ['#/contact', 'Contact & map'],
    ['#/about', 'Our history'],
  ];
  for (const [href, label] of contents) {
    const a = el('a', undefined, label);
    a.href = href;
    const li = el('li');
    li.append(a);
    contentsList.append(li);
  }
  railRight.append(railBox('SITE CONTENTS', contentsList));

  const adBody = el('div');
  adBody.append(
    el('p', undefined, 'YOUR ADVERTISEMENT HERE'),
    el('p', undefined, 'Reach thousands of satisfied visitors. Rates on request.'),
  );
  railRight.append(railBox('ADVERTISE WITH US', adBody));

  const shell = el('div', 'bw-shell');
  shell.append(railLeft, main, railRight);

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
    'Last updated: Tuesday, some time in 2001, at 11:58 p.m. Server time. ' +
      'Best viewed at 800 × 600.',
  );
  const rights = el(
    'p',
    'bw-fineprint',
    'Copyright © 1999–2001 Blimpton Reliability Systems Ltd. All rights reserved.',
  );
  footer.append(footerLinks, disclaimer, updated, rights);

  frame.append(skip, header, ticker, shell, footer);
  return { node: frame, main, cleanup: counter.cleanup };
}
