import { placeholder } from '../bugs/placeholder';
import type { Page, View } from '../core/view';
import { makeCrashScreen } from '../ui/crash';
import { makeFrame } from '../ui/frame';
import { makeHelper } from '../ui/helper';
import {
  el,
  makeBugCollection,
  makeButton,
  makeFactCard,
  makeField,
  makeVisitorCounter,
  makeWindow,
} from '../ui/widgets';

/* Product pictograms: original simple SVG line icons (design artwork). */
const productArt: Record<string, string> = {
  mug: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="20" width="32" height="34" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><path d="M50 28q14 2 10 12t-10 8" fill="none" stroke="#0b2e6f" stroke-width="3"/><path d="M28 14q3-5 0-8M38 14q3-5 0-8" fill="none" stroke="#33527d" stroke-width="2.5"/></svg>`,
  shirt: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M28 10L10 22l8 12 8-5v25h28V29l8 5 8-12-18-12q-8 8-24 0Z" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/></svg>`,
  mousemat: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="22" width="60" height="34" rx="4" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><ellipse cx="40" cy="36" rx="10" ry="7" fill="#ffffff" stroke="#0b2e6f" stroke-width="2.5"/><path d="M40 29v6" stroke="#0b2e6f" stroke-width="2"/></svg>`,
  chair: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M26 8h24v22H26zM24 36h34v8H24z" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><path d="M28 44v12M54 44v12" stroke="#0b2e6f" stroke-width="3"/></svg>`,
  laptop: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="12" width="44" height="32" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><path d="M12 50h56l-4-6H16Z" fill="#ffffff" stroke="#0b2e6f" stroke-width="3"/><text x="40" y="33" text-anchor="middle" font-family="Verdana, sans-serif" font-size="12" font-weight="bold" fill="#0b2e6f">B!</text></svg>`,
  yacht: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M10 46h60l-8 10H20Z" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><path d="M40 8v38M40 12l16 26H40M40 20L28 38h12" fill="none" stroke="#0b2e6f" stroke-width="3"/></svg>`,
};

/* FAKE shop data (design preview). Every price really is $94.48 by design. */
const products = [
  { art: 'mug', name: 'Blimpton Mug', blurb: 'Holds hot drinks and cold truths. Handle on the honour system.' },
  { art: 'shirt', name: 'Reliability T-Shirt', blurb: 'One hundred percent cotton. Zero percent guaranteed.' },
  { art: 'mousemat', name: 'Mouse Mat', blurb: 'For the mouse that has seen things. Smooth, forgiving.' },
  { art: 'chair', name: 'Office Chair', blurb: 'Ergonomic-ish. Squeaks in a reassuring, uptime-adjacent way.' },
  { art: 'laptop', name: 'Blimpton Laptop (2001)', blurb: 'Beige, beloved, slightly warm. Boots eventually.' },
  { art: 'yacht', name: 'The Extremely Long-Named Commemorative Yacht (With Sails)', blurb: 'A yacht. It costs the same as the mug. Do not think about it.' },
  { art: 'mug', name: 'Extremely Long Named Mug', blurb: 'An award-winning name that goes on and on and on and on.' },
];

const mapSvg = `<svg viewBox="0 0 560 300" role="img" aria-label="Pretend map showing a dashed route that crosses a lake" xmlns="http://www.w3.org/2000/svg">
  <rect width="560" height="300" fill="#e8f2e4"/>
  <ellipse cx="330" cy="150" rx="130" ry="62" fill="#9ec9e8" stroke="#33527d" stroke-width="2"/>
  <text x="330" y="155" text-anchor="middle" font-family="Verdana, sans-serif" font-size="16" fill="#0b2e6f">THE LAKE</text>
  <path d="M30 250 L180 170 L300 150 L430 120 L530 60" fill="none" stroke="#ffffff" stroke-width="10"/>
  <path d="M30 250 L180 170 L300 150 L430 120 L530 60" fill="none" stroke="#b00020" stroke-width="3" stroke-dasharray="10 7"/>
  <circle cx="52" cy="240" r="8" fill="#0b2e6f"/>
  <text x="52" y="270" text-anchor="middle" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="#14263f">YOU (ISH)</text>
  <path d="M530 60 l-14 4 6 10Z" fill="#14632f"/>
  <text x="492" y="50" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="#14632f">OFFICE</text>
  <text x="24" y="28" font-family="Verdana, sans-serif" font-size="12" fill="#3d526e">Map not to scale. Lake included at no extra charge.</text>
</svg>`;

const framed =
  (active: string, fill: (main: HTMLElement, context: Parameters<View>[1]) => (() => void) | void): View =>
  (root, context) => {
    const frame = makeFrame(active, context.progress);
    root.append(frame.node);
    const cleanup = fill(frame.main, context);
    const helper = makeHelper('Hello! I am Professor Hoot, Head of Watching. Everything is fine. Probably.');
    document.body.append(helper.node);
    return () => {
      cleanup?.();
      frame.cleanup();
      helper.cleanup();
      helper.node.remove();
    };
  };

const banner = (text: string) => el('p', 'bw-banner', text);

const homeView: View = framed('', (main, context) => {
  const content = el('div');
  const pageWrap = el('div');
  const crashSlot = el('div');

  /* Hero */
  const hero = el('section', 'bw-hero');
  const heroHeading = el('h1', undefined, 'Your website. Up. All the time. Probably.');
  const heroIntro = el(
    'p',
    undefined,
    'Welcome to Blimpton Reliability Systems, the company other companies call when their website has gone quiet. ' +
      'We monitor, we reassure, we occasionally panic in an orderly fashion — so you do not have to.',
  );
  const boasts = el('ul', 'bw-hero-boasts');
  for (const boast of [
    '99.99% uptime guaranteed* (*guarantee measured during uptime)',
    'Our servers have never been down at the same time twice',
    'Support staff awake in at least one timezone',
  ]) {
    boasts.append(el('li', undefined, boast));
  }
  const demoButton = makeButton('Watch the live demo', 'primary');
  /* DESIGN PREVIEW: crash screen takes over the page. Builders own the real crash. */
  demoButton.addEventListener('click', () => {
    pageWrap.hidden = true;
    const back = () => {
      crashSlot.replaceChildren();
      pageWrap.hidden = false;
      demoButton.focus();
    };
    crashSlot.replaceChildren(makeCrashScreen(back));
    window.scrollTo(0, 0);
    crashSlot.querySelector('button')?.focus();
  });
  const heroActions = el('div', 'bw-hero-actions');
  heroActions.append(
    demoButton,
    el('span', 'bw-new-sticker', 'NEW!'),
    el('span', 'bw-fineprint', 'Demo runs flawlessly. Terms apply.'),
  );
  const fineprint = el(
    'p',
    'bw-fineprint',
    'Uptime figures are looked at, nodded at, and framed. Your mileage, like our server clock, may vary.',
  );
  hero.append(heroHeading, heroIntro, boasts, heroActions, fineprint);

  /* Popup window mock (design): fake closes are decorative spans. */
  const offer = makeWindow({
    title: 'SPECIAL OFFER — DO NOT CLOSE (close it, it is fine)',
    fakeCloses: 3,
    body: [
      el('p', undefined, 'CONGRATULATIONS! You are our 148th visitor-ish. Claim your FREE* uptime (*free offer costs $94.48).'),
      el('p', undefined, 'Use the clearly labelled Close button to make me go away. The other ones are just visiting.'),
    ],
  });

  /* Two columns: site contents + counter/testimonials */
  const columns = el('div', 'bw-columns');

  const contents = el('section', 'bw-panel');
  contents.append(el('p', 'bw-panel-title', 'Site Contents — Everything, Linked'));
  const linkList = el('ul', 'bw-linklist');
  const links: [string, string][] = [
    ['#/shop', 'Shop — fine goods at honest prices'],
    ['#/signup', 'Sign up — join 12,000 satisfied members-ish'],
    ['#/contact', 'Contact — find us (map provided)'],
    ['#/about', 'About us — our story, in full'],
    ['#/nowhere', 'A page that does not exist (for collectors)'],
  ];
  for (const [href, label] of links) {
    const a = el('a', undefined, label);
    a.href = href;
    const li = el('li');
    li.append(a);
    linkList.append(li);
  }
  contents.append(linkList);

  const side = el('div');
  const counterPanel = el('section', 'bw-panel');
  counterPanel.append(el('p', 'bw-panel-title', 'Visitor Counter'));
  counterPanel.append(makeVisitorCounter());

  const quotePanel = el('section', 'bw-panel');
  quotePanel.append(el('p', 'bw-panel-title', 'What Our Customers Say'));
  /* FAKE testimonial copy for design. Invented people, invented quotes. */
  const quote = el('blockquote', 'bw-quote');
  quote.append(
    el('p', undefined, '"Since Blimpton took over, our site has been down only on days ending in y. Bliss."'),
  );
  const quoteFooter = el('footer', undefined, '— D. Frobisher, satisfied customer (probably)');
  quote.append(quoteFooter);
  quotePanel.append(quote);
  side.append(counterPanel, quotePanel);
  columns.append(contents, side);

  const badges = el('div', 'bw-badges');
  badges.setAttribute('aria-label', 'Certification badges');
  for (const badge of ['Y2K READY!', 'BEST VIEWED 800 × 600', 'HTML 4.01 (ISH)', 'UPTIME SINCE 1999*']) {
    badges.append(el('span', 'bw-badge', badge));
  }

  /* Fact card sample (FAKE copy in code; builders supply real incidents) */
  const fact = makeFactCard({
    title: 'The demo that died (sample card)',
    body: 'A short, true story will live here when a builder finds a real incident. Until then, this card is showing off its hat.',
    source: 'Builders: put the real incident and its source note here. Real names belong only on fact cards.',
  });

  content.append(hero, offer, columns, badges, fact);

  const collectionPanel = el('section');
  collectionPanel.append(el('h2', undefined, 'Your bug collection'));
  collectionPanel.append(
    el('p', undefined, 'Find all 10 bugs hidden around this site. Found ones tick themselves off here.'),
    makeBugCollection(context.progress),
  );

  pageWrap.append(content, collectionPanel);
  main.append(crashSlot, pageWrap);
});

const shopView: View = framed('shop', (main) => {
  main.append(el('h1', undefined, 'Blimpton Megastore'));
  main.append(banner('Pretend shop: every price is fake, nothing is charged, and nothing ships. Buy 1 keeps buying until the giant STOP button is pressed.'));

  const grid = el('div', 'bw-shop-grid');
  for (const product of products) {
    const card = el('article', 'bw-product');
    const art = el('div', 'bw-product-art');
    art.innerHTML = productArt[product.art] ?? '';
    card.append(art, el('h3', undefined, product.name), el('p', undefined, product.blurb));
    card.append(el('p', 'bw-price', '$94.48'));
    const buy = makeButton('Buy 1', 'primary');
    /* DESIGN PREVIEW: runaway buying is a builder bug; button is presentational here. */
    card.append(buy);
    grid.append(card);
  }
  main.append(grid);

  /* Basket + confident calculator (FAKE worked example for design) */
  const basket = el('section', 'bw-panel');
  basket.append(el('p', 'bw-panel-title', 'Your Basket'));
  basket.append(
    el('p', 'bw-basket-line', 'FAKE PREVIEW — 1 × Blimpton Mug … $94.48'),
    el('p', 'bw-basket-line', 'Delivery … FREE (see calculator)'),
    el('p', 'bw-basket-line', 'Basket empty state: "Your basket is empty. Enjoy it while it lasts."'),
  );
  const stop = makeButton('STOP — stop buying', 'stop');
  basket.append(stop);
  main.append(basket);

  const calc = el('section', 'bw-panel');
  calc.append(el('p', 'bw-panel-title', 'Checkout Calculator'));
  calc.append(
    makeField({ id: 'qty', label: 'How many?', hint: 'Whole numbers only. We will check anyway.' }),
    makeField({ id: 'now', label: 'Delivery speed', hint: 'Express, standard, or eventually.' }),
  );
  /* FAKE wrong total shown for design: builders own the confident maths. */
  const total = el('p', 'bw-calc-total', 'TOTAL: $94.48');
  const calcNote = el(
    'p',
    'bw-fineprint',
    'Total calculated by our award-winning maths department. Delivery is FREE* (*delivery costs $94.48).',
  );
  const checkout = makeButton('Go to pretend checkout', 'primary');
  calc.append(total, calcNote, checkout);
  main.append(calc);
});

const signupView: View = framed('signup', (main) => {
  main.append(el('h1', undefined, 'Sign up'));
  main.append(banner('Pretend sign-up: type anything (or nothing), nothing is sent anywhere, and no real account is created.'));
  const form = el('section');
  form.append(
    makeField({ id: 'su-name', label: 'Full name' }),
    makeField({ id: 'su-email', label: 'Email address', type: 'email' }),
    makeField({ id: 'su-dob', label: 'Date of birth', hint: 'Day, month and year. Any year. Even that one.' }),
    makeField({
      id: 'su-q',
      label: 'Security question',
      hint: 'Leave blank if you like. Blank is a security question now.',
      error: 'Example error look: "Please choose a security question (or do not)."',
    }),
  );
  const submit = makeButton('Create my pretend account', 'primary');
  const items = el('p', 'bw-fineprint', '18+ not enforced. Birthdays that never existed welcome.');
  form.append(submit, items);
  main.append(form);
});

const contactView: View = framed('contact', (main) => {
  main.append(el('h1', undefined, 'Contact us'));
  main.append(banner('Pretend contact page: the address and map are invented, and messages are never sent.'));
  const map = el('div', 'bw-map');
  map.innerHTML = mapSvg;
  main.append(map);
  const address = el(
    'p',
    undefined,
    'Blimpton Reliability Systems Ltd, Unit 4, Uptime Yard, Lake District (other side).',
  );
  main.append(address);
  main.append(
    el('h2', undefined, 'Send us a message (pretend)'),
    makeField({ id: 'ct-name', label: 'Your name' }),
    makeField({ id: 'ct-msg', label: 'Message', hint: 'We reply eventually, possibly by lake.' }),
  );
  const send = makeButton('Send pretend message', 'primary');
  main.append(send);
});

const aboutView: View = framed('about', (main, context) => {
  main.append(el('h1', undefined, 'About us'));
  const story = el('div');
  main.append(story);
  return placeholder(story, context);
});

const notFoundView: View = framed('__404__', (main) => {
  main.append(el('h1', undefined, 'Page not found'));
  const panel = el('section', 'bw-panel');
  panel.append(
    el('p', undefined, 'Error 404: the page you wanted has gone to lunch and taken the server with it.'),
    el('p', undefined, 'This is a pretend error page. The real way out is below.'),
  );
  const home = makeButton('Go to the Blimpton home page', 'primary');
  home.addEventListener('click', () => {
    location.hash = '#/';
  });
  panel.append(home);
  main.append(panel);
});

export const pages: Record<string, Page> = {
  '': { title: 'Blimpton Reliability Systems — Home', view: homeView },
  shop: { title: 'Shop — Blimpton Megastore', view: shopView },
  signup: { title: 'Sign up — Blimpton', view: signupView },
  contact: { title: 'Contact — Blimpton', view: contactView },
  about: {
    title: 'About us — Blimpton',
    view: aboutView,
  },
};

export const notFound: Page = {
  title: 'Page not found — Blimpton',
  view: notFoundView,
};
