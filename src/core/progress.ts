import { bugIds, type BugId } from './catalog';

const key = 'bugweb.found';

export interface Progress {
  found(): BugId[];
  /** Records a bug and tells listeners, the first time only. */
  discover(id: BugId): void;
  onDiscover(listener: (id: BugId) => void): () => void;
  reset(): void;
}

/** Progress lives in this browser only. If storage is blocked it lasts until the page closes. */
export function createProgress(storage: () => Storage = () => window.localStorage): Progress {
  const found = new Set<BugId>(load(storage));
  const listeners = new Set<(id: BugId) => void>();

  const save = () => {
    try {
      storage().setItem(key, JSON.stringify([...found]));
    } catch {
      // Storage is blocked or full.
    }
  };

  return {
    found: () => bugIds.filter((id) => found.has(id)),
    discover(id) {
      if (found.has(id)) return;
      found.add(id);
      save();
      for (const listener of listeners) listener(id);
    },
    onDiscover(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    reset() {
      found.clear();
      save();
    },
  };
}

function load(storage: () => Storage): BugId[] {
  try {
    const saved: unknown = JSON.parse(storage().getItem(key) ?? '[]');
    return Array.isArray(saved) ? bugIds.filter((id) => saved.includes(id)) : [];
  } catch {
    return [];
  }
}
