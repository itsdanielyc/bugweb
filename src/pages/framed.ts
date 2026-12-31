import type { View } from '../core/view';
import { makeFrame } from '../ui/frame';

/** Professor Hoot scrutinises every arrival, sincerely and in person. */
const remarks: Record<string, string> = {
  '': 'Welcome. I have been watching this page since before you arrived, and everything is running correctly.',
  shop: 'You are browsing the Megastore. Every price has been personally verified by me, twice.',
  signup: 'Please sign up below. I watch over every form, especially the security question.',
  contact: 'Our office is easily located by following the red route. I have checked the map personally.',
  about: 'Our history is published below in full. I wrote most of it myself, in Latin, for clarity.',
  __404__: 'This page does not exist, which I noticed immediately. I am Head of Watching and nothing escapes me.',
};

/** Wraps a page body in the shared site frame. */
export const framed =
  (active: string, fill: View): View =>
  (root, context) => {
    const frame = makeFrame(active, context.progress);
    root.append(frame.node);
    const cleanup = fill(frame.main, context);
    const remark = remarks[active];
    if (remark) context.say(remark);
    return () => {
      cleanup?.();
      frame.cleanup();
    };
  };
