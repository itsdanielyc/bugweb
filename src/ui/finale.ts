import type { Progress } from '../core/progress';
import { makeCollapseScreen, makeRebootScreen } from './states';
import './finale.css';

/**
 * The grand collapse, shown once when the tenth bug's card closes (or again
 * on request). The page's pieces tilt and drop for about two seconds, then
 * the collapse screen and the real reboot checklist follow. A reload at
 * any point simply lands back on the working site.
 */
export function createFinale(
  progress: Progress,
  app: HTMLElement,
  /** Stops the page underneath, so it does not carry on out of sight. */
  leavePage: () => void,
): { start: (manual?: boolean) => void } {
  let running = false;

  const reducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const start = (manual = false) => {
    if (running) return;
    if (!manual && progress.hasSeenFinale()) return;
    running = true;
    progress.markFinaleSeen();
    document.dispatchEvent(new Event('bw:close-card'));

    // Any page change ends the show, including the browser's back button.
    let falling = 0;
    window.addEventListener(
      'hashchange',
      () => {
        window.clearTimeout(falling);
        document.documentElement.classList.remove('bw-collapsing');
        running = false;
      },
      { once: true },
    );

    const finish = () => {
      const atHome = location.hash === '' || location.hash === '#/' || location.hash === '#';
      location.hash = '#/';
      if (atHome) window.dispatchEvent(new HashChangeEvent('hashchange'));
      window.setTimeout(() => {
        document.querySelector<HTMLElement>('#bw-main')?.focus({ preventScroll: true });
      }, 60);
    };

    const beginReboot = () => {
      const screen = makeRebootScreen(finish);
      app.replaceChildren(screen);
      screen.querySelector<HTMLElement>('h1')?.focus();
    };

    const showCollapse = () => {
      document.documentElement.classList.remove('bw-collapsing');
      leavePage();
      const screen = makeCollapseScreen(beginReboot);
      app.replaceChildren(screen);
      screen.querySelector<HTMLButtonElement>('button')?.focus();
    };

    if (reducedMotion()) {
      showCollapse();
      return;
    }

    const pieces = app.querySelectorAll(
      '.bw-header, .bw-ticker, .bw-rail-box, .bw-panel, .bw-window, .bw-hero, .bw-main, .bw-footer',
    );
    if (pieces.length === 0) {
      showCollapse();
      return;
    }
    // No sideways scrollbar while pieces leave in different directions.
    document.documentElement.classList.add('bw-collapsing');
    const dirs = ['bw-fall-l', 'bw-fall-c', 'bw-fall-r'];
    pieces.forEach((piece, index) => {
      piece.classList.add(dirs[index % dirs.length]!);
      (piece as HTMLElement).style.animationDelay = `${index * 70}ms`;
    });
    falling = window.setTimeout(showCollapse, 2300);
  };

  document.addEventListener('bw:show-collapse', () => start(true));

  return { start };
}
