import type { Progress } from '../core/progress';
import { el, makeButton } from './widgets';
import './helper.css';

/* Professor Hoot: original owl assistant (SVG, drawn for this site).
   Round body, spectacles, bow tie and clipboard. No real character is copied. */
const OWL_SVG = `<svg viewBox="0 0 96 112" role="img" aria-label="Professor Hoot, a bespectacled owl holding a clipboard" xmlns="http://www.w3.org/2000/svg">
  <path d="M22 30 L14 8 L34 20 Z" fill="#33527d"/>
  <path d="M74 30 L82 8 L62 20 Z" fill="#33527d"/>
  <ellipse cx="48" cy="58" rx="34" ry="40" fill="#33527d"/>
  <ellipse cx="48" cy="72" rx="20" ry="24" fill="#dbe6f2"/>
  <circle cx="34" cy="42" r="12" fill="#ffffff"/>
  <circle cx="62" cy="42" r="12" fill="#ffffff"/>
  <circle cx="34" cy="42" r="5" fill="#14263f"/>
  <circle cx="62" cy="42" r="5" fill="#14263f"/>
  <circle cx="36" cy="40" r="1.6" fill="#ffffff"/>
  <circle cx="64" cy="40" r="1.6" fill="#ffffff"/>
  <circle cx="34" cy="42" r="11" fill="none" stroke="#0b2e6f" stroke-width="2.5"/>
  <circle cx="62" cy="42" r="11" fill="none" stroke="#0b2e6f" stroke-width="2.5"/>
  <path d="M45 42 L51 42" stroke="#0b2e6f" stroke-width="2.5"/>
  <path d="M44 54 L52 54 L48 62 Z" fill="#e8a33d"/>
  <path d="M48 84 L36 78 L36 90 Z" fill="#b00020"/>
  <path d="M48 84 L60 78 L60 90 Z" fill="#b00020"/>
  <circle cx="48" cy="84" r="3.5" fill="#7d0018"/>
  <rect x="66" y="62" width="20" height="26" rx="2" fill="#ffffff" stroke="#14263f" stroke-width="2"/>
  <path d="M70 70 L82 70 M70 76 L82 76 M70 82 L79 82" stroke="#3d526e" stroke-width="2"/>
  <path d="M30 98 L24 104 M38 100 L34 106 M66 98 L72 104 M58 100 L62 106" stroke="#e8a33d" stroke-width="3" stroke-linecap="round"/>
</svg>`;

const helperKey = 'bugweb.helper-state';
const hurtRemark =
  'Oh. Very well. I shall withdraw to my office and continue watching from there, ' +
  'which is what I was doing anyway. Everything is running correctly.';

/**
 * The cartoon helper: owl plus speech balloon. On wide screens the balloon
 * starts open; on phones he starts closed (owl only) so he never covers a
 * page's main control, and a remark waits inside until the owl is tapped.
 * When opened on a phone he sits above the fixed STOP strip (helper.css).
 * The first "Dismiss Professor Hoot" only wins him a
 * hurt remark (and records the helper bug); the next press dismisses him
 * for every page and across reloads until the footer brings him back.
 */
export function makeHelper(
  message: string,
  progress: Progress,
): {
  node: HTMLElement;
  say: (message: string) => void;
  dismissed: () => boolean;
} {
  let memory: string | null = null;
  const loadState = (): string | null => {
    try {
      return window.localStorage.getItem(helperKey) ?? memory;
    } catch {
      return memory;
    }
  };
  const saveState = (value: string | null) => {
    memory = value;
    try {
      if (value === null) window.localStorage.removeItem(helperKey);
      else window.localStorage.setItem(helperKey, value);
    } catch {
      // Storage is blocked; the in-memory copy above still applies.
    }
  };

  // Only the real dismissal is remembered across reloads; the warning
  // given on a first press lasts for this visit only.
  let dismissedState = loadState() === 'dismissed';
  let warned = false;

  const isNarrow = () => window.matchMedia('(max-width: 640px)').matches;

  const node = el('aside', 'bw-helper');
  node.setAttribute('aria-label', 'Professor Hoot, site helper');

  const balloon = el('div', 'bw-balloon');
  balloon.id = 'bw-helper-balloon';
  const name = el('p', 'bw-helper-names', 'Professor Hoot says:');
  const text = el('p', undefined, message);

  const toggle = el('button', 'bw-helper-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', 'bw-helper-balloon');
  toggle.setAttribute('aria-label', 'Professor Hoot says — show or hide his message');
  const owl = el('div', 'bw-helper-owl');
  owl.innerHTML = OWL_SVG;
  const badge = el('span', 'bw-helper-badge', '!');
  badge.setAttribute('aria-hidden', 'true');
  toggle.append(owl, badge);

  const setOpen = (open: boolean) => {
    node.dataset.open = String(open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) node.dataset.unread = 'false';
  };
  setOpen(!isNarrow());
  // On a phone he starts closed with a greeting waiting: show the sign.
  node.dataset.unread = String(isNarrow());

  const dismissButton = makeButton('Dismiss Professor Hoot', 'small');
  dismissButton.className += ' bw-helper-dismiss';
  dismissButton.addEventListener('click', () => {
    // After "Start again" his bug must be there to find once more.
    if (!warned || !progress.found().includes('helper')) {
      warned = true;
      text.textContent = hurtRemark;
      setOpen(true);
      progress.discover('helper');
      return;
    }
    saveState('dismissed');
    hide();
  });
  balloon.append(name, text, dismissButton);

  toggle.addEventListener('click', () => setOpen(node.dataset.open !== 'true'));

  const row = el('div', 'bw-helper-row');
  row.append(balloon, toggle);
  node.append(row);

  const hide = () => {
    dismissedState = true;
    node.remove();
  };
  const show = () => {
    dismissedState = false;
    if (!node.isConnected) document.body.append(node);
    setOpen(!isNarrow());
  };
  document.addEventListener('click', (event) => {
    if ((event.target as HTMLElement | null)?.id === 'bw-show-helper') {
      saveState(null);
      show();
    }
  });
  // Another open tab dismissed him or brought him back: follow it.
  window.addEventListener('storage', (event) => {
    if (event.key !== helperKey) return;
    memory = event.newValue;
    if (event.newValue === 'dismissed') hide();
    else show();
  });

  const say = (next: string) => {
    text.textContent = next;
    if (dismissedState) return;
    if (!node.isConnected) document.body.append(node);
    if (!isNarrow()) setOpen(true);
    else if (node.dataset.open !== 'true') node.dataset.unread = 'true';
  };

  return { node, say, dismissed: () => dismissedState };
}
