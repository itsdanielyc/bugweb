import { expect, test } from 'vitest';
import { bugIds } from './catalog';
import { facts } from './facts';

test('every bug except the popups has a real story with a source', () => {
  expect(bugIds.filter((id) => !facts[id])).toEqual(['popups']);
  for (const fact of Object.values(facts)) expect(fact.source.url).toMatch(/^https?:\/\//);
});
