import { el, makeButton } from './widgets';

/**
 * Static blue error screen ("The live demo died" look).
 * Pretend, harmless copy only: no fake virus or payment warnings.
 * The way out is a real button. Builders own the crash behaviour.
 */
export function makeCrashScreen(onBack: () => void): HTMLElement {
  const screen = el('section', 'bw-crash');
  screen.setAttribute('aria-label', 'Blimpton error screen (pretend)');

  const inner = el('div', 'bw-crash-inner');
  inner.append(el('p', 'bw-crash-titlebar', 'Blimpton Reliability Systems'));

  const heading = el('h1', undefined, 'A problem has been detected and the demo has stopped.');
  const para1 = el(
    'p',
    undefined,
    'Error 0xDEAD0FF1CE (coincidence). Our live demonstration was showing off flawlessly and then, briefly, was not. Please take a moment to admire how calmly the screen is handling this.',
  );
  const para2 = el(
    'p',
    undefined,
    'If this is the first time you have seen this error screen, you are in excellent company: it is also the first time we have seen it.',
  );
  const para3 = el(
    'p',
    undefined,
    'Press the button below to return to the Blimpton home page. Nothing was sent anywhere. Nothing was charged. The demo has been told to sit down.',
  );

  const back = makeButton('Return to the Blimpton home page', 'plain');
  back.addEventListener('click', onBack);

  const note = el(
    'p',
    'bw-crash-note',
    'This is a pretend error screen on a parody website. It is not a real crash, and your computer is fine.',
  );

  inner.append(heading, para1, para2, para3, back, note);
  screen.append(inner);
  return screen;
}
