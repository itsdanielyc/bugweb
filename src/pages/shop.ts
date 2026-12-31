import { el, makeButton, makeField } from '../ui/widgets';
import { framed } from './framed';
import { productArt, products } from './products';

/** Shop page. Buying behaviour (runaway orders, maths) belongs to builders. */
export const shopView = framed('shop', (main) => {
  main.append(el('h1', undefined, 'Blimpton Megastore'));
  main.append(
    el('p', 'bw-banner', 'This is a pretend shop. No payment is taken and nothing is sent anywhere.'),
  );

  const grid = el('div', 'bw-shop-grid');
  for (const product of products) {
    const card = el('article', 'bw-product');
    const art = el('div', 'bw-product-art');
    art.innerHTML = productArt[product.art] ?? '';
    card.append(art, el('h3', undefined, product.name), el('p', undefined, product.blurb));
    card.append(el('p', 'bw-price', '$94.48'));
    card.append(makeButton('Buy 1', 'primary'));
    grid.append(card);
  }
  main.append(grid);

  /* Basket. The giant STOP only appears while an order is running away;
     builders reveal it by removing the hidden attribute. */
  const basket = el('section', 'bw-panel');
  basket.append(el('p', 'bw-panel-title', 'Your Basket'));
  basket.append(
    el('p', 'bw-basket-line', '1 × Blimpton Mug … $94.48'),
    el('p', 'bw-basket-line', 'Delivery … calculated at checkout'),
  );
  const stop = makeButton('STOP', 'stop');
  stop.id = 'bw-stop';
  stop.hidden = true;
  basket.append(el('p', 'bw-basket-line', 'Order total so far: $94.48'));
  basket.append(stop);
  main.append(basket);

  /* Checkout calculator panel (maths behaviour belongs to builders). */
  const calc = el('section', 'bw-panel');
  calc.append(el('p', 'bw-panel-title', 'Checkout Calculator'));
  calc.append(
    makeField({ id: 'qty', label: 'Quantity', hint: 'Whole numbers only, please.' }),
    makeField({ id: 'speed', label: 'Delivery speed', hint: 'Express, standard, or eventually.' }),
  );
  calc.append(
    el('p', 'bw-calc-total', 'TOTAL: $94.48'),
    el('p', 'bw-fineprint', 'Delivery is added at checkout. All prices include VAT where applicable.'),
    makeButton('Go to checkout', 'primary'),
  );
  main.append(calc);
});
