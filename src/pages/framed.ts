import type { View } from '../core/view';
import { makeFrame } from '../ui/frame';

/** Wraps a page body in the shared site frame. */
export const framed =
  (active: string, fill: View): View =>
  (root, context) => {
    const frame = makeFrame(active, context.progress);
    root.append(frame.node);
    const cleanup = fill(frame.main, context);
    return () => {
      cleanup?.();
      frame.cleanup();
    };
  };
