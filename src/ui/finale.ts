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
      const screen = makeCollapseScreen(beginReboot);
      app.replaceChildren(screen);
      screen.querySelector<HTMLButtonElement>('button')?.focus();
    };

    if (reducedMotion()) {
      showCollapse();
      return;
    }

    const pieces = app.querySelectorAll('.bw-header, .bw-ticker, .bw-shell, .bw-footer');
    if (pieces.length === 0) {
      showCollapse();
      return;
    }
    pieces.forEach((piece, index) => {
      piece.classList.add('bw-falling');
      (piece as HTMLElement).style.animationDelay = `${index * 140}ms`;
    });
    falling = window.setTimeout(showCollapse, 2000);
  };

  document.addEventListener('bw:show-collapse', () => start(true));

  return { start };
}
