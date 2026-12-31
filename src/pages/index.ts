import type { Page } from '../core/view';
import { aboutView } from './about';
import { contactView } from './contact';
import { homeView } from './home';
import { notFoundView } from './not-found';
import { shopView } from './shop';
import { signupView } from './signup';

export const pages: Record<string, Page> = {
  '': { title: 'Blimpton Reliability Systems — Home', view: homeView },
  shop: { title: 'Shop — Blimpton Megastore', view: shopView },
  signup: { title: 'Sign up — Blimpton', view: signupView },
  contact: { title: 'Contact — Blimpton', view: contactView },
  about: { title: 'About us — Blimpton', view: aboutView },
};

export const notFound: Page = {
  title: 'Page not found — Blimpton',
  view: notFoundView,
};
