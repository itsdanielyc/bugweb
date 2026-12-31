import type { View } from '../core/view';
import { makeButton } from '../ui/widgets';

const latin = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse.',
];

/** Company history that only ever publishes more placeholder text. */
export const placeholder: View = (root, { progress }) => {
  const history = document.createElement('div');
  const publish = makeButton('Publish final text', 'primary');

  let drafts = 0;
  const addDraft = () => {
    const paragraph = document.createElement('p');
    paragraph.textContent = latin[drafts % latin.length]!;
    history.append(paragraph);
    drafts += 1;
  };

  publish.addEventListener('click', () => {
    addDraft();
    progress.discover('placeholder');
  });

  addDraft();
  root.append(history, publish);
};
