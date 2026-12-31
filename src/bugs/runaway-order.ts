import type { Context } from '../core/view';
import { el, makeButton } from '../ui/widgets';
import { formatMoney } from './megastore';
import './runaway-order.css';

/** A product the basket can hold: a name and a price in cents. */
export interface BasketProduct {
  name: string;
  priceCents: number;
}

/** Buying stops by itself at this many items if nobody presses STOP. */
export const MAX_ITEMS = 212;

/** Delay before the next item: starts leisurely, speeds up to a floor. */
export function delayForCount(count: number): number {
  return Math.max(25, 120 - count * 4);
}

/**
 * Which product an addition goes to. The order starts with the product
 * pressed, then drifts on to the next product every eight additions,
 * eventually reaching the last one on the list.
 */
export function productIndexFor(startIndex: number, addition: number, productCount: number): number {
  return (startIndex + Math.floor((addition - 1) / 8)) % productCount;
}

export interface RunawayBasket {
  node: HTMLElement;
  /** "Buy 1" for this product. Ignored while an order is already running away. */
  buy(index: number): void;
  cleanup(): void;
}

/** The basket, plus the order that will not stop. */
export function createRunawayBasket(products: BasketProduct[], context: Context): RunawayBasket {
  const node = el('section', 'bw-panel');
  node.append(el('p', 'bw-panel-title', 'Your Basket'));

  const summary = el('div');
  const status = el('p', 'bw-runaway-status');
  status.setAttribute('role', 'status');
  const countEl = el('span', 'bw-basket-count', '0');
  countEl.dataset.testid = 'basket-count';
  const countLine = el('p', 'bw-basket-line', 'Items in basket: ');
  countLine.append(countEl);
  const totalLine = el('p', 'bw-basket-line', 'Order total so far: $0.00');

  const stop = makeButton('STOP', 'stop');
  stop.id = 'bw-stop';
  stop.classList.add('bw-runaway-stop');
  stop.hidden = true;
  // The basket is often off screen, so the button shows the damage. Hidden from
  // screen readers, which would otherwise hear every item.
  const damage = el('span', 'bw-runaway-damage');
  damage.setAttribute('aria-hidden', 'true');
  stop.append(damage);

  const emptyButton = makeButton('Empty basket', 'small');
  node.append(summary, status, countLine, totalLine, emptyButton, stop);

  const counts = products.map(() => 0);
  let running = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let startIndex = 0;
  let additions = 0;

  const totalItems = () => counts.reduce((sum, n) => sum + n, 0);
  const totalCents = () => products.reduce((sum, p, i) => sum + p.priceCents * counts[i]!, 0);

  const render = () => {
    countEl.textContent = String(totalItems());
    totalLine.textContent = `Order total so far: ${formatMoney(totalCents())}`;
    damage.textContent = `${totalItems()} items, ${formatMoney(totalCents())}`;
    if (totalItems() === 0) {
      summary.replaceChildren(
        el('p', 'bw-basket-line', 'Your basket is empty. A fine place for it to stay.'),
      );
      return;
    }
    summary.replaceChildren(
      ...products.flatMap((p, i) =>
        counts[i]! > 0
          ? [el('p', 'bw-basket-line', `${counts[i]} × ${p.name} — ${formatMoney(p.priceCents * counts[i]!)}`)]
          : [],
      ),
    );
  };

  const clearTimer = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };

  /** Ends the run. Only the start and this end are announced, never each item. */
  const finish = (message: string, record: boolean) => {
    running = false;
    clearTimer();
    stop.hidden = true;
    status.textContent = message;
    if (record) context.progress.discover('runaway-order');
  };

  const addOne = () => {
    const index = productIndexFor(startIndex, additions + 1, products.length);
    counts[index]! += 1;
    additions += 1;
  };

  const finishAtMax = () => {
    finish(`Order complete. ${MAX_ITEMS} items — our warehouse record. Thank you.`, true);
    context.say('Our warehouses send their regards on this complete order of 212 items.');
  };

  const tick = () => {
    if (!running) return;
    if (totalItems() >= MAX_ITEMS) return finishAtMax();
    addOne();
    render();
    if (totalItems() >= MAX_ITEMS) return finishAtMax();
    timer = setTimeout(tick, delayForCount(totalItems()));
  };

  stop.addEventListener('click', () => {
    if (!running) return;
    finish(`Order stopped at ${totalItems()} items. The warehouse will recover.`, true);
    context.say('The warehouse understands this bold decision to stop completely.');
    emptyButton.focus();
  });

  emptyButton.addEventListener('click', () => {
    running = false;
    clearTimer();
    stop.hidden = true;
    counts.fill(0);
    additions = 0;
    render();
    status.textContent = 'Basket emptied. A fresh start for everyone.';
  });

  const buy = (index: number) => {
    if (running) return;
    if (totalItems() >= MAX_ITEMS) counts.fill(0);
    running = true;
    startIndex = index;
    additions = 0;
    stop.hidden = false;
    status.textContent = 'Your order is under way. Our warehouse is delighted.';
    stop.focus();
    context.say('Our warehouse thanks you in advance for your splendid enthusiasm.');
    addOne();
    render();
    timer = setTimeout(tick, delayForCount(totalItems()));
  };

  render();

  return {
    node,
    buy,
    cleanup: () => {
      running = false;
      clearTimer();
      stop.remove();
    },
  };
}
