import type { View } from '../core/view';
import { makeVisitorCounter } from '../ui/widgets';

/** One change a second at most; sincere, then entirely unhinged, then reset. */
const SEQUENCE = [
  '0000148',
  '0000149',
  '0000263',
  '0000091',
  '0019100',
  '0019097',
  '0000002',
  'ENOUGH',
];
const TICK_MS = 1000;

/**
 * Visitor counter that starts respectably and soon misbehaves on its own:
 * jumping, counting backwards, showing 19100, and finally giving up in words.
 * Only the visible digits change; its accessible label stays put.
 */
export const visitorCounter: View = (root, { say }) => {
  const counter = makeVisitorCounter(SEQUENCE[0]);
  const digits = counter.querySelector<HTMLElement>('.bw-odometer');
  root.append(counter);

  let step = 0;
  let announced = false;
  const timer = window.setInterval(() => {
    step = (step + 1) % SEQUENCE.length;
    const value = SEQUENCE[step]!;
    if (digits) digits.textContent = value;
    if (value === '0019100' && !announced) {
      announced = true;
      say('The counter has reached a number it finds acceptable.');
    }
  }, TICK_MS);

  return () => window.clearInterval(timer);
};
