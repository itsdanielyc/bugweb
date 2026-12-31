import { placeholder } from '../bugs/placeholder';
import { el } from '../ui/widgets';
import { framed } from './framed';

const CONE_SVG = `<svg viewBox="0 0 48 48" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M24 6 L38 42 H10 Z" fill="#e8590c" stroke="#141414" stroke-width="2"/><rect x="16" y="24" width="16" height="6" fill="#ffffff"/><rect x="6" y="42" width="36" height="4" fill="#141414"/></svg>`;

/** About page. The placeholder-text bug itself lives in bugs/placeholder.ts. */
export const aboutView = framed('about', (main, context) => {
  main.append(el('h1', undefined, 'About us'));

  const sign = el('div', 'bw-construction');
  const stripes = el('div', 'bw-construction-stripes');
  stripes.setAttribute('aria-hidden', 'true');
  const body = el('div', 'bw-construction-body');
  const cone = el('div');
  cone.innerHTML = CONE_SVG;
  body.append(cone, el('p', undefined, 'UNDER CONSTRUCTION — this history is being updated regularly weekly.'));
  sign.append(stripes, body);
  main.append(sign);

  main.append(
    el(
      'p',
      undefined,
      'Blimpton Reliability Systems was founded in 1999 to keep other companies online. ' +
        'Our full company history is published below and kept current by our publications department.',
    ),
  );

  const story = el('div');
  main.append(story);
  return placeholder(story, context);
});
