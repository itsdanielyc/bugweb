import { bugIds, bugs, type BugId } from '../core/catalog';
import { facts } from '../core/facts';
import type { Progress } from '../core/progress';
import { el, makeFactCard, makeWindow } from './widgets';
import './rewards.css';

interface Queued {
  id: BugId;
  source: 'discover' | 'reopen';
}

/**
 * Reward layer fixed over the page. A discovery waits about a second, then
 * shows its card; cards queued close together play one after another. The
 * layer lives on <body>, so it stays across page changes until closed.
 * Closing never steals focus; Escape closes the showing card.
 */
export function createRewards(
  progress: Progress,
  onAllFound: () => void = () => {},
): void {
  const layer = el('div', 'bw-rewards');
  const announcer = el('p', 'bw-sr-only');
  announcer.setAttribute('aria-live', 'polite');
  announcer.setAttribute('aria-atomic', 'true');
  layer.append(announcer);
  document.body.append(layer);

  let queue: Queued[] = [];
  let current: { item: Queued; card: HTMLElement } | null = null;
  let timer: number | null = null;
  let lastDiscovery: BugId | null = null;

  const buildCard = (id: BugId): HTMLElement => {
    const fact = facts[id];
    if (fact) return makeFactCard(fact);
    const win = makeWindow({
      title: 'BUG FOUND',
      body: [
        el('h3', 'bw-fact-headline', bugs[id]),
        el(
          'p',
          undefined,
          'This bug has been found and entered into the collection. Blimpton Reliability Systems thanks you for your attention.',
        ),
      ],
    });
    win.classList.add('bw-fact-window');
    return win;
  };

  const finish = (entry: NonNullable<typeof current>, triggerFinale: boolean) => {
    if (current !== entry) return;
    current = null;
    entry.card.remove();
    if (
      triggerFinale &&
      entry.item.source === 'discover' &&
      entry.item.id === lastDiscovery &&
      progress.found().length === bugIds.length
    ) {
      onAllFound();
    }
    // Not at once, or a double click on Close would close the next card too.
    schedule();
  };

  function showNext() {
    if (current || timer !== null) return;
    const item = queue.shift();
    if (!item) return;
    const card = buildCard(item.id);
    const entry = { item, card };
    current = entry;
    layer.append(card);
    announcer.textContent = `Bug found: ${bugs[item.id]}.`;
    card
      .querySelector<HTMLButtonElement>('.bw-window-close')
      ?.addEventListener('click', () => finish(entry, true), { once: true });
  }

  const schedule = () => {
    if (current || timer !== null || queue.length === 0) return;
    timer = window.setTimeout(() => {
      timer = null;
      showNext();
    }, 1000);
  };

  const enqueue = (item: Queued) => {
    if (current?.item.id === item.id) return;
    if (queue.some((q) => q.id === item.id)) return;
    queue.push(item);
    schedule();
  };

  const open = (id: BugId) => {
    if (!bugIds.includes(id) || !facts[id]) return;
    if (current?.item.id === id) return;
    const at = queue.findIndex((q) => q.id === id);
    if (at >= 0) {
      const [item] = queue.splice(at, 1);
      queue.unshift(item!);
    } else {
      queue.unshift({ id, source: 'reopen' });
    }
    if (!current) {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
      showNext();
    }
  };

  progress.onDiscover((id) => {
    lastDiscovery = id;
    enqueue({ id, source: 'discover' });
  });
  progress.onChange(() => {
    const found = new Set(progress.found());
    queue = queue.filter((q) => found.has(q.id));
    if (current && !found.has(current.item.id)) finish(current, false);
  });
  document.addEventListener('bw:open-bug', (event) => {
    open((event as CustomEvent<BugId>).detail);
  });
  document.addEventListener('bw:close-card', () => {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
    queue = [];
    if (current) finish(current, false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !current) return;
    current.card.querySelector<HTMLButtonElement>('.bw-window-close')?.click();
  });
}
