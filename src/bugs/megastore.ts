import type { Context } from '../core/view';
import { el, makeButton } from '../ui/widgets';
import './megastore.css';

/** Every Megastore product costs exactly this much, in cents. */
export const PRICE_CENTS = 9448;

/** Formats integer cents as dollars with cents, e.g. $94.48 (no separators). */
export function formatMoney(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  return `${sign}$${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

const priceOf = (card: HTMLElement): number => Number(card.dataset.priceCents ?? 0);

/** Cards sorted by price, cheapest first. Equal prices keep their order. */
export function sortCardsByPrice(cards: HTMLElement[]): HTMLElement[] {
  return [...cards].sort((a, b) => priceOf(a) - priceOf(b));
}

/**
 * "Sort by price" for the Megastore. Every product costs $94.48, so the
 * ceremony is magnificent and the order does not change.
 */
export function createMegastoreSort(grid: HTMLElement, context: Context): HTMLElement {
  const wrap = el('div', 'bw-megastore-sort');
  const button = makeButton('Sort by price', 'primary');
  const status = el('p', 'bw-megastore-status');
  status.setAttribute('role', 'status');
  let announced = false;

  button.addEventListener('click', () => {
    const cards = [...grid.children] as HTMLElement[];
    for (const card of sortCardsByPrice(cards)) grid.append(card);

    const prices = cards.map(priceOf);
    const cheapest = Math.min(...prices);
    const mostExpensive = Math.max(...prices);
    status.textContent =
      `Sorted by price with great ceremony. Cheapest: ${formatMoney(cheapest)}. ` +
      `Most expensive: ${formatMoney(mostExpensive)}.`;

    context.progress.discover('megastore');
    if (!announced) {
      announced = true;
      context.say('Everything here costs $94.48, which is our most competitive price ever.');
    }
  });

  wrap.append(button, status);
  return wrap;
}
