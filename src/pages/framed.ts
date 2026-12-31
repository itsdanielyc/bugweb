import type { View } from '../core/view';
import { makeFrame } from '../ui/frame';
import { makeHelper } from '../ui/helper';

/** Wraps a page body in the shared site frame and Professor Hoot. */
export const framed =
  (
    active: string,
    fill: (main: HTMLElement, context: Parameters<View>[1]) => (() => void) | void,
  ): View =>
  (root, context) => {
    const frame = makeFrame(active, context.progress);
    root.append(frame.node);
    const cleanup = fill(frame.main, context);
    const helper = makeHelper(
      'I am Professor Hoot, Head of Watching. If you need assistance, I am here. Everything is running correctly.',
    );
    document.body.append(helper.node);
    return () => {
      cleanup?.();
      frame.cleanup();
      helper.cleanup();
      helper.node.remove();
    };
  };
