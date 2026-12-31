import type { View } from '../core/view';
import { el, makeWindow } from '../ui/widgets';
import './popups.css';

const MAX_WINDOWS = 6;

const OFFERS = [
  {
    title: 'SPECIAL OFFER',
    body: [
      'CONGRATULATIONS! You are visitor number 148 today. Claim your introductory reliability package now.',
      'Introductory packages from $94.48. See the Megastore for details.',
    ],
  },
  {
    title: 'SPECIAL OFFER — RELIABILITY BONUS',
    body: [
      'Our monitors have personally polished this offer until it shines.',
      'Bonus reliability included at no extra charge. Charge applies.',
    ],
  },
  {
    title: 'LIMITED OFFER, UNLIMITED CONFIDENCE',
    body: [
      'Act within the next hour, day, or thereabouts.',
      'Confidence included at no additional cost whatsoever.',
    ],
  },
  {
    title: 'AN OFFER YOU CAN TRUST US ABOUT',
    body: [
      'Written in glorious dependable lettering.',
      'Trust is our middle name. Our other middle name is also trust.',
    ],
  },
  {
    title: 'GREAT OFFER, GREAT UPTIME',
    body: [
      'Two great things for the price of one great thing.',
      'Uptime of this offer guaranteed while stocks last.',
    ],
  },
  {
    title: 'FINAL* OFFER',
    body: ['*Final until the next offer.', 'Please admire the shine on this one.'],
  },
];

/**
 * The special-offer window whose × buttons are decorative only: pressing one
 * opens another offer instead. The labelled "Close this window" button is
 * the real way out, and focus lands somewhere sensible when it is used.
 */
export const popups: View = (root, { progress, say }) => {
  const wrap = el('div', 'bw-popups');
  wrap.tabIndex = -1;
  root.append(wrap);

  let nextOffer = 0;
  let saidHello = false;
  let saidFull = false;

  const openWindows = () => [...wrap.querySelectorAll<HTMLElement>('.bw-window')];

  const addOffer = () => {
    const offer = OFFERS[nextOffer % OFFERS.length]!;
    nextOffer += 1;
    const win = makeWindow({
      title: offer.title,
      fakeCloses: 3,
      onFakeClose: handleFakeClose,
      body: offer.body.map((text) => el('p', undefined, text)),
    });
    // makeWindow's own close handler was registered first and removes the
    // window; ours runs second and puts keyboard focus somewhere sensible.
    win.querySelector('.bw-window-close')?.addEventListener('click', () => {
      const remaining = openWindows();
      const fallback =
        remaining[remaining.length - 1]?.querySelector<HTMLElement>('.bw-window-close') ?? wrap;
      fallback.focus();
    });
    wrap.append(win);
  };

  const handleFakeClose = (win: HTMLElement) => {
    if (openWindows().length >= MAX_WINDOWS) {
      const bodyEl = win.querySelector('.bw-window-body');
      if (bodyEl && !win.querySelector('.bw-popup-note')) {
        bodyEl.append(
          el('p', 'bw-popup-note', 'Our offers department thanks you for your interest in every offer.'),
        );
      }
      if (!saidFull) {
        saidFull = true;
        say('Six offers suffice. Even enthusiasm must rest.');
      }
      return;
    }
    addOffer();
    progress.discover('popups');
    if (!saidHello) {
      saidHello = true;
      say('Another offer arrives. How attentive of us.');
    }
  };

  addOffer();

  return () => wrap.remove();
};
