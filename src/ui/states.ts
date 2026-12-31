import { el, makeButton } from './widgets';

/* Map artwork: a tidy map first, then the melted state.
   Original SVG drawn for this site. Labels sit clear of both routes:
   "YOU ARE HERE" is inset from the left edge, and the melted route
   crosses the lake well above "THE LAKE". */
export const tidyMapSvg = `<svg viewBox="0 0 560 300" role="img" aria-label="Map with a road around the lake to the Blimpton office" xmlns="http://www.w3.org/2000/svg">
  <rect width="560" height="300" fill="#e8f2e4"/>
  <path d="M0 210 Q140 260 280 215 T560 235 L560 300 L0 300 Z" fill="#cfe3c2"/>
  <ellipse cx="330" cy="150" rx="135" ry="60" fill="#9ec9e8" stroke="#33527d" stroke-width="2"/>
  <text x="330" y="156" text-anchor="middle" font-family="Verdana, sans-serif" font-size="16" fill="#0b2e6f">THE LAKE</text>
  <path d="M120 30 L540 100" fill="none" stroke="#ffffff" stroke-width="9"/>
  <path d="M120 30 L540 100" fill="none" stroke="#3d526e" stroke-width="2.5"/>
  <path d="M68 248 Q210 266 330 234 Q460 202 488 140 Q506 96 545 58" fill="none" stroke="#ffffff" stroke-width="11"/>
  <path d="M68 248 Q210 266 330 234 Q460 202 488 140 Q506 96 545 58" fill="none" stroke="#b00020" stroke-width="3" stroke-dasharray="11 7"/>
  <circle cx="68" cy="248" r="9" fill="#0b2e6f"/>
  <text x="68" y="278" text-anchor="middle" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="#14263f">YOU ARE HERE</text>
  <path d="M545 58 l-16 3 7 11Z" fill="#14632f"/>
  <text x="404" y="48" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="#14632f">BLIMPTON OFFICE</text>
  <text x="20" y="26" font-family="Verdana, sans-serif" font-size="12" fill="#3d526e">Not to scale.</text>
</svg>`;

export const meltedMapSvg = `<svg viewBox="0 0 560 300" role="img" aria-label="Map with sagging roads and a route crossing the lake" xmlns="http://www.w3.org/2000/svg">
  <rect width="560" height="300" fill="#e8f2e4"/>
  <path d="M0 205 Q70 252 150 232 T330 250 T560 226 L560 300 L0 300 Z" fill="#cfe3c2"/>
  <path d="M205 140 Q250 108 330 112 Q415 116 455 142 Q472 176 440 198 Q456 216 430 224 Q420 248 404 226 Q394 256 377 230 Q360 262 344 232 Q320 254 304 224 Q280 248 267 220 Q240 234 249 206 Q214 196 205 140 Z" fill="#9ec9e8" stroke="#33527d" stroke-width="2.5"/>
  <path d="M300 246 q8 15 0 26 q-8 -11 0 -26 M362 252 q8 17 0 28 q-8 -11 0 -28 M424 230 q7 12 0 21 q-7 -9 0 -21" fill="#9ec9e8" stroke="#33527d" stroke-width="2"/>
  <text x="330" y="188" text-anchor="middle" font-family="Verdana, sans-serif" font-size="17" font-weight="bold" fill="#0b2e6f" transform="rotate(-6 330 188)">THE LAKE</text>
  <path d="M110 34 Q210 108 300 94 T545 110" fill="none" stroke="#ffffff" stroke-width="9"/>
  <path d="M110 34 Q210 108 300 94 T545 110" fill="none" stroke="#3d526e" stroke-width="2.5"/>
  <path d="M68 248 Q150 208 225 192 Q285 180 330 152 Q400 130 470 132 Q520 122 545 58" fill="none" stroke="#ffffff" stroke-width="11"/>
  <path d="M68 248 Q150 208 225 192 Q285 180 330 152 Q400 130 470 132 Q520 122 545 58" fill="none" stroke="#b00020" stroke-width="3" stroke-dasharray="11 7"/>
  <path d="M36 264 Q52 256 66 250" fill="none" stroke="#7d94b8" stroke-width="3" stroke-dasharray="4 5"/>
  <circle cx="68" cy="248" r="9" fill="#0b2e6f"/>
  <text x="68" y="280" text-anchor="middle" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="#14263f" transform="rotate(-7 68 280)">YOU ARE HERE</text>
  <path d="M545 58 l-16 3 7 11Z" fill="#14632f"/>
  <text x="404" y="44" font-family="Verdana, sans-serif" font-size="13" font-weight="bold" fill="#14632f" transform="rotate(4 470 44)">BLIMPTON OFFICE</text>
  <text x="20" y="26" font-family="Verdana, sans-serif" font-size="12" fill="#3d526e" transform="rotate(-2 20 26)">Not to scale.</text>
  <path d="M6 6 H554 V292 Q440 276 330 290 Q200 302 110 288 Q50 296 6 284 Z" fill="none" stroke="#0b2e6f" stroke-width="3"/>
</svg>`;

/** Tidy map panel shown before the melt. */
export function makeTidyMap(): HTMLElement {
  const map = el('div', 'bw-map');
  map.innerHTML = tidyMapSvg;
  return map;
}

/** Melted map panel for the contact page. */
export function makeMeltedMap(): HTMLElement {
  const map = el('div', 'bw-map');
  map.innerHTML = meltedMapSvg;
  return map;
}

/**
 * Endless waiting room look: numbered ticket, queue position and a full
 * progress bar. The way out is a real button. Builders own the waiting.
 */
export function makeWaitingRoom(onLeave: () => void): HTMLElement {
  const room = el('section', 'bw-waiting');
  room.setAttribute('aria-label', 'Waiting room');

  const intro = el('h2', undefined, 'Please wait');
  const text = el(
    'p',
    undefined,
    'Capacity is limited and our Member Services team is assisting earlier visitors. ' +
      'Your place in the queue is held below. Average wait: 4 minutes.',
  );

  const ticket = el('div', 'bw-ticket');
  const ahead = el('span', undefined, '847');
  ahead.dataset.testid = 'ahead';
  const aheadLine = el('p', 'bw-fineprint');
  aheadLine.append('Visitors ahead of you: ', ahead, ' (approximately).');
  ticket.append(
    el('p', undefined, 'Your ticket'),
    el('p', 'bw-ticket-number', 'A-1048'),
    aheadLine,
  );

  const progress = el('div', 'bw-progress');
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  progress.setAttribute('aria-valuenow', '12');
  progress.setAttribute('aria-label', 'Queue progress, 12 percent');
  const fill = el('div', 'bw-progress-fill');
  fill.style.width = '12%';
  progress.append(fill);

  const note = el(
    'p',
    'bw-fineprint',
    'Please keep this tab open. Your ticket number will be called in order.',
  );
  const leave = makeButton('Leave the waiting room', 'primary');
  leave.addEventListener('click', onLeave);

  room.append(intro, text, ticket, progress, note, leave);
  return room;
}

/**
 * Finale, part one: the whole site has collapsed. One static, tilted panel:
 * builders own the collapse motion. Copy stays sincerely corporate.
 */
export function makeCollapseScreen(onReboot: () => void): HTMLElement {
  const screen = el('section', 'bw-collapse');
  const panel = el('div', 'bw-collapse-panel');
  const heading = el('h1', undefined, 'Scheduled maintenance in progress');
  heading.tabIndex = -1;
  panel.append(
    heading,
    el(
      'p',
      undefined,
      'Blimpton Reliability Systems is increasing reliability further. ' +
        'All services will resume shortly. We apologise for any inconvenience ' +
        'and thank you for choosing Blimpton.',
    ),
    el(
      'p',
      'bw-fineprint',
      'Engineers are on site. Estimated completion: shortly. ' +
        'Uptime guarantee terms apply.',
    ),
  );
  const status = el('ul', 'bw-collapse-status');
  status.setAttribute('aria-label', 'Site status');
  for (const line of [
    'SERVERS: resting',
    'TICKER: silenced',
    'COUNTER: counting quietly',
    'HOOT: concerned',
  ]) {
    status.append(el('li', undefined, line));
  }
  panel.append(status);

  const reboot = makeButton('Begin reboot', 'primary');
  reboot.addEventListener('click', onReboot);
  panel.append(reboot);

  const debris = el('div', 'bw-debris-row');
  debris.setAttribute('aria-hidden', 'true');
  for (const label of ['MAIN MENU', 'LATEST NEWS', 'VISITOR COUNTER']) {
    debris.append(el('span', 'bw-debris', label));
  }

  screen.append(panel, debris);
  return screen;
}

/**
 * Finale, part two: the reboot checklist really progresses, one item at a
 * time, and "Continue" appears at the very end. The timer stops itself
 * when the screen leaves the page. Total: under five seconds.
 */
export function makeRebootScreen(onContinue: () => void): HTMLElement {
  const screen = el('section', 'bw-reboot');
  const inner = el('div', 'bw-reboot-inner');
  const heading = el('h1', undefined, 'Blimpton Reliability Systems — Reboot');
  heading.tabIndex = -1;
  inner.append(heading);

  const lines = [
    'Memory test: 65536K OK',
    'Loading reliability modules…',
    'Calibrating uptime counter…',
    'Polishing this screen…',
    'Ready.',
  ];
  const list = el('ul', 'bw-checklist');
  const items = lines.map((text) => {
    const li = el('li', undefined, `… ${text}`);
    list.append(li);
    return li;
  });

  const progress = el('div', 'bw-progress');
  progress.setAttribute('role', 'progressbar');
  progress.setAttribute('aria-valuemin', '0');
  progress.setAttribute('aria-valuemax', '100');
  progress.setAttribute('aria-valuenow', '0');
  progress.setAttribute('aria-label', 'Reboot progress, 0 percent');
  const fill = el('div', 'bw-progress-fill');
  fill.style.width = '0%';
  progress.append(fill);

  const note = el('p', undefined, 'Please do not switch off your admiration.');
  const cont = makeButton('Continue', 'primary');
  cont.hidden = true;

  let timer: number | null = null;
  let done = 0;
  const stop = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };
  cont.addEventListener('click', () => {
    stop();
    onContinue();
  });

  const step = () => {
    if (!screen.isConnected) {
      stop();
      return;
    }
    const item = items[done];
    if (!item) return;
    item.className = 'bw-done';
    item.textContent = `✓ ${lines[done]}`;
    done += 1;
    const percent = Math.round((done / lines.length) * 100);
    progress.setAttribute('aria-valuenow', String(percent));
    progress.setAttribute('aria-label', `Reboot progress, ${percent} percent`);
    fill.style.width = `${percent}%`;
    if (done === lines.length) {
      stop();
      cont.hidden = false;
      cont.focus();
    }
  };

  timer = window.setInterval(step, 900);

  inner.append(list, progress, note, cont);
  screen.append(inner);
  return screen;
}
