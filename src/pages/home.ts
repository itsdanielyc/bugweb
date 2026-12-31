import { scannerDemo } from '../bugs/scanner-demo';
import { popups } from '../bugs/popups';
import { visitorCounter } from '../bugs/visitor-counter';
import { el, makeBugCollection } from '../ui/widgets';
import { framed } from './framed';

/** Home page. The demo, popups and counter bugs are placed here. */
export const homeView = framed('', (main, context) => {
  /* Hero */
  const hero = el('section', 'bw-hero');
  const heroHeading = el('h1', undefined, 'Your website. Up. All the time. Probably.');
  const heroIntro = el(
    'p',
    undefined,
    'Welcome to Blimpton Reliability Systems, the company other companies call when their website has gone quiet. ' +
      'We monitor, we reassure, and we answer the telephone — so you do not have to.',
  );
  const boasts = el('ul', 'bw-hero-boasts');
  for (const boast of [
    '99.99% uptime guaranteed*',
    'Our servers have never been down at the same time twice',
    'Support staff on duty in at least one timezone',
  ]) {
    boasts.append(el('li', undefined, boast));
  }
  const heroActions = el('div', 'bw-hero-actions');
  const scannerCleanup = scannerDemo(heroActions, context);
  heroActions.append(
    el('span', 'bw-new-sticker', 'NEW!'),
    el('span', 'bw-fineprint', 'See Blimpton monitoring in action.'),
  );
  const fineprint = el(
    'p',
    'bw-fineprint',
    '*Guarantee terms apply. Terms are available from our office on request.',
  );
  hero.append(heroHeading, heroIntro, boasts, heroActions, fineprint);

  /* Special-offer windows (popup bug). */
  const offersSlot = el('div');
  const popupsCleanup = popups(offersSlot, context);

  const columns = el('div', 'bw-columns');

  const counterPanel = el('section', 'bw-panel');
  counterPanel.append(el('p', 'bw-panel-title', 'Visitor Counter'));
  const counterCleanup = visitorCounter(counterPanel, context);

  const quotePanel = el('section', 'bw-panel');
  quotePanel.append(el('p', 'bw-panel-title', 'What Our Customers Say'));
  const quote = el('blockquote', 'bw-quote');
  quote.append(
    el('p', undefined, '"Since Blimpton took over, our site has been down only on days ending in y. Bliss."'),
    el('footer', undefined, '— D. Frobisher, satisfied customer'),
  );
  quotePanel.append(quote);
  columns.append(counterPanel, quotePanel);

  const collectionPanel = el('section');
  const collection = makeBugCollection(context.progress);
  collectionPanel.append(
    el('h2', undefined, 'Bug Collection'),
    el('p', undefined, 'Collect all ten reliability badges hidden around this site. The counter in the header keeps score.'),
    collection.node,
  );

  const updated = el(
    'p',
    'bw-fineprint',
    'Home page last updated 11:58 p.m. server time. Corrections welcome by post.',
  );

  main.append(hero, offersSlot, columns, collectionPanel, updated);

  return () => {
    scannerCleanup?.();
    popupsCleanup?.();
    counterCleanup?.();
    collection.cleanup();
  };
});
