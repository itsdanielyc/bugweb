import { el, makeButton } from '../ui/widgets';
import { framed } from './framed';

/** Page-not-found screen, with a real way home. */
export const notFoundView = framed('__404__', (main) => {
  main.append(el('h1', undefined, 'Page not found'));
  const panel = el('section', 'bw-panel');
  panel.append(
    el('p', 'bw-panel-title', 'Error 404'),
    el('p', undefined, 'The page you requested could not be found on this server. It may have been moved, renamed, or never formally launched.'),
  );
  const home = makeButton('Go to the Blimpton home page', 'primary');
  home.addEventListener('click', () => {
    location.hash = '#/';
  });
  panel.append(home);
  main.append(panel);
});
