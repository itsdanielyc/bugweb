/* Product drawings: original simple SVG line icons for the Megastore.
   Every product is priced at $94.48. */

import { PRICE_CENTS, formatMoney } from '../bugs/megastore';

export { PRICE_CENTS, formatMoney };

export const productArt: Record<string, string> = {
  mug: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="20" width="32" height="34" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><path d="M50 28q14 2 10 12t-10 8" fill="none" stroke="#0b2e6f" stroke-width="3"/><path d="M28 14q3-5 0-8M38 14q3-5 0-8" fill="none" stroke="#33527d" stroke-width="2.5"/></svg>`,
  shirt: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M28 10L10 22l8 12 8-5v25h28V29l8 5 8-12-18-12q-8 8-24 0Z" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/></svg>`,
  mousemat: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="22" width="60" height="34" rx="4" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><ellipse cx="40" cy="36" rx="10" ry="7" fill="#ffffff" stroke="#0b2e6f" stroke-width="2.5"/><path d="M40 29v6" stroke="#0b2e6f" stroke-width="2"/></svg>`,
  chair: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M26 8h24v22H26zM24 36h34v8H24z" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><path d="M28 44v12M54 44v12" stroke="#0b2e6f" stroke-width="3"/></svg>`,
  laptop: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="12" width="44" height="32" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><path d="M12 50h56l-4-6H16Z" fill="#ffffff" stroke="#0b2e6f" stroke-width="3"/><text x="40" y="33" text-anchor="middle" font-family="Verdana, sans-serif" font-size="12" font-weight="bold" fill="#0b2e6f">B!</text></svg>`,
  yacht: `<svg viewBox="0 0 80 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M10 46h60l-8 10H20Z" fill="#dbe6f2" stroke="#0b2e6f" stroke-width="3"/><path d="M40 8v38M40 12l16 26H40M40 20L28 38h12" fill="none" stroke="#0b2e6f" stroke-width="3"/></svg>`,
};

export interface Product {
  art: string;
  name: string;
  blurb: string;
  priceCents: number;
}

export const products: Product[] = [
  { art: 'mug', name: 'Blimpton Mug', blurb: 'Sturdy ceramic. Dishwasher safe. Logo printed on both sides.', priceCents: PRICE_CENTS },
  { art: 'shirt', name: 'Reliability T-Shirt', blurb: 'One hundred percent cotton. Sizes S, M, L.', priceCents: PRICE_CENTS },
  { art: 'mousemat', name: 'Mouse Mat', blurb: 'Smooth-tracking surface for optical and ball mice.', priceCents: PRICE_CENTS },
  { art: 'chair', name: 'Office Chair', blurb: 'Padded seat and back. Some assembly required.', priceCents: PRICE_CENTS },
  { art: 'laptop', name: 'Blimpton Laptop (2001)', blurb: 'Beige portable computer. Power cable included.', priceCents: PRICE_CENTS },
  { art: 'yacht', name: 'Blimpton Yacht', blurb: 'A fine vessel for harbour and coastal use. Berthing not included.', priceCents: PRICE_CENTS },
];
