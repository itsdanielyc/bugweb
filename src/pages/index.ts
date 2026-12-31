import { placeholder } from '../bugs/placeholder';
import type { Page, View } from '../core/view';

const heading = (text: string): HTMLElement => {
  const element = document.createElement('h1');
  element.textContent = text;
  return element;
};

const stub =
  (text: string): View =>
  (root) =>
    root.append(heading(text));

export const pages: Record<string, Page> = {
  '': { title: 'Home', view: stub('Home') },
  shop: { title: 'Shop', view: stub('Shop') },
  signup: { title: 'Sign up', view: stub('Sign up') },
  contact: { title: 'Contact', view: stub('Contact') },
  about: {
    title: 'About us',
    view: (root, context) => {
      root.append(heading('About us'));
      return placeholder(root, context);
    },
  },
};

export const notFound: Page = { title: 'Page not found', view: stub('Page not found') };
