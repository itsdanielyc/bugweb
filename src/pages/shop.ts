import { createMegastoreSort, formatMoney, PRICE_CENTS } from '../bugs/megastore';
import { createRunawayBasket } from '../bugs/runaway-order';
import { createWrongMaths } from '../bugs/wrong-maths';
import { el, makeButton } from '../ui/widgets';
import { framed } from './framed';
import { productArt, products } from './products';

/** Shop page. The three jokes live in src/bugs; this page places them. */
export const shopView = framed('shop', (main, context) => {
  main.append(el('h1', undefined, 'Blimpton Megastore'));
  main.append(
    el('p', 'bw-banner', 'This is a pretend shop. No payment is taken and nothing is sent anywhere.'),
  );

  const basket = createRunawayBasket(products, context);

  const grid = el('div', 'bw-shop-grid');
  products.forEach((product, index) => {
    const card = el('article', 'bw-product');
    card.dataset.priceCents = String(product.priceCents);
    const art = el('div', 'bw-product-art');
    art.innerHTML = productArt[product.art] ?? '';
    card.append(art, el('h3', undefined, product.name), el('p', undefined, product.blurb));
    card.append(el('p', 'bw-price', formatMoney(product.priceCents)));
    const buy = makeButton('Buy 1', 'primary');
    buy.addEventListener('click', () => basket.buy(index));
    card.append(buy);
    grid.append(card);
  });

  main.append(createMegastoreSort(grid, context), grid, basket.node);
  main.append(createWrongMaths(context, PRICE_CENTS));

  return basket.cleanup;
});
