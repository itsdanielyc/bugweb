import type { View } from '../core/view';
import { makeWaitingRoom } from '../ui/states';
import { el } from '../ui/widgets';
import './waiting-room.css';

/** Security question: a normal label over entirely blank options. */
export function makeSecurityQuestion(): HTMLElement {
  const wrap = el('div', 'bw-field');
  const label = el('label', undefined, 'Security question');
  label.htmlFor = 'su-q';

  const select = document.createElement('select');
  select.id = 'su-q';
  select.name = 'su-q';
  select.autocomplete = 'off';
  select.setAttribute('aria-describedby', 'su-q-hint');
  for (let i = 0; i < 4; i += 1) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = '';
    select.append(option);
  }

  const hint = el(
    'p',
    'bw-field-hint',
    'Choose a question only you can answer, and remember your answer carefully.',
  );
  hint.id = 'su-q-hint';
  wrap.append(label, select, hint);
  return wrap;
}

/**
 * The endless waiting room. The visitor's place gets worse: the number
 * ahead grows and the bar runs backwards. Records the bug the first time
 * it gets worse. Leaving always works at once via the room's own button.
 */
export const createWaitingRoom = (onLeave: () => void): View => (root, { progress, say }) => {
  const room = makeWaitingRoom(onLeave);
  room.classList.add('bw-waiting-room-live');
  root.append(room);

  const aheadEl = room.querySelector<HTMLElement>('[data-testid="ahead"]');
  const bar = room.querySelector<HTMLElement>('[role="progressbar"]');
  const fill = room.querySelector<HTMLElement>('.bw-progress-fill');
  let ahead = Number(aheadEl?.textContent) || 847;
  let percent = Number(bar?.getAttribute('aria-valuenow')) || 12;
  let recorded = false;

  const worsen = () => {
    ahead += 37;
    percent = Math.max(0, percent - 3);
    if (aheadEl) aheadEl.textContent = String(ahead);
    if (fill) fill.style.width = `${percent}%`;
    if (bar) {
      bar.setAttribute('aria-valuenow', String(percent));
      bar.setAttribute('aria-label', `Queue progress, ${percent} percent`);
    }
    if (!recorded) {
      recorded = true;
      progress.discover('waiting-room');
      say('Steady progress is being made, in the direction of further progress.');
    }
  };

  const timer = window.setInterval(worsen, 1800);
  return () => window.clearInterval(timer);
};
