import type { Cleanup, Context, Page } from './view';

/** Shows the page named in the address (#/shop). Unknown names show the fallback. */
export function startRouter(
  root: HTMLElement,
  pages: Record<string, Page>,
  fallback: Page,
  context: Context,
): Cleanup {
  let cleanup: Cleanup | void;

  const show = () => {
    cleanup?.();
    const name = location.hash.replace(/^#\/?/, '');
    const page = Object.hasOwn(pages, name) ? pages[name]! : fallback;
    document.title = page.title;
    root.replaceChildren();
    cleanup = page.view(root, context);
    window.scrollTo(0, 0);
  };

  window.addEventListener('hashchange', show);
  show();
  return () => {
    window.removeEventListener('hashchange', show);
    cleanup?.();
  };
}
