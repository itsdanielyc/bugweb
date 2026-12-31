import { expect, test, vi } from 'vitest';
import { createProgress } from '../core/progress';
import { PRICE_CENTS, createMegastoreSort, sortCardsByPrice } from './megastore';

const card = (name: string, priceCents: number) => {
  const el = document.createElement('article');
  el.textContent = name;
  el.dataset.priceCents = String(priceCents);
  return el;
};

test('sort by price is stable when prices differ', () => {
  const cards = [card('b', 200), card('a', 100), card('c', 200)];
  expect(sortCardsByPrice(cards).map((c) => c.textContent)).toEqual(['a', 'b', 'c']);
});

test('sorting the Megastore changes nothing, because everything costs $94.48', () => {
  const grid = document.createElement('div');
  const cards = ['Mug', 'Shirt', 'Yacht'].map((name) => card(name, PRICE_CENTS));
  grid.append(...cards);

  const discover = vi.fn();
  const sort = createMegastoreSort(grid, {
    progress: { ...createProgress(), discover },
    say: vi.fn(),
  });
  document.body.append(sort, grid);
  sort.querySelector('button')!.click();

  expect([...grid.children].map((c) => c.textContent)).toEqual(['Mug', 'Shirt', 'Yacht']);
  expect(sort.textContent).toContain('Cheapest: $94.48');
  expect(sort.textContent).toContain('Most expensive: $94.48');
  expect(discover).toHaveBeenCalledWith('megastore');
});
