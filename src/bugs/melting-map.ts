import type { View } from '../core/view';
import { makeMeltedMap, makeTidyMap } from '../ui/states';
import { el, makeButton } from '../ui/widgets';
import './melting-map.css';

/**
 * The melting map. Starts tidy with a sensible road around the lake;
 * "Get directions" sags the map into its melted state, routes the
 * visitor straight through the lake, and records the bug once melted.
 */
export const meltingMap: View = (root, { progress, say }) => {
  const wrap = el('div', 'bw-melting-map');
  const mapSlot = el('div', 'bw-melting-map-slot');
  mapSlot.append(makeTidyMap());

  const button = makeButton('Get directions', 'primary');
  const directions = el('ol', 'bw-map-directions');
  directions.hidden = true;
  directions.append(
    el('li', undefined, 'Leave YOU ARE HERE heading east toward the lake.'),
    el('li', undefined, 'Continue straight across the lake, following the red dashed route.'),
    el('li', undefined, 'Bear right at the far shore.'),
    el('li', undefined, 'Blimpton Office is straight ahead. You will arrive efficiently, if damp.'),
  );

  let timer: number | undefined;
  let melted = false;

  const finish = () => {
    timer = undefined;
    mapSlot.replaceChildren(makeMeltedMap());
    wrap.classList.remove('bw-map-melting');
    directions.hidden = false;
    progress.discover('melting-map');
    say('Our shortest route to the office is now shown direct, exactly as intended.');
  };

  button.addEventListener('click', () => {
    if (melted) return;
    melted = true;
    button.disabled = true;
    const reduced = ((): boolean => {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch {
        return false;
      }
    })();
    if (!reduced) wrap.classList.add('bw-map-melting');
    timer = window.setTimeout(finish, reduced ? 0 : 900);
  });

  wrap.append(mapSlot, button, directions);
  root.append(wrap);

  return () => {
    if (timer !== undefined) window.clearTimeout(timer);
  };
};
