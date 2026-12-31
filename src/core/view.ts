import type { Progress } from './progress';

export interface Context {
  progress: Progress;
  /** Professor Hoot says this, unless the visitor has dismissed him. */
  say(message: string): void;
}

/** Undoes whatever a view started: timers, listeners outside its own element. */
export type Cleanup = () => void;

/** Fills an element. Pages and bugs are both views; pages place bugs. */
export type View = (root: HTMLElement, context: Context) => Cleanup | void;

export interface Page {
  title: string;
  view: View;
}
