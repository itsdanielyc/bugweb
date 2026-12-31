import { el, makeButton } from './widgets';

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

/**
 * The cartoon helper: owl plus speech balloon. On wide screens the balloon
 * starts open; on narrow screens Hoot starts small (owl only, bottom corner)
 * and the balloon opens on tap or when he has something to say. Dismissal is a
 * normal button; the footer's "Show Professor Hoot" button brings him back.
 */
export function makeHelper(message: string): {
  node: HTMLElement;
  say: (message: string) => void;
} {
  const node = el('aside', 'bw-helper');
  node.setAttribute('aria-label', 'Professor Hoot, site helper');
  const narrow = window.matchMedia('(max-width: 640px)').matches;
  node.dataset.open = narrow ? 'false' : 'true';

  const balloon = el('div', 'bw-balloon');
  balloon.id = 'bw-helper-balloon';
  const name = el('p', 'bw-helper-names', 'Professor Hoot says:');
  const text = el('p', undefined, message);
  const dismiss = makeButton('Dismiss Professor Hoot', 'small');
  dismiss.className += ' bw-helper-dismiss';
  dismiss.addEventListener('click', () => node.remove());
  balloon.append(name, text, dismiss);

  const toggle = el('button', 'bw-helper-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', String(node.dataset.open === 'true'));
  toggle.setAttribute('aria-controls', 'bw-helper-balloon');
  toggle.setAttribute('aria-label', 'Professor Hoot says — show or hide his message');
  const owl = el('div', 'bw-helper-owl');
  owl.innerHTML = OWL_SVG;
  toggle.append(owl);
  toggle.addEventListener('click', () => {
    const open = node.dataset.open !== 'true';
    node.dataset.open = String(open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  const row = el('div', 'bw-helper-row');
  row.append(balloon, toggle);
  node.append(row);

  const show = () => {
    node.dataset.open = 'true';
    toggle.setAttribute('aria-expanded', 'true');
    if (!node.isConnected) document.body.append(node);
  };
  const onShow = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (target?.id === 'bw-show-helper') show();
  };
  document.addEventListener('click', onShow);

  const say = (message: string) => {
    text.textContent = message;
    if (node.isConnected) show();
  };

  return { node, say };
}
