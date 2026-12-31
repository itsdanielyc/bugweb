import type { Context } from '../core/view';
import { el, makeButton, makeField } from '../ui/widgets';
import { formatMoney } from './megastore';
import './wrong-maths.css';

/** Both calculator fields accept at least this range. */
export const MAX_COUNT = 1_000_000;

const rangeMessage = `Enter a whole number between 1 and ${MAX_COUNT.toLocaleString('en-US')}.`;

export type CountParse = { ok: true; value: number } | { ok: false; error: string };

/** A whole number from 1 to MAX_COUNT, or the reason it is not one. */
export function parseCount(raw: string): CountParse {
  const text = raw.trim();
  if (!text || !/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(text)) {
    return { ok: false, error: rangeMessage };
  }
  const value = Number(text);
  if (!Number.isFinite(value)) {
    return { ok: false, error: `That number is far too large. ${rangeMessage}` };
  }
  if (!Number.isInteger(value)) {
    return { ok: false, error: `Enter a whole number, please. ${rangeMessage}` };
  }
  if (value < 1 || value > MAX_COUNT) return { ok: false, error: rangeMessage };
  return { ok: true, value };
}

/** The share the customer should pay, in cents. */
export function correctShareCents(totalCents: number, people: number): number {
  return Math.round(totalCents / people);
}

/**
 * The share the calculator actually shows. Its one fault is a faulty
 * division: it divides by the number of people, then by 1.02 again for
 * reasons it cannot explain. The result is always more than a cent out,
 * but only by a plausible few percent — apart from very small shares,
 * where it is at least three cents out rather than none at all.
 */
export function faultyShareCents(totalCents: number, people: number): number {
  const correct = correctShareCents(totalCents, people);
  const faulty = Math.round(totalCents / (people * 1.02));
  return Math.abs(faulty - correct) <= 2 ? correct + 3 : faulty;
}

/** Shows or clears the error on a field made by makeField. */
function setFieldError(wrap: HTMLElement, message: string | null): void {
  const input = wrap.querySelector<HTMLInputElement>('input')!;
  const errorId = `${input.id}-error`;
  if (!message) {
    wrap.querySelector(`#${errorId}`)?.remove();
    input.removeAttribute('aria-invalid');
    input.setAttribute('aria-describedby', `${input.id}-hint`);
    return;
  }
  let error = wrap.querySelector<HTMLElement>(`#${errorId}`);
  if (!error) {
    error = el('p', 'bw-field-error');
    error.id = errorId;
    wrap.append(error);
  }
  error.textContent = message;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', `${input.id}-hint ${errorId}`);
}

/** The checkout calculator: the total is right, the share is always wrong. */
export function createWrongMaths(context: Context, priceCents: number): HTMLElement {
  const panel = el('section', 'bw-panel bw-wrong-maths');
  panel.append(el('p', 'bw-panel-title', 'Checkout Calculator'));

  const qtyField = makeField({ id: 'calc-qty', label: 'Quantity', hint: 'Whole numbers only, please.' });
  const splitField = makeField({
    id: 'calc-split',
    label: 'Split between how many people',
    hint: 'Whole numbers only, please.',
  });
  for (const field of [qtyField, splitField]) {
    const input = field.querySelector<HTMLInputElement>('input')!;
    input.inputMode = 'numeric';
    input.autocomplete = 'off';
    input.addEventListener('input', () => setFieldError(field, null));
  }

  const calculate = makeButton('Calculate total', 'primary');
  const result = el('div');
  result.setAttribute('aria-live', 'polite');
  const checkout = makeButton('Go to checkout', 'primary');
  const checkoutMessage = el('p', 'bw-checkout-message');
  checkoutMessage.setAttribute('role', 'status');
  let hootSaid = false;

  calculate.addEventListener('click', () => {
    const qtyInput = qtyField.querySelector<HTMLInputElement>('input')!;
    const splitInput = splitField.querySelector<HTMLInputElement>('input')!;
    const qty = parseCount(qtyInput.value);
    const split = parseCount(splitInput.value);
    setFieldError(qtyField, qty.ok ? null : qty.error);
    setFieldError(splitField, split.ok ? null : split.error);
    if (!qty.ok || !split.ok) {
      result.replaceChildren();
      return;
    }

    const totalCents = qty.value * priceCents;
    const shareCents = faultyShareCents(totalCents, split.value);
    const shareEl = el('span', 'bw-wrong-maths-share', formatMoney(shareCents));
    shareEl.dataset.testid = 'share';
    const shareLine = el('p', undefined, 'Each person pays: ');
    shareLine.append(shareEl);
    const check = el(
      'p',
      'bw-wrong-maths-check',
      `Verified: ${formatMoney(shareCents)} × ${split.value} = ${formatMoney(shareCents * split.value)}, ` +
        `checked against the total of ${formatMoney(totalCents)}. Our calculator confirms its own working.`,
    );
    result.replaceChildren(
      el('p', 'bw-calc-total', `TOTAL: ${formatMoney(totalCents)}`),
      shareLine,
      check,
    );

    context.progress.discover('wrong-maths');
    if (!hootSaid) {
      hootSaid = true;
      context.say('The calculator has checked its own working and found it flawless.');
    }
  });

  checkout.addEventListener('click', () => {
    checkoutMessage.textContent =
      'Checkout is closed for our reliability award ceremony. Please applaud quietly.';
  });

  panel.append(qtyField, splitField, calculate, result, checkout, checkoutMessage);
  return panel;
}
