import type { Cleanup, Context, Page } from './view';

/** Shows the page named in the address (#/shop). Unknown names show the fallback. */
export function startRouter(
  root: HTMLElement,
  pages: Record<string, Page>,
  fallback: Page,
  context: Context,
): { leave: () => void; stop: () => void } {
  let cleanup: Cleanup | void;

  /** Stops whatever the current page started. Safe to call more than once. */
  const leave = () => {
    cleanup?.();
    cleanup = undefined;
  };

  const show = () => {
    leave();
    const name = location.hash.replace(/^#\/?/, '');
    const page = Object.hasOwn(pages, name) ? pages[name]! : fallback;
    document.title = page.title;
    root.replaceChildren();
    cleanup = page.view(root, context);
    window.scrollTo(0, 0);
  };

  window.addEventListener('hashchange', show);
  show();
  return {
    leave,
    stop: () => {
      window.removeEventListener('hashchange', show);
      leave();
    },
  };
}
