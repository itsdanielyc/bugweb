import { bugIds, type BugId } from './catalog';

const key = 'bugweb.found';
const finaleKey = 'bugweb.finale-seen';

export interface Progress {
  found(): BugId[];
  /** Records a bug and tells listeners, the first time only. */
  discover(id: BugId): void;
  onDiscover(listener: (id: BugId) => void): () => void;
  /** Told on every change, including reset, so displays can re-render. */
  onChange(listener: () => void): () => void;
  reset(): void;
  /** Whether the grand-collapse finale has been shown in an earlier visit. */
  hasSeenFinale(): boolean;
  markFinaleSeen(): void;
}

/** Progress lives in this browser only. If storage is blocked it lasts until the page closes. */
export function createProgress(storage: () => Storage = () => window.localStorage): Progress {
  const found = new Set<BugId>(load(storage));
  const listeners = new Set<(id: BugId) => void>();
  const changeListeners = new Set<() => void>();
  let finaleSeen = loadFinaleSeen(storage);

  const save = () => {
    try {
      storage().setItem(key, JSON.stringify([...found]));
    } catch {
      // Storage is blocked or full.
    }
  };

  const notifyChange = () => {
    for (const listener of changeListeners) listener();
  };

  // Another open tab changed the collection: follow it.
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== finaleKey && event.key !== null) return;
    found.clear();
    for (const id of load(storage)) found.add(id);
    finaleSeen = loadFinaleSeen(storage);
    notifyChange();
  });

  return {
    found: () => bugIds.filter((id) => found.has(id)),
    discover(id) {
      if (found.has(id)) return;
      found.add(id);
      // Keep anything another tab saved a moment ago.
      for (const saved of load(storage)) found.add(saved);
      save();
      for (const listener of listeners) listener(id);
      notifyChange();
    },
    onDiscover(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    onChange(listener) {
      changeListeners.add(listener);
      return () => changeListeners.delete(listener);
    },
    reset() {
      found.clear();
      finaleSeen = false;
      save();
      try {
        storage().removeItem(finaleKey);
      } catch {
        // Storage is blocked or full.
      }
      notifyChange();
    },
    hasSeenFinale: () => finaleSeen,
    markFinaleSeen() {
      finaleSeen = true;
      try {
        storage().setItem(finaleKey, '1');
      } catch {
        // Storage is blocked or full.
      }
    },
  };
}

function loadFinaleSeen(storage: () => Storage): boolean {
  try {
    return storage().getItem(finaleKey) === '1';
  } catch {
    return false;
  }
}

function load(storage: () => Storage): BugId[] {
  try {
    const saved: unknown = JSON.parse(storage().getItem(key) ?? '[]');
    return Array.isArray(saved) ? bugIds.filter((id) => saved.includes(id)) : [];
  } catch {
    return [];
  }
}
