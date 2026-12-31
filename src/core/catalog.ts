/** Every bug a visitor can find. Its id is what gets saved, so never reuse one. */
export const bugs = {
  'scanner-demo': 'The live demo that died',
  popups: 'The popup that had friends',
  helper: 'The helper nobody asked for',
  megastore: 'Everything is $94.48',
  'runaway-order': 'The order that would not stop',
  'wrong-maths': 'The confident calculator',
  'phantom-birthday': 'The birthday that never was',
  'waiting-room': 'The endless waiting room',
  'melting-map': 'The melting map',
  placeholder: 'The page nobody finished',
} as const;

export type BugId = keyof typeof bugs;

export const bugIds = Object.keys(bugs) as BugId[];
